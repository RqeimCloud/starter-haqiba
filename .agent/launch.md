# Before launch: search engines, link previews, the installable app, legal pages

- `robots.txt` and `sitemap.xml` come from `app/controllers/seo_controller.ts`. Add a public
  page to `publicPaths` there when you add one under `/`.
- `description` and Open Graph tags are rendered on the server in
  `resources/views/inertia_layout.edge` from `app.meta.*`, so link previews work without JS.
  The preview image is `public/og-image.png` (1200×630): replace it with the owner's logo and
  name before launch.
- **Installable app (PWA).** `/manifest.webmanifest` (`SeoController.manifest`, in the visitor's
  language), the icons in `public/icons/`, and `public/sw.js`, a worker that **caches nothing**:
  it answers a page load with no network with its inlined offline page and never touches any
  other request. Do not add caching or `vite-plugin-pwa`: a cache would serve an old build after a
  deploy. `inertia/lib/pwa.ts` registers it (`updateViaCache: 'none'`, a check on resume, one
  reload when a new deploy's worker takes over) and, in the installed app, keeps back/forward
  gestures on the page and replaces history on iOS. Pinch zoom stays on (accessibility). Replace
  the icons with the owner's mark (192, 512, maskable 512 with the mark inside the middle 80%,
  apple-touch 180).
- `/privacy` and `/terms` are template text in `resources/lang/*/app.json` (`legal.*`): replace
  it with the owner's own before launch.
