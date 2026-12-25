import { addStarterReasons } from '#operations/points'
import User from '#models/user'
import { signupValidator } from '#validators/user'
import type { HttpContext } from '@adonisjs/core/http'
import { mailConfigured } from '#services/mail'
import { signIn } from '#services/sessions'
import { recordActivity } from '#services/activity'
import { sendAccountLink } from '#services/account_links'

export default class NewAccountController {
  async create({ inertia }: HttpContext) {
    return inertia.render('auth/signup', {})
  }

  async store(ctx: HttpContext) {
    const { fullName, email, password } = await ctx.request.validateUsing(signupValidator)
    const user = await User.create({ fullName, email, password })
    await addStarterReasons(user, (key) => ctx.i18n.t(key))
    await signIn(ctx, user)
    await recordActivity({ userId: user.id, door: 'web', action: 'sign_up' })
    if (mailConfigured()) await sendAccountLink(user, 'verify', ctx.i18n)
    return ctx.response.redirect().toRoute('dashboard')
  }
}
