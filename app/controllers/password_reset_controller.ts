import { DateTime } from 'luxon'
import User from '#models/user'
import type { HttpContext } from '@adonisjs/core/http'
import { mailConfigured } from '#services/mail'
import { recordActivity } from '#services/activity'
import { revokeSessions, signIn } from '#services/sessions'
import { sendAccountLink, userOfLink } from '#services/account_links'
import { forgotPasswordValidator, resetPasswordValidator } from '#validators/user'

export default class PasswordResetController {
  async create({ inertia }: HttpContext) {
    return inertia.render('auth/forgot_password', { mailEnabled: mailConfigured() })
  }

  /** The same answer whether the email has an account or not, so it cannot be probed. */
  async store({ request, response, session, i18n }: HttpContext) {
    const { email } = await request.validateUsing(forgotPasswordValidator)
    if (!mailConfigured()) {
      session.flash('error', i18n.t('app.auth.mailUnavailable'))
      return response.redirect().back()
    }
    const user = await User.findBy('email', email)
    if (user) await sendAccountLink(user, 'reset', i18n)
    session.flash('success', i18n.t('app.auth.resetSent'))
    return response.redirect().back()
  }

  async edit(ctx: HttpContext) {
    if (!(await userOfLink(ctx, 'reset'))) return this.expired(ctx)
    // The form posts back to this exact signed URL, which proves the link again.
    return ctx.inertia.render('auth/reset_password', { action: ctx.request.url(true) })
  }

  async update(ctx: HttpContext) {
    const user = await userOfLink(ctx, 'reset')
    if (!user) return this.expired(ctx)
    const { password } = await ctx.request.validateUsing(resetPasswordValidator)
    user.password = password
    // Whoever reset the password proved they own the address.
    user.emailVerifiedAt ??= DateTime.now()
    // Whoever had the old password is signed out everywhere (this saves the user too).
    await revokeSessions(user)
    await recordActivity({ userId: user.id, door: 'web', action: 'reset_password' })
    if (user.suspendedAt) {
      ctx.session.flash('error', ctx.i18n.t('app.auth.suspended'))
      return ctx.response.redirect().clearQs().toRoute('session.create')
    }
    await signIn(ctx, user)
    ctx.session.flash('success', ctx.i18n.t('app.auth.passwordChanged'))
    return ctx.response.redirect().clearQs().toRoute('dashboard')
  }

  private expired({ session, i18n, response }: HttpContext) {
    session.flash('error', i18n.t('app.auth.linkExpired'))
    return response.redirect().clearQs().toRoute('password_reset.create')
  }
}
