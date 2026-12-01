import type { HttpContext } from '@adonisjs/core/http'
import i18nManager from '@adonisjs/i18n/services/main'
import { LOCALE_COOKIE } from '#middleware/detect_user_locale_middleware'

/**
 * Remembers the visitor's language for a year and sends them back to the page they were on.
 * A plain link reaches it, so the browser loads that page whole: nothing painted in the old
 * language survives the switch.
 */
export default class LocaleController {
  async update({ params, response }: HttpContext) {
    if (i18nManager.supportedLocales().includes(params.locale)) {
      response.plainCookie(LOCALE_COOKIE, params.locale, {
        encode: false,
        maxAge: '1y',
        httpOnly: false,
      })
    }
    return response.redirect().back()
  }
}
