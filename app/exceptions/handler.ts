import app from '@adonisjs/core/services/app'
import { recordError } from '#services/error_log'
import { errors as limiterErrors } from '@adonisjs/limiter'
import { type HttpContext, ExceptionHandler } from '@adonisjs/core/http'
import type { StatusPageRange, StatusPageRenderer } from '@adonisjs/core/types/http'

/** The error log's code for the failure of this request; `report` runs before `handle`. */
const references = new WeakMap<HttpContext, string>()

export default class HttpExceptionHandler extends ExceptionHandler {
  protected debug = !app.inProduction
  protected renderStatusPages = app.inProduction

  protected statusPages: Record<StatusPageRange, StatusPageRenderer> = {
    '404': (_, { inertia }) => inertia.render('errors/not_found', {}),
    '500..599': (_, ctx) =>
      ctx.inertia.render('errors/server_error', { reference: references.get(ctx) ?? null }),
  }

  async handle(error: unknown, ctx: HttpContext) {
    /**
     * A throttled form (sign-in, sign-up) answers plain text by default, which Inertia cannot
     * show. Turn it into a toast on the page the visitor is on.
     */
    if (error instanceof limiterErrors.E_TOO_MANY_REQUESTS && ctx.request.header('x-inertia')) {
      ctx.session.flash('error', error.getResponseMessage(ctx))
      return ctx.response.redirect().back()
    }
    return super.handle(error, ctx)
  }

  /**
   * Every failure the visitor did not cause (500 and up) also lands in the error log, so it
   * shows in /admin/errors and to an admin's agent through `list_errors`. 4xx are not errors.
   * The visitor sees the error's reference on the error page, to quote when asking for help.
   */
  async report(error: unknown, ctx: HttpContext) {
    const status = (error as { status?: number }).status ?? 500
    if (status >= 500) {
      const failure = error instanceof Error ? error : new Error(String(error))
      const url = ctx.request.url()
      const reference = await recordError({
        source: url.startsWith('/api/') ? 'api' : url === '/mcp' ? 'mcp' : 'server',
        message: failure.message,
        stack: failure.stack,
        url: `${ctx.request.method()} ${url}`,
        userId: (ctx as Partial<HttpContext>).auth?.user?.id,
      })
      if (reference) {
        references.set(ctx, reference)
        // The API and MCP answer JSON; the code rides along as a header for the caller to quote.
        ctx.response.header('X-Error-Reference', reference)
      }
    }
    return super.report(error, ctx)
  }
}
