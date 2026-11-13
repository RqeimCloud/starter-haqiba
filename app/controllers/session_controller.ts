import User from '#models/user'
import { loginValidator } from '#validators/user'
import type { HttpContext } from '@adonisjs/core/http'
import { signIn } from '#services/sessions'
import { recordActivity } from '#services/activity'

export default class SessionController {
  async create({ inertia }: HttpContext) {
    return inertia.render('auth/login', {})
  }

  async store(ctx: HttpContext) {
    const { email, password, remember } = await ctx.request.validateUsing(loginValidator)
    const user = await User.verifyCredentials(email, password)
    // Said only after the right password, so it does not reveal which emails have accounts.
    if (user.suspendedAt) {
      ctx.session.flash('error', ctx.i18n.t('app.auth.suspended'))
      return ctx.response.redirect().back()
    }
    await signIn(ctx, user, remember)
    await recordActivity({ userId: user.id, door: 'web', action: 'sign_in' })
    return ctx.response.redirect().toRoute('dashboard')
  }

  async destroy({ auth, response }: HttpContext) {
    await auth.use('web').logout()
    return response.redirect().toRoute('home')
  }
}
