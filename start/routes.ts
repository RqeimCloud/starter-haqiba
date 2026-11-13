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
import { apiThrottle, authThrottle } from '#start/limiter'

router.on('/').renderInertia('home', {}).as('home')
router.get('/health', [controllers.Health]).as('health')
router.post('/locale/:locale', [controllers.Locale, 'update']).as('locale.update')

router
  .group(() => {
    router.get('login', [controllers.Session, 'create'])
    router.post('login', [controllers.Session, 'store']).use(authThrottle)
    router.get('signup', [controllers.NewAccount, 'create'])
    router.post('signup', [controllers.NewAccount, 'store']).use(authThrottle)
  })
  .prefix('/auth')
  .use(middleware.guest())

router.post('/auth/logout', [controllers.Session, 'destroy']).use(middleware.auth())

router
  .group(() => {
    router.get('/', [controllers.Dashboard, 'index']).as('dashboard')
    router.post('notes', [controllers.Dashboard, 'store'])
    router.delete('notes/:id', [controllers.Dashboard, 'destroy'])
    router.get('tokens', [controllers.Tokens, 'index'])
    router.post('tokens', [controllers.Tokens, 'store'])
    router.delete('tokens/:id', [controllers.Tokens, 'destroy'])
  })
  .prefix('/dashboard')
  .use(middleware.auth())

router
  .group(() => {
    router.get('/', [controllers.Admin, 'index']).as('admin')
  })
  .prefix('/admin')
  .use([middleware.auth(), middleware.admin()])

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
