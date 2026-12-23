import env from '#start/env'
import User from '#models/user'
import { createHash } from 'node:crypto'
import type { I18n } from '@adonisjs/i18n'
import type { HttpContext } from '@adonisjs/core/http'
import { dispatch } from '#services/jobs'
import { linkEmail } from '#services/mail'
import { signedUrlFor } from '@adonisjs/core/services/url_builder'

/**
 * Account emails carry signed links: no token table, and nothing to steal from the database.
 * A reset link is also bound to the current password, so it dies as soon as the password
 * changes; a confirmation link to the email it was sent to. A redirect away from one drops the
 * query (`clearQs`), which redirects otherwise carry on, so the signature stays out of the next address.
 */
const versionOf = (value: string) => createHash('sha256').update(value).digest('hex').slice(0, 16)

const links = {
  reset: { route: 'password_reset.edit', expiresIn: '1h', bound: (user: User) => user.password },
  verify: { route: 'email_verification.show', expiresIn: '24h', bound: (user: User) => user.email },
} as const

export type LinkKind = keyof typeof links

/** The signed link itself (tests use it too). */
export function accountLinkFor(user: User, kind: LinkKind) {
  const link = links[kind]
  return signedUrlFor(
    link.route,
    { id: user.id },
    {
      expiresIn: link.expiresIn,
      purpose: kind,
      qs: { v: versionOf(link.bound(user)) },
      prefixUrl: env.get('APP_URL'),
    }
  )
}

/** Queues the email; the job sends it outside the request and retries if SMTP is down. */
export async function sendAccountLink(user: User, kind: LinkKind, i18n: I18n) {
  const url = accountLinkFor(user, kind)
  await dispatch('send_email', { to: user.email, ...linkEmail(i18n, kind, url) })
}

/** The user a link was made for, or null for a link that is forged, expired or used up. */
export async function userOfLink({ request, params }: HttpContext, kind: LinkKind) {
  if (!request.hasValidSignature(kind)) return null
  const user = await User.find(params.id)
  if (!user || request.qs().v !== versionOf(links[kind].bound(user))) return null
  return user
}
