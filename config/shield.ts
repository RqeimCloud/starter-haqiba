import app from '@adonisjs/core/services/app'
import { defineConfig } from '@adonisjs/shield'

/** Vite's dev server talks to the page over a websocket; production has no such thing. */
const devConnect = app.inProduction ? [] : ['ws:', 'wss:']

const shieldConfig = defineConfig({
  /**
   * Content-Security-Policy: only this app's own scripts run. The layout's one inline script
   * and the Vite tags carry the per-request nonce (`cspNonce`); anything else is blocked and
   * reported to /csp-report, which lands in the error log.
   *
   * To load something from another origin (a font, an analytics script, an embed), add that
   * exact origin to the one directive that needs it, never `*` or 'unsafe-eval'.
   */
  csp: {
    enabled: true,
    directives: {
      defaultSrc: [`'self'`],
      scriptSrc: [`'self'`, '@nonce'],
      // Vue, motion-v and the UI kit set inline styles; styles cannot run code.
      styleSrc: [`'self'`, `'unsafe-inline'`],
      imgSrc: [`'self'`, 'data:', 'blob:'],
      fontSrc: [`'self'`, 'data:'],
      connectSrc: [`'self'`, ...devConnect],
      objectSrc: [`'none'`],
      baseUri: [`'self'`],
      formAction: [`'self'`],
      frameAncestors: [`'none'`],
      reportUri: ['/csp-report'],
    },
    reportOnly: false,
  },

  csrf: {
    enabled: true,
    /** Bearer-token doors never read the session cookie; browsers post CSP reports bare. */
    exceptRoutes: (ctx) => {
      const url = ctx.request.url()
      return url.startsWith('/api/') || url === '/mcp' || url === '/csp-report'
    },
    enableXsrfCookie: true,
    // The XSRF cookie must reach the app inside Rqeim Agent's live preview too (config/session.ts).
    cookieOptions: app.inDev ? { secure: true, sameSite: 'none', partitioned: true } : {},
    methods: ['POST', 'PUT', 'PATCH', 'DELETE'],
  },

  xFrame: {
    enabled: true,
    action: 'DENY',
  },

  hsts: {
    enabled: true,
    maxAge: '180 days',
  },

  contentTypeSniffing: {
    enabled: true,
  },
})

export default shieldConfig
