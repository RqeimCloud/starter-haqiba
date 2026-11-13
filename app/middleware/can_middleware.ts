import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import type { Permission } from '#services/roles'

/**
 * Runs after `auth`: `middleware.can({ permission: 'admin.access' })`. A user without the
 * permission gets a 404, not a hint that the page exists.
 */
export default class CanMiddleware {
  async handle(ctx: HttpContext, next: NextFn, options: { permission: Permission }) {
    if (!ctx.auth.user?.can(options.permission)) return ctx.response.notFound()
    return next()
  }
}
