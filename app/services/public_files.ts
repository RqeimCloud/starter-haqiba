import { randomUUID } from 'node:crypto'
import env from '#start/env'
import drive from '@adonisjs/drive/services/main'
import { optimizeImage } from '#services/images'

/**
 * A public image (an avatar, a product photo, a picture on the site) stored once and returned as the
 * link to save in the database: the whole link, never the key alone. With object storage it is
 * `${AWS_URL}/public/<key>`, so a copy of the app, which starts with production's data, shows
 * production's images without copying them and cannot change them. Without storage it is
 * `/media/<key>` on the `uploads` volume. Null when the file is not a photo. Private files (a
 * document, an invoice) never come here: see FilesController.
 */
export async function storePublicImage(path: string, extname: string | undefined) {
  const image = await optimizeImage(path, extname)
  if (!image) return null
  const key = `${randomUUID()}.${image.extname}`
  const options = { contentType: image.mime, cacheControl: 'public, max-age=31536000, immutable' }
  if (env.get('AWS_URL')) {
    await drive.use('s3').put(`public/${key}`, image.data, options)
    return drive.use('s3').getUrl(`public/${key}`)
  }
  await drive.use('media').put(key, image.data, options)
  return drive.use('media').getUrl(key)
}
