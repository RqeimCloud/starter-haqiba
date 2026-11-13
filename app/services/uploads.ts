import env from '#start/env'
import app from '@adonisjs/core/services/app'

/**
 * Where uploaded bytes live: the `uploads` named volume in compose.yaml (kept across deploys
 * and backed up daily by Rqeim). Anything written elsewhere is gone at the next deploy.
 */
export const uploadsDir = () => app.makePath(env.get('UPLOADS_DIR') ?? 'storage/uploads')
