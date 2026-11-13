import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'

/**
 * The headers shield does not set, on every response (pages, files, errors). shield already
 * sends the CSP, HSTS, X-Frame-Options and nosniff.
 *
 * - Referrer-Policy: other sites see only this app's origin, never a page path or its query.
 * - Permissions-Policy: no page may use the camera, microphone, location or payments. A feature
 *   that needs one turns it on here for this origin only, e.g. `camera=(self)`.
 * - Cross-Origin-Opener-Policy: a page opened from another site cannot reach this one's window.
 */
export default class SecurityHeadersMiddleware {
  async handle({ response }: HttpContext, next: NextFn) {
    response.header('Referrer-Policy', 'strict-origin-when-cross-origin')
    response.header(
      'Permissions-Policy',
      'camera=(), microphone=(), geolocation=(), payment=(), usb=()'
    )
    response.header('Cross-Origin-Opener-Policy', 'same-origin')
    return next()
  }
}
