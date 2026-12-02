/*
 * The app's only service worker (registered in inertia/lib/pwa.ts), the same design as Rqeim
 * Account and Rqeim Cloud. It caches nothing: a page opened with no network gets the offline
 * page below instead of the browser's error, and every other request (scripts, Inertia visits,
 * API calls, files) is never touched, so a deploy shows on the very next request.
 */
const OFFLINE_PAGE = `<!doctype html>
<html lang="ar" dir="rtl">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="color-scheme" content="light dark" />
    <title>لا يوجد اتصال · Offline</title>
    <style>
      :root { color-scheme: light dark; --bg: #fafafa; --fg: #18181b; --muted: #52525b; }
      @media (prefers-color-scheme: dark) { :root { --bg: #09090b; --fg: #fafafa; --muted: #a1a1aa; } }
      body { margin: 0; min-height: 100dvh; display: grid; place-items: center; background: var(--bg);
        color: var(--fg); font: 16px/1.6 system-ui, sans-serif; text-align: center; padding: 24px; }
      h1 { font-size: 20px; margin: 0 0 4px; }
      p { color: var(--muted); margin: 0 0 24px; }
      button { min-height: 44px; padding: 0 20px; border-radius: 10px; border: 0; font: inherit;
        font-weight: 500; background: var(--fg); color: var(--bg); cursor: pointer; }
    </style>
  </head>
  <body>
    <main>
      <h1>لا يوجد اتصال بالإنترنت</h1>
      <p>تحقق من اتصالك ثم أعد المحاولة.</p>
      <h1 lang="en" dir="ltr">You are offline</h1>
      <p lang="en" dir="ltr">Check your connection and try again.</p>
      <button type="button" onclick="location.reload()">إعادة المحاولة · Try again</button>
    </main>
  </body>
</html>`

self.addEventListener('install', () => self.skipWaiting())

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      // Whatever an older worker on this origin stored is a build the server no longer serves.
      const keys = await caches.keys()
      await Promise.all(keys.map((key) => caches.delete(key)))
      await self.clients.claim()
    })()
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  // Only a top-level page load; nothing else is intercepted or stored.
  if (request.method !== 'GET' || request.mode !== 'navigate') return
  // Options make a new request, which would carry this worker's address as its Referer and
  // send a «back» redirect (the language switch) to /sw.js: the page's own referrer is kept.
  event.respondWith(
    fetch(request, { cache: 'no-store', referrer: request.referrer }).catch(
      () =>
        new Response(OFFLINE_PAGE, {
          headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' },
        })
    )
  )
})
