import vine from '@vinejs/vine'
import type { HttpContext } from '@adonisjs/core/http'
import { recordError } from '#services/error_log'

const clientError = vine.create({
  kind: vine.enum(['error', 'rejection', 'vue', 'http', 'network'] as const),
  message: vine.string().maxLength(2000),
  stack: vine.string().maxLength(8000).optional(),
  url: vine.string().maxLength(2000).optional(),
})

type CspReport = {
  'csp-report'?: {
    'document-uri'?: string
    'violated-directive'?: string
    'effective-directive'?: string
    'blocked-uri'?: string
  }
}

/**
 * What the browser reports about itself: script errors on any page (inertia/lib/error_reporter.ts)
 * and Content-Security-Policy violations. Both go to the same error log as the server's own.
 */
export default class ReportsController {
  async client({ request, response, auth }: HttpContext) {
    const { kind, message, stack, url } = await clientError.validate(request.body())
    await recordError({
      source: 'client',
      // A dropped connection or an odd response is the visitor's network as often as our bug.
      level: kind === 'network' || kind === 'http' ? 'warning' : 'error',
      message: `${kind}: ${message}`,
      stack,
      url,
      userId: auth.user?.id,
    })
    return response.noContent()
  }

  async csp({ request, response }: HttpContext) {
    const report = (request.body() as CspReport)['csp-report']
    if (report) {
      const directive = report['effective-directive'] ?? report['violated-directive'] ?? 'unknown'
      await recordError({
        source: 'csp',
        level: 'warning',
        message: `${directive} blocked ${report['blocked-uri'] ?? 'unknown'}`.slice(0, 300),
        url: report['document-uri'],
      })
    }
    return response.noContent()
  }
}
