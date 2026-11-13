import env from '#start/env'
import type { HttpContext } from '@adonisjs/core/http'

/** Public pages a search engine may list. Add a page here when you add one to `/`. */
const publicPaths = ['/', '/privacy', '/terms']

export default class SeoController {
  async robots({ response }: HttpContext) {
    const sitemap = new URL('/sitemap.xml', env.get('APP_URL')).href
    response.header('Content-Type', 'text/plain; charset=utf-8')
    return [
      'User-agent: *',
      'Disallow: /auth/',
      'Disallow: /dashboard',
      'Disallow: /admin',
      'Disallow: /api/',
      'Disallow: /mcp',
      '',
      `Sitemap: ${sitemap}`,
      '',
    ].join('\n')
  }

  async sitemap({ response }: HttpContext) {
    const urls = publicPaths
      .map((path) => `  <url><loc>${new URL(path, env.get('APP_URL')).href}</loc></url>`)
      .join('\n')
    response.header('Content-Type', 'application/xml; charset=utf-8')
    return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`
  }
}
