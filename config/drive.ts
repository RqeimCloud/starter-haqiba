import env from '#start/env'
import app from '@adonisjs/core/services/app'
import { defineConfig, services } from '@adonisjs/drive'

/**
 * Files go through Drive, so the code never names a folder: `drive.use().put(key, …)`. Two disks:
 * `s3`, object storage, which Rqeim turns on for production only (it sets the AWS_* variables), and
 * `fs`, the `uploads` volume (UPLOADS_DIR), kept across deploys and archived daily by Rqeim, for
 * copies and local development. The default is `s3` when AWS_BUCKET is set, so the controllers
 * never change.
 *
 * Private: no public route serves these files; the app streams each one after checking its owner.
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
      visibility: 'private',
    }),
    fs: services.fs({
      location: app.makePath(env.get('UPLOADS_DIR') ?? 'storage/uploads'),
      serveFiles: false,
      visibility: 'private',
    }),
  },
})

export default driveConfig

declare module '@adonisjs/drive/types' {
  export interface DriveDisks extends InferDriveDisks<typeof driveConfig> {}
}
