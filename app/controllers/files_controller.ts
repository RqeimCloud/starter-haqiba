import { randomUUID } from 'node:crypto'
import Upload from '#models/upload'
import drive from '@adonisjs/drive/services/main'
import type { HttpContext } from '@adonisjs/core/http'
import { recordActivity } from '#services/activity'
import { uploadValidator } from '#validators/user'

/** `attachment` with the visitor's file name, safe for any language (RFC 6266 / 5987). */
const attachment = (name: string) => {
  const ascii = name.replace(/[^\x20-\x7e]|["\\]/g, '_')
  return `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(name)}`
}

/** A user's own files. Every query is scoped to the signed-in user. */
export default class FilesController {
  async index({ inertia, auth }: HttpContext) {
    const files = await Upload.query()
      .where('userId', auth.getUserOrFail().id)
      .orderBy('id', 'desc')
    return inertia.render('dashboard/files', {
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
    // The key is ours; the visitor's name is only shown back, never used as a path.
    const storedName = `${randomUUID()}.${file.extname}`
    // `drive.use()`, not `file.moveToDisk()`: that macro's types do not reach core 7's file type.
    await drive.use().moveFromFs(file.tmpPath!, storedName)
    const upload = await Upload.create({
      userId: user.id,
      name: file.clientName.slice(0, 255),
      storedName,
      mime: `${file.type ?? 'application'}/${file.subtype ?? 'octet-stream'}`.slice(0, 100),
      size: file.size,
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
      .catch(() => {})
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
