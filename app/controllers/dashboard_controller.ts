import type { HttpContext } from '@adonisjs/core/http'
import { createNote, deleteNote, listNotes } from '#operations/notes'

/** The dashboard runs the same operations as /api/v1 and /mcp; only the answer differs. */
export default class DashboardController {
  async index({ inertia, auth }: HttpContext) {
    return inertia.render('dashboard/index', {
      notes: await listNotes.run(auth.getUserOrFail(), {}),
    })
  }

  async store({ request, response, auth, session, i18n }: HttpContext) {
    const input = await request.validateUsing(createNote.input)
    await createNote.run(auth.getUserOrFail(), input)
    session.flash('success', i18n.t('app.dashboard.saved'))
    return response.redirect().back()
  }

  async destroy({ params, response, auth, session, i18n }: HttpContext) {
    const input = await deleteNote.input.validate(params)
    await deleteNote.run(auth.getUserOrFail(), input)
    session.flash('success', i18n.t('app.dashboard.deleted'))
    return response.redirect().back()
  }
}
