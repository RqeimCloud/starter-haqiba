import { DateTime } from 'luxon'
import type { HttpContext } from '@adonisjs/core/http'
import { mailConfigured } from '#services/mail'
import { recordActivity } from '#services/activity'
import { sendAccountLink, userOfLink } from '#services/account_links'

export default class EmailVerificationController {
  /** Opened from the email, signed in or not; opening it twice is harmless. */
  async show(ctx: HttpContext) {
    const user = await userOfLink(ctx, 'verify')
    if (!user) {
      ctx.session.flash('error', ctx.i18n.t('app.auth.linkExpired'))
      return ctx.response
        .redirect()
        .clearQs()
        .toRoute(ctx.auth.user ? 'dashboard' : 'session.create')
    }
    if (!user.emailVerifiedAt) {
      user.emailVerifiedAt = DateTime.now()
      await user.save()
      await recordActivity({ userId: user.id, door: 'web', action: 'verify_email' })
    }
    ctx.session.flash('success', ctx.i18n.t('app.auth.emailVerified'))
    return ctx.response
      .redirect()
      .clearQs()
      .toRoute(ctx.auth.user ? 'dashboard' : 'session.create')
  }

  /** "Send it again" from the dashboard banner. */
  async store({ auth, session, i18n, response }: HttpContext) {
    const user = auth.getUserOrFail()
    if (!mailConfigured()) {
      session.flash('error', i18n.t('app.auth.mailUnavailable'))
    } else if (!user.emailVerifiedAt) {
      await sendAccountLink(user, 'verify', i18n)
      session.flash('success', i18n.t('app.auth.verifySent'))
    }
    return response.redirect().back()
  }
}
