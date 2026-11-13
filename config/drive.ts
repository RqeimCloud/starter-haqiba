import env from '#start/env'
import app from '@adonisjs/core/services/app'
import { defineConfig, services } from '@adonisjs/drive'

/**
 * Files go through Drive, so the code never names a folder: `drive.use().put(key, …)`. Today
 * the one disk is the `uploads` volume (UPLOADS_DIR), kept across deploys and archived daily by
 * Rqeim. Moving to object storage later is a new service here, not a change in the controllers.
 *
 * Private: no public route serves these files; the app streams each one after checking its owner.
 */
const driveConfig = defineConfig({
  default: 'fs',
  services: {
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
