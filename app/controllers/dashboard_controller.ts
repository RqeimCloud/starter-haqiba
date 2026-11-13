import type { HttpContext } from '@adonisjs/core/http'
import { perform } from '#operations/operation'
import { createNote, deleteNote, listNotes } from '#operations/notes'

/** The dashboard runs the same operations as /api/v1 and /mcp; only the answer differs. */
export default class DashboardController {
  async index({ inertia, auth }: HttpContext) {
    return inertia.render('dashboard/index', {
      notes: await perform(listNotes, auth.getUserOrFail(), {}, 'web'),
    })
  }

  async store({ request, response, auth, session, i18n }: HttpContext) {
    const input = await request.validateUsing(createNote.input)
    await perform(createNote, auth.getUserOrFail(), input, 'web')
    session.flash('success', i18n.t('app.dashboard.saved'))
    return response.redirect().back()
  }

  async destroy({ params, response, auth, session, i18n }: HttpContext) {
    const input = await deleteNote.input.validate(params)
    await perform(deleteNote, auth.getUserOrFail(), input, 'web')
    session.flash('success', i18n.t('app.dashboard.deleted'))
    return response.redirect().back()
  }
}
