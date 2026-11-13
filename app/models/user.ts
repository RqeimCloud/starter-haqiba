import env from '#start/env'
import { UserSchema } from '#database/schema'
import hash from '@adonisjs/core/services/hash'
import { compose } from '@adonisjs/core/helpers'
import { withAuthFinder } from '@adonisjs/auth/mixins/lucid'
import { DbAccessTokensProvider } from '@adonisjs/auth/access_tokens'
import { DbRememberMeTokensProvider } from '@adonisjs/auth/session'
import { type Permission, type Role, roleOf, roles } from '#services/roles'

const admins = new Set(
  (env.get('ADMIN_EMAILS') ?? '')
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean)
)

export default class User extends compose(UserSchema, withAuthFinder(hash)) {
  /** Bearer tokens for /api/v1 and /mcp, stored as hashes in auth_access_tokens. */
  static accessTokens = DbAccessTokensProvider.forModel(User, { prefix: 'app_' })

  /** "Remember me" on sign-in, one per device, stored as hashes in remember_me_tokens. */
  static rememberMeTokens = DbRememberMeTokensProvider.forModel(User)

  /** The emails in ADMIN_EMAILS: always admins, and their role cannot be changed. */
  get isOwner() {
    return admins.has(this.email.toLowerCase())
  }

  /** The role in effect: `admin` for owners, else the stored one (`member` if unknown). */
  get effectiveRole(): Role {
    return this.isOwner ? 'admin' : roleOf(this.role)
  }

  get permissions(): readonly Permission[] {
    return roles[this.effectiveRole]
  }

  /** The one check the app makes: routes, operations and pages all ask this. */
  can(permission: Permission) {
    return this.permissions.includes(permission)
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
