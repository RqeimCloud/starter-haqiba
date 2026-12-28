import { router } from '@inertiajs/vue3'

/**
 * The installed app (home screen), the same behaviour as Rqeim Account and Rqeim Cloud.
 * Pinch zoom is deliberately left on: text must stay zoomable for people who need it.
 */

type IOSNavigator = Navigator & { standalone?: boolean }

const isIOS =
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  // iPadOS reports a desktop user agent unless "Request Mobile Website" is on.
  (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1)

/** Opened from the home screen, not in a browser tab. */
const standalone =
  window.matchMedia('(display-mode: standalone)').matches ||
  (navigator as IOSNavigator).standalone === true

/**
 * iOS keeps a history entry per visit and its edge swipe cannot be stopped once installed, so
 * every visit in the installed iPhone/iPad app replaces the current entry instead.
 */
export const shouldReplaceHistory = () => standalone && isIOS

/** Two reloads in a row mean something is fighting; leave the second one alone. */
const RELOAD_GUARD_MS = 10_000
const UPDATE_CHECK_MS = 30 * 60 * 1000

function reloadOnce() {
  try {
    const last = Number(sessionStorage.getItem('sw-reload') ?? 0)
    if (Date.now() - last < RELOAD_GUARD_MS) return
    sessionStorage.setItem('sw-reload', String(Date.now()))
  } catch {
    // Storage is blocked: reload anyway.
  }
  window.location.reload()
}

export function installPwa(): void {
  // Inside the installed app a back/forward gesture stays on the page: the traversal is
  // re-routed to the current URL with `replace`, so the scroll position survives.
  if (standalone) {
    window.addEventListener(
      'popstate',
      (event) => {
        event.stopImmediatePropagation()
        router.visit(window.location.href, { replace: true, preserveScroll: true })
      },
      true
    )
  }

  if (!('serviceWorker' in navigator)) return
  const container = navigator.serviceWorker
  // No controller yet = a first install, not a deploy: reloading for it would loop.
  const hadController = Boolean(container.controller)
  void (async () => {
    let registration: ServiceWorkerRegistration
    try {
      registration = await container.register('/sw.js', { updateViaCache: 'none' })
    } catch {
      // No worker (blocked storage, private mode): the app works, without the offline page.
      return
    }
    // An installed app is resumed far more often than reopened, so it looks for a new build
    // when it comes back to the screen and every half hour.
    const check = () => {
      if (document.visibilityState !== 'visible') return
      void registration.update().catch(() => {
        // Offline: the next check looks again.
      })
    }
    document.addEventListener('visibilitychange', check)
    window.setInterval(check, UPDATE_CHECK_MS)
  })()
  // A new deploy's worker took over an open window: move it onto the new build once.
  container.addEventListener('controllerchange', () => {
    if (hadController) reloadOnce()
  })
}
