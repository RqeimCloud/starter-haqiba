import User from '#models/user'
import { signupValidator } from '#validators/user'
import type { HttpContext } from '@adonisjs/core/http'
import { mailConfigured } from '#services/mail'
import { recordActivity } from '#services/activity'
import { sendAccountLink } from '#services/account_links'

export default class NewAccountController {
  async create({ inertia }: HttpContext) {
    return inertia.render('auth/signup', {})
  }

  async store({ request, response, auth, session, i18n }: HttpContext) {
    const { fullName, email, password } = await request.validateUsing(signupValidator)
    const user = await User.create({ fullName, email, password })
    session.regenerate()
    await auth.use('web').login(user)
    await recordActivity({ userId: user.id, door: 'web', action: 'sign_up' })
    if (mailConfigured()) await sendAccountLink(user, 'verify', i18n)
    return response.redirect().toRoute('dashboard')
  }
}
