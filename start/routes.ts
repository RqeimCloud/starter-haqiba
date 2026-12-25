/*
|--------------------------------------------------------------------------
| Routes
|--------------------------------------------------------------------------
|
| Four areas, each behind its own prefix: `/` (public), `/auth`, `/dashboard`, `/admin`. Pages
| are Inertia pages; bearer-token doors live at `/api/v1` and `/mcp`.
|
*/

import { middleware } from '#start/kernel'
import { operations } from '#operations/index'
import { runRest } from '#operations/rest'
import { openApiDocument } from '#operations/openapi'
import { controllers } from '#generated/controllers'
import router from '@adonisjs/core/services/router'
import { apiThrottle, authThrottle, reportThrottle } from '#start/limiter'

const Setup = () => import('#controllers/setup_controller')

/** The installation screen: the only page a database with no account can reach. */
router.get('/setup', [Setup, 'show']).as('setup')
router.post('/setup', [Setup, 'store'])

router.on('/').renderInertia('home', {}).as('home')
router.on('/privacy').renderInertia('legal', { page: 'privacy' }).as('privacy')
router.on('/terms').renderInertia('legal', { page: 'terms' }).as('terms')
router.get('/robots.txt', [controllers.Seo, 'robots']).as('robots')
router.get('/sitemap.xml', [controllers.Seo, 'sitemap']).as('sitemap')
router.get('/manifest.webmanifest', [controllers.Seo, 'manifest']).as('manifest')
router.get('/health', [controllers.Health]).as('health')
router.get('/locale/:locale', [controllers.Locale, 'update']).as('locale.update')

/** What browsers report about themselves; both land in the error log (/admin/errors). */
router.post('/client-errors', [controllers.Reports, 'client']).use(reportThrottle)
router.post('/csp-report', [controllers.Reports, 'csp']).use(reportThrottle)

router
  .group(() => {
    router.get('login', [controllers.Session, 'create'])
    router.post('login', [controllers.Session, 'store']).use(authThrottle)
    router.get('signup', [controllers.NewAccount, 'create'])
    router.post('signup', [controllers.NewAccount, 'store']).use(authThrottle)
    router.get('forgot-password', [controllers.PasswordReset, 'create'])
    router.post('forgot-password', [controllers.PasswordReset, 'store']).use(authThrottle)
    router.get('reset-password/:id', [controllers.PasswordReset, 'edit']).as('password_reset.edit')
    router.post('reset-password/:id', [controllers.PasswordReset, 'update']).use(authThrottle)
  })
  .prefix('/auth')
  .use(middleware.guest())

router.post('/auth/logout', [controllers.Session, 'destroy']).use(middleware.auth())
/** Opened from the confirmation email, signed in or not: the signed link is the proof. */
router
  .get('/auth/verify-email/:id', [controllers.EmailVerification, 'show'])
  .as('email_verification.show')

router
  .group(() => {
    router.get('/', [controllers.Dashboard, 'index']).as('dashboard')
    router.get('scan', [controllers.Scan, 'show'])
    router.post('students/:studentId/points', [controllers.Scan, 'award'])
    router.delete('points/:id', [controllers.Scan, 'undo'])
    router.get('students', [controllers.Students, 'index'])
    router.get('students/cards', [controllers.Students, 'cards'])
    router.post('classes', [controllers.Students, 'storeClass'])
    router.post('classes/:classId/students', [controllers.Students, 'import'])
    router.post('students', [controllers.Students, 'store'])
    router.patch('students/:id', [controllers.Students, 'update'])
    router.post('students/delete', [controllers.Students, 'destroy'])
    router.get('reasons', [controllers.Reasons, 'index'])
    router.post('reasons', [controllers.Reasons, 'store'])
    router.patch('reasons/:id', [controllers.Reasons, 'update'])
    router.delete('reasons/:id', [controllers.Reasons, 'destroy'])
    router.post('reasons/order', [controllers.Reasons, 'order'])
    router.get('tokens', [controllers.Tokens, 'index'])
    router.post('tokens', [controllers.Tokens, 'store'])
    router.delete('tokens/:id', [controllers.Tokens, 'destroy'])
    router.get('files', [controllers.Files, 'index'])
    router.post('files', [controllers.Files, 'store'])
    router.get('files/:id', [controllers.Files, 'show'])
    router.delete('files/:id', [controllers.Files, 'destroy'])
    router.post('verify-email', [controllers.EmailVerification, 'store']).use(authThrottle)
    router.get('settings', [controllers.Settings, 'index'])
    router.post('settings/profile', [controllers.Settings, 'profile'])
    // The password is checked again on each of these, so they share the sign-in throttle.
    router.post('settings/password', [controllers.Settings, 'password']).use(authThrottle)
    router.post('settings/email', [controllers.Settings, 'email']).use(authThrottle)
    router.post('settings/sessions', [controllers.Settings, 'sessions'])
    router.get('settings/export', [controllers.Settings, 'export'])
    router.delete('settings', [controllers.Settings, 'destroy']).use(authThrottle)
  })
  .prefix('/dashboard')
  .use(middleware.auth())

router
  .group(() => {
    router.get('/', [controllers.Admin, 'index']).as('admin')
    router.get('errors', [controllers.Admin, 'errors'])
    router.post('errors/:id/resolve', [controllers.Admin, 'resolve'])
    router.get('activity', [controllers.Admin, 'activity'])
    router.post('users/:id/role', [controllers.Admin, 'role'])
    router.post('users/:id/suspension', [controllers.Admin, 'suspension'])
  })
  .prefix('/admin')
  // Each page's operation checks its own permission too (errors, activity, roles, suspension).
  .use([middleware.auth(), middleware.can({ permission: 'admin.access' })])

/**
 * Bearer-token doors. The IP throttle runs before the token is read; the `api` guard never
 * falls back to the session cookie, so these routes are exempt from CSRF and safe to be.
 */
router
  .group(() => {
    for (const op of operations) {
      router.route(op.path, [op.method], (ctx) => runRest(ctx, op)).as(op.name)
    }
  })
  .prefix('/api/v1')
  .as('api')
  .use([apiThrottle, middleware.auth({ guards: ['api'] })])

/** The /api/v1 contract, generated from the same operations. Public: it holds no data. */
router.get('/api/v1/openapi.json', () => openApiDocument()).as('openapi')

router
  .post('/mcp', [controllers.Mcp, 'handle'])
  .use([apiThrottle, middleware.auth({ guards: ['api'] })])
router.route('/mcp', ['GET', 'DELETE'], [controllers.Mcp, 'notAllowed'])
