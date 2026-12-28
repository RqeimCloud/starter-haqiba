import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'

/**
 * Until the first account exists there is nothing to show but the installation screen, so every
 * page goes there. Doors that must answer without a database user stay open: the setup itself,
 * the health probe, the machine API and MCP, and the files a page needs before it can render.
 */
const OPEN = [
  '/setup',
  '/health',
  '/api/',
  '/mcp',
  '/assets/',
  '/fonts/',
  '/favicon',
  '/robots.txt',
  '/sitemap.xml',
  '/manifest.webmanifest',
  '/client-errors',
  '/csp-report',
  '/locale/',
]

export default class SetupMiddleware {
  async handle({ request, response }: HttpContext, next: () => Promise<void>) {
    const url = request.url()
    if (OPEN.some((path) => url.startsWith(path))) return next()
    if (await User.query().first()) return next()
    return response.redirect().toRoute('setup')
  }
}
