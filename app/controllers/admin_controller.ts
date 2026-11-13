import User from '#models/user'
import type { HttpContext } from '@adonisjs/core/http'
import { perform } from '#operations/operation'
import { listActivity, listErrors, resolveError } from '#operations/admin'

/** The admin pages run the same operations an admin's agent calls through MCP. */
export default class AdminController {
  async index({ inertia, request }: HttpContext) {
    const page = Math.max(1, Number.parseInt(String(request.qs().page ?? '1'), 10) || 1)
    const users = await User.query().orderBy('id', 'desc').paginate(page, 50)
    return inertia.render('admin/index', {
      total: users.total,
      page: users.currentPage,
      lastPage: users.lastPage,
      users: users.all().map((user) => ({
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        verified: user.emailVerifiedAt !== null,
        createdAt: user.createdAt.toISO(),
      })),
    })
  }

  async errors({ inertia, auth, request }: HttpContext) {
    const status = request.qs().status === 'resolved' ? 'resolved' : 'open'
    return inertia.render('admin/errors', {
      status,
      // Not `errors`: that prop name belongs to Inertia's validation errors.
      entries: await perform(listErrors, auth.getUserOrFail(), { status, limit: 100 }, 'web'),
    })
  }

  async resolve({ params, auth, response, session, i18n }: HttpContext) {
    const input = await resolveError.input.validate(params)
    await perform(resolveError, auth.getUserOrFail(), input, 'web')
    session.flash('success', i18n.t('app.admin.resolved'))
    return response.redirect().back()
  }

  async activity({ inertia, auth }: HttpContext) {
    return inertia.render('admin/activity', {
      entries: await perform(listActivity, auth.getUserOrFail(), { limit: 200 }, 'web'),
    })
  }
}
