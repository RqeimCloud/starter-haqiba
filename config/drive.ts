import env from '#start/env'
import app from '@adonisjs/core/services/app'
import { defineConfig, services } from '@adonisjs/drive'

const uploads = env.get('UPLOADS_DIR') ?? 'storage/uploads'

/**
 * Files go through Drive, so the code never names a folder: `drive.use().put(key, …)`. Two disks:
 * `s3`, object storage, which Rqeim turns on (it sets the AWS_* variables), and `fs`, the `uploads`
 * volume (UPLOADS_DIR), kept across deploys and archived daily by Rqeim, for local development and
 * an app without storage. The default is `s3` when AWS_BUCKET is set, so the controllers never
 * change.
 *
 * Private by default: no public route serves these files; the app streams each one after
 * checking its owner. Public images (an avatar, a product photo) go through
 * `app/services/public_files.ts` instead: under `public/` in the bucket, which AWS_URL serves, or
 * on the `media` disk below without storage.
 */
const driveConfig = defineConfig({
  default: env.get('AWS_BUCKET') ? 's3' : 'fs',
  services: {
    s3: services.s3({
      credentials: {
        accessKeyId: env.get('AWS_ACCESS_KEY_ID') ?? '',
        secretAccessKey: env.get('AWS_SECRET_ACCESS_KEY') ?? '',
      },
      region: env.get('AWS_REGION'),
      endpoint: env.get('AWS_ENDPOINT_URL'),
      bucket: env.get('AWS_BUCKET') ?? '',
      // `getUrl('public/<key>')` is the full public link.
      cdnUrl: env.get('AWS_URL'),
      // Rqeim's storage keeps no per-file permissions: a key is public only under `public/`.
      supportsACL: false,
      visibility: 'private',
    }),
    fs: services.fs({
      location: app.makePath(uploads),
      serveFiles: false,
      visibility: 'private',
    }),
    // Public images without object storage: served at /media, never the private files beside them.
    media: services.fs({
      location: app.makePath(uploads, 'public'),
      serveFiles: true,
      routeBasePath: '/media',
      visibility: 'public',
    }),
  },
})

export default driveConfig

declare module '@adonisjs/drive/types' {
  export interface DriveDisks extends InferDriveDisks<typeof driveConfig> {}
}
