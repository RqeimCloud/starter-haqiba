import './css/app.css'
import { client } from '~/client'
import { directionOf, type Locale } from '~/lib/i18n'
import { installErrorReporter } from '~/lib/error_reporter'
import { createInertiaApp, router } from '@inertiajs/vue3'
import { TuyauProvider } from '@adonisjs/inertia/vue'
import { createApp, type DefineComponent, h } from 'vue'
import { resolvePageComponent } from '@adonisjs/inertia/helpers'

/** `/auth/login` -> `auth`; `/` -> `` (the public site). */
const areaOf = (url: string) => new URL(url, location.origin).pathname.split('/')[1] ?? ''

createInertiaApp({
  title: (title) => (title ? `${title} · App` : 'App'),
  resolve: (name) =>
    resolvePageComponent(
      `./pages/${name}.vue`,
      import.meta.glob<DefineComponent>('./pages/**/*.vue')
    ),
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
      viewTransition: options.viewTransition ?? areaOf(href) !== areaOf(location.href),
    }),
    /** Prefetched pages stay fresh for 30s and usable (then refreshed) for 5 minutes. */
    prefetch: { cacheFor: ['30s', '5m'] },
  },
  progress: { color: 'var(--ring)', delay: 150 },
})

/** The server renders `lang`/`dir` once; keep them right after a language switch. */
router.on('navigate', (event) => {
  const locale = event.detail.page.props.locale as Locale
  document.documentElement.lang = locale
  document.documentElement.dir = directionOf(locale)
})
