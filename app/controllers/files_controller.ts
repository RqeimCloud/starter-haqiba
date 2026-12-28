import { randomUUID } from 'node:crypto'
import env from '#start/env'
import Upload from '#models/upload'
import logger from '@adonisjs/core/services/logger'
import drive from '@adonisjs/drive/services/main'
import type { HttpContext } from '@adonisjs/core/http'
import { recordActivity } from '#services/activity'
import { optimizeImage } from '#services/images'
import { uploadValidator } from '#validators/user'

/** `attachment` with the visitor's file name, safe for any language (RFC 6266 / 5987). */
const attachment = (name: string) => {
  const ascii = name.replace(/[^\x20-\x7e]|["\\]/g, '_')
  return `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(name)}`
}

/**
 * What one user may store: without a cap, one account could fill the disk and stop uploads for
 * everyone. Set UPLOAD_QUOTA_MB to change it.
 */
const quotaBytes = () => (env.get('UPLOAD_QUOTA_MB') ?? 100) * 1024 * 1024

const usedBy = async (userId: number) => {
  const row = await Upload.query().where('userId', userId).sum('size as total').first()
  return Number(row?.$extras.total ?? 0)
}

/** A user's own files. Every query is scoped to the signed-in user. */
export default class FilesController {
  async index({ inertia, auth }: HttpContext) {
    const userId = auth.getUserOrFail().id
    const files = await Upload.query().where('userId', userId).orderBy('id', 'desc')
    return inertia.render('dashboard/files', {
      used: await usedBy(userId),
      quota: quotaBytes(),
      files: files.map((file) => ({
        id: file.id,
        name: file.name,
        size: file.size,
        createdAt: file.createdAt.toISO(),
      })),
    })
  }

  async store({ request, response, auth, session, i18n }: HttpContext) {
    const { file } = await request.validateUsing(uploadValidator)
    const user = auth.getUserOrFail()
    // A photo is kept small; a file that only claims to be one is refused like any invalid upload.
    const image = await optimizeImage(file.tmpPath!, file.extname).catch((error) => {
      logger.info({ err: error }, 'an upload could not be read as an image')
      return undefined
    })
    if (image === undefined) {
      session.flash('inputErrorsBag', { file: i18n.t('app.files.unreadable') })
      return response.redirect().back()
    }
    const size = image?.data.length ?? file.size
    if ((await usedBy(user.id)) + size > quotaBytes()) {
      session.flash('inputErrorsBag', { file: i18n.t('app.files.full') })
      return response.redirect().back()
    }
    // The key is ours; the visitor's name is only shown back, never used as a path.
    const storedName = `${randomUUID()}.${image?.extname ?? file.extname}`
    // `drive.use()`, not `file.moveToDisk()`: that macro's types do not reach core 7's file type.
    if (image) await drive.use().put(storedName, image.data)
    else await drive.use().moveFromFs(file.tmpPath!, storedName)
    const name = image ? file.clientName.replace(/\.[^.]*$/, '') + '.webp' : file.clientName
    const upload = await Upload.create({
      userId: user.id,
      name: name.slice(0, 255),
      storedName,
      mime: (
        image?.mime ?? `${file.type ?? 'application'}/${file.subtype ?? 'octet-stream'}`
      ).slice(0, 100),
      size,
    })
    await recordActivity({
      userId: user.id,
      door: 'web',
      action: 'upload_file',
      subject: String(upload.id),
    })
    session.flash('success', i18n.t('app.files.uploaded'))
    return response.redirect().back()
  }

  /** Always a download, never shown inline: an uploaded file must not run as part of the app. */
  async show({ params, response, auth }: HttpContext) {
    const file = await Upload.query()
      .where('userId', auth.getUserOrFail().id)
      .where('id', params.id)
      .firstOrFail()
    response.header('Content-Type', file.mime)
    response.header('Content-Length', String(file.size))
    response.header('Content-Disposition', attachment(file.name))
    response.header('Cache-Control', 'private, no-store')
    return response.stream(await drive.use().getStream(file.storedName))
  }

  async destroy({ params, response, auth, session, i18n }: HttpContext) {
    const user = auth.getUserOrFail()
    const file = await Upload.query().where('userId', user.id).where('id', params.id).firstOrFail()
    await file.delete()
    // The row is gone first: a file left behind is waste, a row without its file is a 404 later.
    await drive
      .use()
      .delete(file.storedName)
      .catch((error) => logger.warn({ err: error, file: file.id }, 'a deleted file stayed on disk'))
    await recordActivity({
      userId: user.id,
      door: 'web',
      action: 'delete_file',
      subject: String(file.id),
    })
    session.flash('success', i18n.t('app.files.deleted'))
    return response.redirect().back()
  }
}
