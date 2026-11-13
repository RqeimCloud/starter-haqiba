import env from '#start/env'
import { UserSchema } from '#database/schema'
import hash from '@adonisjs/core/services/hash'
import { compose } from '@adonisjs/core/helpers'
import { withAuthFinder } from '@adonisjs/auth/mixins/lucid'
import { DbAccessTokensProvider } from '@adonisjs/auth/access_tokens'

const admins = new Set(
  (env.get('ADMIN_EMAILS') ?? '')
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean)
)

export default class User extends compose(UserSchema, withAuthFinder(hash)) {
  /** Bearer tokens for /api/v1 and /mcp, stored as hashes in auth_access_tokens. */
  static accessTokens = DbAccessTokensProvider.forModel(User, { prefix: 'app_' })

  /** /admin is open to the emails in ADMIN_EMAILS only; there is no role column to forge. */
  get isAdmin() {
    return admins.has(this.email.toLowerCase())
  }

  get emailVerified() {
    return this.emailVerifiedAt !== null
  }

  get initials() {
    const [first, last] = this.fullName ? this.fullName.split(' ') : this.email.split('@')
    if (first && last) return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase()
    return `${first.slice(0, 2)}`.toUpperCase()
  }
}
