import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'

/** Runs after `auth`: a signed-in user who is not in ADMIN_EMAILS sees a 404, not a hint. */
export default class AdminMiddleware {
  async handle(ctx: HttpContext, next: NextFn) {
    if (!ctx.auth.user?.isAdmin) return ctx.response.notFound()
    return next()
  }
}
