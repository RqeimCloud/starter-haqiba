import './css/app.css'
import { client } from '~/client'
import { directionOf, type Locale } from '~/lib/i18n'
import { installErrorReporter } from '~/lib/error_reporter'
import { installInstantNavigation, instantVisitOptions } from '~/lib/instant_navigation'
import { installPwa, shouldReplaceHistory } from '~/lib/pwa'
import { createInertiaApp, router } from '@inertiajs/vue3'
import { TuyauProvider } from '@adonisjs/inertia/vue'
import { createApp, type DefineComponent, h } from 'vue'
import { resolvePageComponent } from '@adonisjs/inertia/helpers'

/** `/auth/login` -> `auth`; `/` -> `` (the public site). */
const areaOf = (url: string) => new URL(url, location.origin).pathname.split('/')[1] ?? ''

/**
 * Every page is imported eagerly (as in Rqeim Account and Rqeim Cloud): the build ships one
 * `app.js`, so a tap never waits for a page's chunk after its props arrive. Split a page off
 * with a dynamic `import()` only when it pulls in a heavy library nothing else needs.
 */
const pages = import.meta.glob<DefineComponent>('./pages/**/*.vue', { eager: true })

// The installed app's history behaviour and the offline-page worker (public/sw.js).
installPwa()
// Phone visits paint a remembered page first and let the request refresh it.
installInstantNavigation()

createInertiaApp({
  title: (title) => (title ? `${title} · App` : 'App'),
  resolve: (name) => resolvePageComponent(`./pages/${name}.vue`, pages),
  setup({ el, App, props, plugin }) {
    const app = createApp({
      render: () => h(TuyauProvider, { client }, { default: () => h(App, props) }),
    })
    installErrorReporter(app)
    app.use(plugin).mount(el)
  },
  defaults: {
    /**
     * Moving between areas (/, /auth, /dashboard, /admin) animates with the View Transitions
     * API; moving inside one area swaps instantly. Browsers without the API just swap.
     */
    visitOptions: (href, options) => ({
      ...options,
      ...instantVisitOptions(href, options),
      viewTransition: options.viewTransition ?? areaOf(href) !== areaOf(location.href),
      replace: shouldReplaceHistory() || options.replace,
    }),
    /** Prefetched pages stay fresh for 30s and usable (then refreshed) for 5 minutes. */
    prefetch: { cacheFor: ['30s', '5m'] },
  },
  progress: { color: 'var(--ring)', delay: 150 },
})

/**
 * The server renders `lang`/`dir` once, so a client-side visit keeps the first language's
 * direction: set them from the page props on every finished visit (Inertia v3 has no `navigate`).
 */
router.on('success', (event) => {
  const locale = event.detail.page.props.locale as Locale
  document.documentElement.lang = locale
  document.documentElement.dir = directionOf(locale)
})
