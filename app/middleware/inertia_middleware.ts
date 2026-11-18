import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import i18nManager from '@adonisjs/i18n/services/main'
import UserTransformer from '#transformers/user_transformer'
import { mailConfigured } from '#services/mail'
import BaseInertiaMiddleware from '@adonisjs/inertia/inertia_middleware'

export default class InertiaMiddleware extends BaseInertiaMiddleware {
  share(ctx: HttpContext) {
    /**
     * A page can render before the router middleware ran (a 404, for example), so every
     * property of the context may be missing here.
     */
    const { auth, i18n } = ctx as Partial<HttpContext>
    const locale = (i18n?.locale ?? i18nManager.defaultLocale) as 'ar' | 'en'

    return {
      errors: ctx.inertia.always(this.getValidationErrors(ctx)),
      user: ctx.inertia.always(auth?.user ? UserTransformer.transform(auth.user) : undefined),
      locale: ctx.inertia.always(locale),
      /** Whether email can be sent: the "confirm your email" banner needs it. */
      mailEnabled: ctx.inertia.always(mailConfigured()),
    }
  }

  flash(ctx: HttpContext) {
    const { session } = ctx as Partial<HttpContext>
    const success: string | undefined = session?.flashMessages.get('success')
    const error: string | undefined = session?.flashMessages.get('error')
    /** A new access token, shown once right after it is created. */
    const token: string | undefined = session?.flashMessages.get('token')
    return { success, error, token }
  }

  async handle(ctx: HttpContext, next: NextFn) {
    await this.init(ctx)
    const output = await next()
    /**
     * Pages and Inertia visits are never stored by the browser: a deploy or a change shows on
     * the next request, and the phone's instant navigation keeps its copies in memory only.
     * A response that set its own policy (downloads, files) keeps it.
     */
    if (ctx.request.method() === 'GET' && !ctx.response.getHeader('cache-control')) {
      ctx.response.header('Cache-Control', 'private, no-store')
    }
    this.dispose(ctx)
    return output
  }
}

declare module '@adonisjs/inertia/types' {
  type MiddlewareSharedProps = InferSharedProps<InertiaMiddleware>
  export interface SharedProps extends MiddlewareSharedProps {}
}
