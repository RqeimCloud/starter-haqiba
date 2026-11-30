import { router } from '@inertiajs/vue3'
import type { Page, VisitOptions } from '@inertiajs/core'

/**
 * Phone navigation that never waits on the network (the same code as Rqeim Account and
 * Rqeim Cloud): a page this window has already seen, visited or prefetched by the bottom bar,
 * is painted at once from its last props through Inertia's instant visit, and the visit's own
 * request then replaces them with the server's answer. Offline, that request fails and the
 * remembered page simply stays.
 *
 * Memory only, for this window: nothing reaches Cache Storage, the HTTP cache or Web Storage,
 * so a reload or a new launch still asks the server first (`public/sw.js` caches nothing, and
 * the Inertia middleware sends `no-store`). Desktop keeps Inertia's ordinary visits.
 */

type Remembered = Pick<Page, 'component' | 'props'>

const pages = new Map<string, Remembered>()
let viewer: unknown
let language: unknown

/** The phone shell's breakpoint: the bottom bar shows below `lg`. */
export const PHONE_QUERY = '(max-width: 1023px)'
const isPhone = () => window.matchMedia(PHONE_QUERY).matches

const keyOf = (href: string) => {
  const url = new URL(href, window.location.origin)
  return url.pathname + url.search
}

function remember(page: Page) {
  // Sign-in screens are single-use and error pages are not a place to come back to.
  if (/^(auth|errors)\//.test(page.component)) return
  // Another person in the same window must never be shown this one's pages.
  const user = (page.props.user as { id?: unknown } | null | undefined)?.id ?? null
  if (user !== viewer) pages.clear()
  viewer = user
  // A page remembered in the other language would paint in it, then flip when its request
  // lands: a new language forgets every remembered and prefetched page.
  const locale = page.props.locale
  if (language !== undefined && locale !== language) {
    pages.clear()
    router.flushAll()
  }
  language = locale
  pages.set(keyOf(page.url), { component: page.component, props: page.props })
}

export function installInstantNavigation(): void {
  router.on('navigate', (event) => remember(event.detail.page))
  router.on('prefetched', (event) => {
    // Typed as the raw body, but Inertia has already parsed it into the page.
    const page: unknown = event.detail.response.data
    if (page && typeof page === 'object' && 'component' in page) remember(page as Page)
  })
}

/**
 * `defaults.visitOptions`: turns a plain phone visit to a remembered page into an instant one.
 * Reloads, filters (`preserveState`), partial and data-carrying visits keep their own semantics.
 */
export function instantVisitOptions(href: string, options: VisitOptions): Partial<VisitOptions> {
  if (!isPhone() || options.prefetch || options.component) return {}
  if ((options.method ?? 'get') !== 'get' || options.preserveState || options.only?.length)
    return {}
  if (options.data && Object.keys(options.data).length) return {}
  const key = keyOf(href)
  if (key === keyOf(window.location.href)) return {}
  const page = pages.get(key)
  if (!page) return {}
  return {
    component: page.component,
    // The shell's shared props (viewer, locale, flags) are the live ones.
    pageProps: (_current, shared) => ({ ...page.props, ...shared }),
  }
}
