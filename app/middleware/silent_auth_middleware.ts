import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import { sessionVersionKey } from '#services/sessions'

/**
 * Runs on every route: reads the signed-in user if there is one, and the request continues
 * either way. A session that was signed out elsewhere (its version is old) or whose account is
 * suspended ends here, so every page and every `auth` route sees a guest.
 */
export default class SilentAuthMiddleware {
  async handle(ctx: HttpContext, next: NextFn) {
    await ctx.auth.check()
    const guard = ctx.auth.use('web')
    const user = guard.user
    if (user) {
      // No number yet: restored from a "remember me" token just now (tokens die with every
      // sign-out, so a working one is current), signed in by a test's `loginAs`, or a session
      // older than this check (sessions last 2 hours).
      if (ctx.session.get(sessionVersionKey) === undefined) {
        ctx.session.put(sessionVersionKey, user.sessionVersion)
      }
      if (user.suspendedAt || ctx.session.get(sessionVersionKey) !== user.sessionVersion) {
        await guard.logout()
        ctx.session.forget(sessionVersionKey)
        if (user.suspendedAt) ctx.session.flash('error', ctx.i18n.t('app.auth.suspended'))
      }
    }
    return next()
  }
}
