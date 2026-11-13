import { roleNames } from '#services/roles'
import type { HttpContext } from '@adonisjs/core/http'
import { perform } from '#operations/operation'
import {
  listActivity,
  listErrors,
  listUsers,
  resolveError,
  setUserRole,
  setUserSuspended,
} from '#operations/admin'

/** The admin pages run the same operations an admin's agent calls through MCP. */
export default class AdminController {
  async index({ inertia, auth, request }: HttpContext) {
    const input = await listUsers.input.validate({
      search: request.qs().search || undefined,
      page: Number(request.qs().page) || undefined,
    })
    const user = auth.getUserOrFail()
    return inertia.render('admin/index', {
      ...(await perform(listUsers, user, input, 'web')),
      search: input.search ?? '',
      roles: roleNames,
    })
  }

  async role({ params, request, auth, response, session, i18n }: HttpContext) {
    const input = await setUserRole.input.validate({ ...request.only(['role']), id: params.id })
    await perform(setUserRole, auth.getUserOrFail(), input, 'web')
    session.flash('success', i18n.t('app.admin.roleChanged'))
    return response.redirect().back()
  }

  async suspension({ params, request, auth, response, session, i18n }: HttpContext) {
    const input = await setUserSuspended.input.validate({
      ...request.only(['suspended']),
      id: params.id,
    })
    await perform(setUserSuspended, auth.getUserOrFail(), input, 'web')
    session.flash('success', i18n.t(input.suspended ? 'app.admin.suspended' : 'app.admin.restored'))
    return response.redirect().back()
  }

  async errors({ inertia, auth, request }: HttpContext) {
    const status = request.qs().status === 'resolved' ? 'resolved' : 'open'
    const { reference } = await listErrors.input.validate({
      reference: request.qs().reference || undefined,
    })
    return inertia.render('admin/errors', {
      status,
      reference: reference ?? '',
      // Not `errors`: that prop name belongs to Inertia's validation errors.
      entries: await perform(
        listErrors,
        auth.getUserOrFail(),
        { status, reference, limit: 100 },
        'web'
      ),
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
