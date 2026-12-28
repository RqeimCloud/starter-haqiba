import type { App } from 'vue'
import { router } from '@inertiajs/vue3'
import { urlFor } from '~/client'

type Kind = 'error' | 'rejection' | 'vue' | 'http' | 'network'

/** A page that loops on an error must not flood the log: 20 reports per page load at most. */
let left = 20

function report(kind: Kind, error: unknown) {
  if (left <= 0) return
  const failure =
    error instanceof Error ? error : new Error(typeof error === 'string' ? error : String(error))
  // Noise from the browser itself, never from our code.
  if (failure.message.includes('ResizeObserver loop')) return
  left--
  const token = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]+)/)?.[1]
  void fetch(urlFor('reports.client'), {
    method: 'POST',
    keepalive: true,
    credentials: 'same-origin',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...(token ? { 'X-XSRF-TOKEN': decodeURIComponent(token) } : {}),
    },
    body: JSON.stringify({
      kind,
      message: failure.message.slice(0, 2000),
      stack: failure.stack?.slice(0, 8000),
      url: location.pathname,
    }),
  }).catch(() => {
    // Offline, or the page is closing: a report that fails must not become the next error.
  })
}

/**
 * Sends every error the visitor hits to the app's error log (/admin/errors, `list_errors`):
 * component errors, uncaught errors and rejections, and Inertia visits that came back as
 * something other than a page or never came back. The console still shows them.
 */
export function installErrorReporter(app: App) {
  app.config.errorHandler = (error) => {
    console.error(error)
    report('vue', error)
  }
  addEventListener('error', (event) => {
    // Scripts from extensions and other origins are not ours to fix.
    if (event.filename && !event.filename.startsWith(location.origin)) return
    report('error', event.error ?? event.message)
  })
  addEventListener('unhandledrejection', (event) => report('rejection', event.reason))
  router.on('httpException', (event) => {
    report('http', `${event.detail.response.status} answered a visit to ${location.pathname}`)
  })
  router.on('networkError', (event) => report('network', event.detail.error))
}
