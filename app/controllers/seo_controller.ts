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

  /**
   * The web app manifest, in the visitor's language. Installing the app needs nothing more:
   * there is no service worker on purpose, so nothing is cached and every change shows at once.
   */
  async manifest({ i18n, response }: HttpContext) {
    response.header('Content-Type', 'application/manifest+json; charset=utf-8')
    response.header('Cache-Control', 'no-cache')
    return {
      name: i18n.t('app.name'),
      short_name: i18n.t('app.name'),
      description: i18n.t('app.meta.description'),
      lang: i18n.locale,
      dir: i18n.locale === 'ar' ? 'rtl' : 'ltr',
      id: '/',
      start_url: '/dashboard',
      scope: '/',
      display: 'standalone',
      theme_color: '#09090b',
      background_color: '#09090b',
      icons: [
        { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
        {
          src: '/icons/icon-maskable-512.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'maskable',
        },
      ],
    }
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
