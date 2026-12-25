import db from '@adonisjs/lucid/services/db'
import type User from '#models/user'
import type { HttpContext } from '@adonisjs/core/http'

/**
 * Each browser session holds the account's `session_version` from when it signed in.
 * `silent_auth_middleware` signs out any session whose number is no longer the account's.
 */
export const sessionVersionKey = 'sessionVersion'

/** Every sign-in goes through here: a new session id, stamped with the current version. */
export async function signIn(ctx: HttpContext, user: User, remember = false) {
  // A user created in this request has no `session_version` yet (the database default).
  if (user.sessionVersion === undefined) await user.refresh()
  ctx.session.regenerate()
  await ctx.auth.use('web').login(user, remember)
  ctx.session.put(sessionVersionKey, user.sessionVersion)
}

/**
 * Signs the account out on every device: open sessions carry the old number, and the
 * "remember me" tokens are deleted so no device signs back in by itself. A request that should
 * stay signed in (the password change) stamps its own session again afterwards.
 */
export async function revokeSessions(user: User) {
  // A user created in this request has no number yet: the database gave it 1.
  user.sessionVersion = (user.sessionVersion ?? 1) + 1
  await user.save()
  await db.from('remember_me_tokens').where('tokenable_id', user.id).delete()
}
