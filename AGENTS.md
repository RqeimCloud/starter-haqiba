# Working on this app

**This app is Teacher's Kit (حقيبة المعلم):** a teacher's classes and students, a QR card per
student, the reasons points are given or taken for, and a leaderboard. Its own code is
`app/operations/classes.ts` (classes and students), `app/operations/points.ts` (reasons, awards,
the overview), the four pages under `inertia/pages/dashboard/` (`index` the leaderboard, `scan`,
`students` with `cards`, `reasons`) and `tests/functional/classroom.spec.ts`. Every row belongs
to one account (`user_id`): two teachers on one app never see each other's students. A new account
starts with nine reasons in its language (`addStarterReasons`). Everything below is the web-app
template it is built on.

An AdonisJS 7 monolith with SQLite (PostgreSQL when it grows), run by Rqeim Cloud from `compose.yaml`. Server, pages and
database live in this repository and ship together in one deploy. Use the stack below as it is:
it was chosen because it is fast, safe, and well known to models, so stay inside it for the best
and safest results. Do not add a second framework, UI kit, router, state library, or HTTP client.

## Who you work for

The owner of this app is usually not a programmer. They describe what they want in their own
words and judge the result by using it. So:

- **Answer in the owner's language** (Arabic if they write Arabic), in plain words: what changed
  for them and how to try it, not file names, commands or framework terms. Keep code details for
  when they ask.
- **Show, don't tell.** After a change, give the link to the page to try (the copy's preview)
  and the exact steps ("open Settings, change your name, press Save"). Never say it works
  without having seen it work: run the checks below, and open the page when you can.
- **One question at a time, with a recommendation.** Ask only what you cannot decide from this
  file or the code, and offer a default ("I suggest X; shall I?"). Do not hand them choices of
  libraries or architecture.
- **Ask before anything that cannot be undone or that real people will see:** publishing to
  production, deleting data, sending email or WhatsApp to anyone other than the owner, changing
  prices or legal text. Say what will happen in one sentence first.
- **Finish the whole feature**: both languages, phone and desktop, dark mode, empty and error
  states, and a test. Half a feature is a support request later.
- If something fails, say what the owner will notice and what you are doing about it; read
  `/admin/errors` (or `list_errors`) before guessing.

## Look things up, do not guess

The libraries here are newer than most models' training (AdonisJS 7, Inertia 3, Tailwind 4,
TypeScript 6, Vite 8). Before using an API you are not sure of, read its current docs with the
**Context7** MCP server, which this repository configures for local agents (`.mcp.json` for
Claude Code and others, `opencode.json` for OpenCode): resolve the library, then ask for the
exact topic and version. When docs and this file disagree, this file wins for how this app is
built; the docs win for what an API is called. Read the code already here first: most patterns
(a page, a form, an operation, a job, a test) have an example to copy.

## The stack (required)

| Layer       | Use                                                                          | Where                                              |
| ----------- | ---------------------------------------------------------------------------- | -------------------------------------------------- |
| Server      | AdonisJS 7, Lucid, VineJS, `@adonisjs/auth`, i18n                            | `app/`, `start/`, `config/`                        |
| Pages       | **Inertia 3 + Vue 3.5** (`<script setup lang="ts">`)                         | `inertia/pages/`                                   |
| Components  | **shadcn-vue** on Reka UI, Tailwind CSS 4                                    | `inertia/components/ui/`                           |
| Composables | **VueUse** before writing your own                                           | `@vueuse/core`                                     |
| Motion      | **motion-v** (`motion.*`, `AnimatePresence`)                                 | wrap pages in `MotionConfig reduced-motion="user"` |
| Icons       | `@lucide/vue`                                                                |                                                    |
| Tooling     | Vite 8 (Vite+), Oxlint, Oxfmt, TypeScript 6, `vue-tsc`                       | `vite.config.ts` (`lint`/`fmt`)                    |
| Database    | SQLite (`DB_FILE` on the `data` volume); PostgreSQL 18 by `DB_CONNECTION=pg` | `database/migrations/`                             |

Client libraries are `devDependencies`: Vite bundles them, so the production image stays small.
Server libraries are `dependencies`.

## A new app installs itself

A database with no user is an app nobody owns yet, so every page goes to `/setup` (the setup
middleware) and the only screen is the installation form: the owner's name, email and password.
That first account is created with the `admin` role, signed in, and sent to `/dashboard`; from
then on `/setup` redirects to sign-in and the app behaves normally. Nothing is seeded into a new
app except what its own seeder adds, so the installation screen never shows demo accounts.
`ADMIN_EMAILS` still marks untouchable owners when a deployment sets it.

## Inertia is the only way to render a page

- Every screen is an Inertia page: a controller action returns `inertia.render('<area>/<page>',
  props)`, and the page declares its props with `defineProps<{...}>()`. The server type-checks
  `render` against those props.
- Do not build pages that fetch their own data from JSON endpoints, and do not add Edge pages.
  `resources/views/inertia_layout.edge` is the only Edge file.
- Navigate and submit with `Link` and `Form` from `@adonisjs/inertia/vue`, by **route name**
  (`route="tokens.index"`), never by hard-coded URL. Names are typed from `start/routes.ts`; run
  `node ace codegen` after changing routes or pages (`node ace serve` does it for you).
  Commit what it writes under `.adonisjs/`: the production build reads the route registry from
  there (only the dev server regenerates it), so never add `.adonisjs` to `.dockerignore`.
- Shared props (`user`, `locale`, `errors`) and flash (`success`, `error`, `token`) come from
  `app/middleware/inertia_middleware.ts`. Return models through a transformer, never raw.

## Areas and prefixes

| Prefix       | Who                              | Layout                     |
| ------------ | -------------------------------- | -------------------------- |
| `/`          | everyone (landing, public pages) | `inertia/layouts/site.vue` |
| `/auth`      | guests (sign in, sign up, reset) | `inertia/layouts/auth.vue` |
| `/dashboard` | signed-in users                  | `inertia/layouts/app.vue`  |
| `/admin`     | roles with `admin.access`        | `inertia/layouts/app.vue`  |

New pages go under one of these prefixes, with the matching middleware group in `start/routes.ts`.
Moving **between** areas animates with the View Transitions API (`defaults.visitOptions` in
`inertia/app.ts`); moving inside an area swaps instantly. Keep it that way.

## Fast navigation, data from the server

- **One shell, the one Rqeim Account and Rqeim Cloud use** (`inertia/layouts/app.vue`,
  `inertia/components/app_navigation.vue`): from `lg` up a top bar above the page (the mark, the
  destinations, language/theme/sign-out) while there are at most `TOP_BAR_MAX` (5) destinations,
  and an icon rail on the inline start once there are more, beside the page in one floating
  card; below `lg` the page alone and a bottom bar of four destinations plus «المزيد», a sheet
  with every destination and the same controls. Add a destination to `items` in the layout only;
  the shell picks the bar or the rail by their count.
- Changing the language is a plain link (`GET /locale/:locale`), so the browser reloads the page
  whole: nothing remembered or prefetched in the old language survives.
- Links prefetch: `prefetch` (hover) on the bar and the rail, `prefetch="mount"` in the phone bar. On a phone
  every page this window has seen (visited or prefetched) is painted from memory at once and the
  same visit's request replaces its props (`inertia/lib/instant_navigation.ts`, an Inertia instant
  visit); offline it simply stays, with a banner. Memory only: pages are `no-store` (Inertia
  middleware) and nothing goes to Cache Storage or Web Storage. Never remember `auth/` or
  `errors/` pages, and the copies are dropped when the signed-in user changes.
- Every page is imported eagerly in `inertia/app.ts` (one `app.js`), so a visit never waits for a
  page chunk. Split off with `import()` only a heavy library nothing else needs.
- For a detail page opened from a list, use an instant visit (`instant component="..." :page-props`)
  with the data the list already has; the server's answer replaces it.
- After a write, Inertia reloads the page's props. Do not keep a client-side copy of server data.

## One action, three doors: the dashboard, `/api/v1`, `/mcp`

- Every action a user or an agent can take is one `operation()` in `app/operations/` with a
  VineJS input schema, a `risk` (`read`, `write`, `destructive`) and an `/api/v1` path. Add it to
  `app/operations/index.ts` and it is routed at `/api/v1` and listed as an MCP tool in the same
  change.
- Every door runs it through `perform(op, user, input, door)`, never `op.run` directly: that is
  where the permission check and the activity log live. The dashboard passes `'web'`.
- `permission: '<name>'` makes an operation exist only for roles that have it: it is missing
  from everyone else's MCP tools and answers 404 at `/api/v1`. Admin operations are the one
  place a query is not scoped to the user (`app/operations/admin.ts`).
- Schemas are the contract: describe every field with `.meta({ description })`, bound every
  number and string, and name operations `verb_noun`. A model can only call what is listed, with
  exactly those fields, so it cannot invent an endpoint or a field.
- Refuse expected cases with `OperationError('not_found' | 'conflict')`; let anything else throw.
- **The account itself has no API or MCP door, on purpose.** Changing the password or email,
  exporting the data and deleting the account live only in `/dashboard/settings`
  (`app/controllers/settings_controller.ts`) and ask for the current password again: a leaked
  token must never take over or delete an account.
- Access tokens are made only in `/dashboard/tokens` (shown once, stored as a hash) and work only
  as `Authorization: Bearer app_…` on `/api/v1` and `/mcp`. The `api` guard never reads the
  session cookie, which is why those two prefixes are exempt from CSRF. Never add a route that
  mints tokens.
- `GET /api/v1/openapi.json` is the API's OpenAPI 3.1 document, generated from the same
  operations (`app/operations/openapi.ts`). Never write a path or schema in it by hand.

## Accessibility

- Every layout starts with a "Skip to content" link (`inertia/components/skip_link.vue`) to
  `<main id="main">`; a new layout keeps both.
- Keyboard focus is always visible: shadcn-vue components have their own ring, and `app.css`
  gives one to any other link or button. Never remove an outline without a replacement.
- Every input has a `<Label>` (use `FormField`), every icon-only button an `aria-label`, and the
  current tab `aria-current="page"`. "Reduce motion" turns transitions and animations off.

## Arabic and English, RTL and LTR

- Every string lives in `resources/lang/ar/app.json` and `resources/lang/en/app.json`: add both
  in the same change. Pages use `useI18n().t('key')`; the server uses `ctx.i18n.t('app.key')`.
  Validation messages are in `resources/lang/ar/validator.json`.
- The server picks the language (cookie, then `Accept-Language`, then Arabic) and renders
  `lang`/`dir` on `<html>`.
- Use logical utilities only: `ms-/me-/ps-/pe-`, `start-/end-`, `text-start/end`, `border-s/e`,
  `rounded-s/e`. Never `ml-/mr-/pl-/pr-/left-/right-`. Arrows and direction icons get
  `rtl:-scale-x-100`. Emails, URLs, codes and tokens get `dir="ltr"`.
- Adding a shadcn-vue component: take it from the shadcn-vue registry into
  `inertia/components/ui/<name>/`, import `cn` from `~/lib/utils`, and convert physical classes
  to logical ones.

## Security

- Content-Security-Policy is on (`config/shield.ts`): only this app's own scripts run, and the
  layout's inline script carries `nonce="{{ cspNonce }}"`. Never add `'unsafe-eval'`, `*`, or
  an inline script without the nonce. To load from another origin, add that exact origin to the
  one directive that needs it. A blocked resource shows up in `/admin/errors` (source `csp`).
- Headers shield does not send are set in `app/middleware/security_headers_middleware.ts`:
  `Referrer-Policy`, `Permissions-Policy` (camera, microphone, location and payments are off;
  turn one on for this origin only, e.g. `camera=(self)`, when a feature needs it) and
  `Cross-Origin-Opener-Policy`.
- An expired page (a form sent after its CSRF token or session ran out) answers with the toast
  "This page expired" and returns to the same page (shield's own handling, text in
  `resources/lang/*/errors.json`), never an error screen.
- Validate every input on the server with VineJS; the browser is never trusted.
- Authorization lives in the server: scope every query to `auth.user` (see `app/operations/classes.ts`).
- **Every sign-in goes through `signIn()`** (`app/services/sessions.ts`): it starts a new session
  stamped with the account's `session_version`. `revokeSessions(user)` raises that number and
  deletes the "remember me" tokens, so every other device is signed out on its next request
  (`silent_auth_middleware.ts`). Changing or resetting the password does it, and so does
  "Sign out other devices" in Settings. Never call `auth.use('web').login()` directly.
- Sign-in and sign-up are throttled per visitor address; `/api/v1` and `/mcp` are throttled
  before the token is read (`start/limiter.ts`). Keep new public forms behind a throttle, and
  take the address from `clientIp` there, never from `X-Forwarded-For`.
- Secrets never go in the repository or in `compose.yaml`: add them as the project's variables in
  Rqeim and declare them in `start/env.ts`. Never log or render a secret or a token.
- `compose.yaml` is the run recipe only (a Rqeim platform rule): services, ports, disks, health
  check, and the few variables that wire the app to the platform (`APP_KEY` from a generated
  `${SERVICE_…}`, `APP_URL` from `${RQEIM_PUBLIC_URL}`, a service's internal address). A new
  setting gets its default in the code (`env.get('NAME', default)`, optional in `start/env.ts`);
  a value that differs per owner is a project variable in Rqeim, never a line in the file.

## Roles and permissions

- Each user has one role (`users.role`); what a role may do is code, in
  `app/services/roles.ts`: a list of permissions and, for each role, the ones it has. The
  template ships `admin` (everything), `support` (the admin area without changing roles) and
  `member` (nothing extra).
- **Check permissions, never role names:** `user.can('errors.manage')` on the server,
  `middleware.can({ permission })` on a route group, `permission:` on an operation, and
  `page.props.user.permissions.includes(...)` in a page to hide what the user cannot do (the
  server still checks every request). A new kind of access is a new permission granted to the
  roles that need it; a new role is one line in that file.
- The emails in `ADMIN_EMAILS` (a project variable, comma-separated) are owners: always
  `admin`, and nobody can change their role, so the app never loses its last admin. Everyone
  else gets a role from `/admin` (or `set_user_role`); no one changes their own.
- Whatever a user lacks answers 404, not 403, so it does not reveal that it exists.
- `users.manage` also suspends an account (`set_user_suspended`, the button in `/admin`): it is
  signed out everywhere, cannot sign in, and its tokens answer 401; nothing is deleted, and
  restoring it gives the account back. Owners and your own account cannot be suspended. Prefer
  this to deleting someone else's account.

## Errors and the fix loop

Every error lands in one table, `error_logs`, one row per distinct error with a count:

| Source   | What                                                                      |
| -------- | ------------------------------------------------------------------------- |
| `server` | any 500 on a page (`app/exceptions/handler.ts`)                           |
| `client` | the browser: Vue errors, uncaught errors, failed Inertia visits           |
| `api`    | a 500 at `/api/v1`, and a `warning` for each input that failed validation |
| `mcp`    | a tool that threw, and a `warning` for bad input or an unknown tool name  |
| `job`    | a job that ran out of attempts                                            |
| `csp`    | a resource the Content-Security-Policy blocked                            |

Admins read them at `/admin/errors`; an agent holding a token with `errors.manage` reads them
with the `list_errors` tool. A 500 shows the visitor a short code (the start of the error's
fingerprint, also sent as `X-Error-Reference` to API and MCP callers); when the owner quotes it,
`list_errors` with `reference` finds that exact error, resolved or not. The loop: read the open errors, reproduce and fix the cause in a copy,
publish, then `resolve_error`. An error that happens again reopens by itself, so a fix that did
not hold cannot hide. `warning` rows are callers that asked wrongly: when an agent keeps sending
the same wrong input, the fix is usually a clearer `description` or schema.

- Do not swallow errors to keep the log quiet. An expected refusal is `OperationError`; anything
  else throws and is recorded.
- Everything stored passes `redact()` (`app/services/error_log.ts`): no tokens, emails or query
  strings. Never put user content in an error message.
- `activity_logs` (`/admin/activity`, `list_activity`) records who did what and through which
  door: sign-ins, tokens, files and every write operation. Names and ids only.
- Resolved errors older than 90 days, activity older than 180 days and failed jobs older than 30
  days are pruned daily by the `prune_logs` job.

## Jobs, email and files

- **Jobs:** anything slow or that must survive a failure (email, WhatsApp, a call to another
  service) goes through the queue: `dispatch('send_email', payload)` from
  `app/services/jobs.ts`. Add a job to `app/services/job_list.ts`. It is stored in the `jobs`
  table first, retried with growing delays (5 attempts), and kept with `failed_at` and
  `last_error` when it gives up. A job may run twice, so make it safe to repeat. The queue runs
  only what was queued; it never repeats anything on its own.
- **Periodic work is never scheduled inside the app** (no `node-cron`, no `setInterval`, no
  repeating job): the process restarts on every deploy and sleeps when Rqeim Cloud stops the app
  while idle, and Rqeim neither sees nor records what runs inside it. Two places instead:
  - Housekeeping that may wait (pruning old logs, `app/services/housekeeping.ts`) runs once each
    time the server starts (`start/jobs.ts`): every deploy, and every wake.
  - Work that must happen at a set time (a nightly report, a reminder) is a compose service with
    `x-rqeim: { schedule: '0 3 * * *' }` and its own `command` (an ace command). It shares the
    database: on SQLite it must mount the `data` volume, and a service sharing the app's disk keeps
    «stop when idle» from turning on; move to PostgreSQL first if the app should sleep.
- While the app sleeps («stop when idle»), queued jobs and their retries wait for the next visit.
  Work that cannot wait needs a worker service (below) on PostgreSQL.
- The queue runs inside the web server (`start/jobs.ts`), so one service is enough. Only when
  jobs get CPU-heavy, set `JOBS_IN_PROCESS=false` and add a second service running
  `node ace jobs:work` (see Workers). Several loops on several machines are safe.
- **Email:** SMTP from the project variables `SMTP_HOST`, `SMTP_PORT`, `SMTP_USERNAME`,
  `SMTP_PASSWORD`, `MAIL_FROM_ADDRESS` (`MAIL_FROM_NAME` optional). Without them the app still
  runs and the pages say email is not set up (`mailConfigured()`). Send through the
  `send_email` job, never inside the request.
- **Password reset and email confirmation** use signed links (`app/services/account_links.ts`),
  with no token table: a reset link is bound to the current password and dies once it changes;
  a confirmation link lasts 24 hours. `/auth/forgot-password` answers the same whether the email
  has an account or not.
- **Files** go through `@adonisjs/drive` (`config/drive.ts`). The app uses the `s3` disk when
  Rqeim's managed storage is on (it sets `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`,
  `AWS_ENDPOINT_URL`, `AWS_REGION`, `AWS_BUCKET` and `AWS_URL` in production; a copy gets its own
  bucket only when the agent asks for one); without them the `fs` disk sits on the `uploads`
  volume (`UPLOADS_DIR`) that Rqeim keeps across deploys and archives daily. Read and write with `drive.use()` (`moveFromFs`, `getStream`, `delete`),
  never with paths, so the disk is a config matter. The disk is private (`serveFiles: false`): a file
  reaches the browser only through a route that checks its owner. `/dashboard/files` shows the
  pattern: validate size and extension, store under a random key, keep the visitor's name only
  in the database, scope every query to the user, and stream it as a download
  (`Content-Disposition: attachment`, `no-store`), never inline. Each user may store
  `UPLOAD_QUOTA_MB` (default 100) in all, so one account cannot fill the disk; the page shows
  how much is used.
- **Public images** (an avatar, a product photo, a picture on the site) go through
  `storePublicImage` (`app/services/public_files.ts`): it makes the image small, stores it under
  `public/` in the bucket (the only keys `AWS_URL` serves) or on the `media` disk without storage,
  and returns the **whole link**, which is what the database keeps. A copy starts with
  production's data, so it shows production's images from their own address without copying a
  file, and it can never change them. Never keep a private file (a document, an invoice, an ID)
  this way: those stay on the private disk behind an owner check, as Files does.
- **Images are made small on upload, never per visit.** Every image upload goes through
  `optimizeImage` (`app/services/images.ts`, sharp): upright, at most 2560 px on its longer side,
  WebP at quality 80, without metadata, and only that is stored; the original is not kept. sharp
  works off the JavaScript thread, so requests keep flowing while it runs. Use it for any new
  image upload (an avatar, a product photo), and in pages give each `<img>` `width`, `height`,
  `alt`, and `loading="lazy"` `decoding="async"` except the first one seen.

## Written for two machines

The app is written from its first day as if two copies of it served visitors at once, so that
running more is only a setting later:

- Sessions in the cookie (`SESSION_DRIVER=cookie`, the default) or the database, never in memory.
- Rate limits in the database (`LIMITER_STORE=database`, the default; `rate_limits` table). No
  cache, counter or lock kept in the process: the database holds it.
- Files in object storage or on the `uploads` volume through Drive, never written anywhere else.
  SQLite stays the database until the app moves to PostgreSQL («Moving to PostgreSQL»).
- Jobs in the `jobs` table (above): any machine may run them, once each.
- Live updates (`@adonisjs/transmit`) on one machine need nothing more; across machines, add Redis
  from Rqeim's services and set transmit's Redis transport
  (`@adonisjs/transmit/transports/redis`).

## Search engines and legal pages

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

## Database and deploys

- `node ace make:migration <name>`. Migrations are backward compatible: add, never rename or drop
  in the same release, because the old version may still serve while the new one starts.
  They run at start, before the app takes visitors; a failed one fails the deploy and the running
  version stays. `database/schema.ts` is regenerated by `migration:run` in development.
- `GET /health` answers 200 only when the database answers. Keep it cheap.
- **Sample data:** `node ace db:seed` (`database/seeders/main_seeder.ts`) creates the owner (the
  first email in `ADMIN_EMAILS`), `support@example.com` (role `support`), `user@example.com` and
  `suspended@example.com` (suspended),
  all with the password `password`; `user@example.com` is a teacher with a class of five students,
  the starter reasons and some points. It runs in development only and is safe to run twice. Extend it with every new
  feature so a fresh machine shows something real.
- **Personal data:** a new table with a `user_id` references `users` with `ON DELETE CASCADE`
  (so deleting the account removes it) and is added to `SettingsController.export`, so the
  owner's "Download my data" stays complete.
- Files that must persist go on a named volume in `compose.yaml`; anything else is gone at the
  next deploy.
- **One code base for both databases.** Use Lucid models and the query builder; write a time that
  does not go through a model with `dbTime()` (`app/services/db_time.ts`), never `new Date()` or
  SQL `now()`. Raw SQL only when both SQLite and PostgreSQL run it (`ON CONFLICT … DO UPDATE` does;
  `now()`, `::jsonb`, `ILIKE`, `FOR UPDATE SKIP LOCKED` do not). A JSON column comes back parsed on
  PostgreSQL and as text on SQLite.
- **SQLite or PostgreSQL.** SQLite (the default) is one file: nothing else to run, and Rqeim backs
  it up daily as a consistent copy. Its limits: the app keeps it on a volume, so a deploy stops the
  old version before the new one starts (a few seconds without answers), and every write waits its
  turn. Choose PostgreSQL **at the start** when the owner expects much data, many people writing
  at once, or deploys with no pause at all; moving later works (below) but costs a copy and a test.

## Moving to PostgreSQL

Do it in a copy first, with production's data as it is, and publish only when the app works there
(`finish_task`, with the owner's permission). One commit:

1. Add the `postgres` service from Rqeim's services (`add_environment_service`, key `postgres`): it
   runs on the data machine, backed up daily, readable by the agent's read-only query.
2. In `app`'s environment set `DB_CONNECTION: pg`, `DB_HOST: postgres`, `DB_PORT: '5432'`,
   `DB_USER: app`, `DB_PASSWORD: ${SERVICE_PASSWORD_POSTGRES}`, `DB_DATABASE: app`.
3. Add a service that runs once, before `app`, and copies the SQLite file into PostgreSQL. It does
   nothing once it has succeeded (the marker file), so a restart never copies twice:

   ```yaml
   move-to-postgres:
     image: ghcr.io/dimitri/pgloader:3.6.9
     restart: 'no'
     environment:
       DB_PASSWORD: ${SERVICE_PASSWORD_POSTGRES}
     volumes:
       - data:/data
     entrypoint: ['sh', '-c']
     command:
       - test -f /data/.moved-to-postgres || (pgloader sqlite:///data/app.sqlite "postgresql://app:$$DB_PASSWORD@postgres:5432/app" && touch /data/.moved-to-postgres)
   ```

The deploy stops the old version first (the volume), so nothing writes while the copy runs; the
pause lasts as long as the copy. Check the app in the copy: sign in, read a few rows, compare the
row counts of the main tables with `query_production_database`. The SQLite file is never changed:
if anything is wrong in production, `rollback_project` brings the app back on it. Once production
runs well on PostgreSQL, a second commit removes `move-to-postgres` and `DB_FILE`; the `data` volume
is deleted only with the owner's permission.

## Workers

- **In the browser**, move CPU-heavy work (parsing a large file, image processing, search over a
  big list) off the main thread with a module worker, which Vite bundles as is:
  `new Worker(new URL('./parse.worker.ts', import.meta.url), { type: 'module' })`. Never fetch
  page data in a worker; data comes from Inertia.
- **On the server**, keep requests short (a few seconds) and send long or retrying work through
  the job queue (above). It runs inside `app`. If jobs ever slow requests, set
  `JOBS_IN_PROCESS=false` on `app` and add a worker service:

  ```yaml
  worker:
    build: .
    command: ['node', 'ace', 'jobs:work']
    environment: # the same block as app's environment
  ```

  It has no `ports`, so it never takes visitors. Each service with `build:` is built separately
  on every deploy, so a second one doubles the build: do it only when needed. Repeating work is a
  scheduled service (Jobs, above), never a timer.

## WhatsApp: gowa on the internal network

If the app needs to send WhatsApp messages, use **gowa** as an internal service. It must never be
published: no `ports`, only `expose`, so only this app reaches it at `http://gowa:3000`.

```yaml
gowa:
  image: aldinokemal2104/go-whatsapp-web-multidevice:v9.9.0
  expose:
    - '3000'
  environment:
    APP_PORT: '3000'
    APP_BASIC_AUTH: app:${SERVICE_PASSWORD_GOWA}
  volumes:
    - gowa:/app/storages # the WhatsApp session; losing it means pairing again
# and under `volumes:` at the bottom: gowa:
```

In `app`'s environment add `GOWA_URL: http://gowa:3000` and
`GOWA_BASIC_AUTH: app:${SERVICE_PASSWORD_GOWA}`, then set the project variable `GOWA_DEVICE_ID`.

- Send with `sendWhatsApp(phone, message)` from `app/services/whatsapp.ts`. `phone` is digits
  with the country code (`9665XXXXXXXX`). It throws when gowa refuses; store each attempt (to,
  status, error) before sending if delivery matters, so a failure is a row you can read.
- `GOWA_DEVICE_ID` is the device's `id` from `GET /devices`, **not** a phone number.
  `404 DEVICE_NOT_FOUND` or `400 DEVICE_ID_REQUIRED` mean configuration, never a bad recipient.
- To pair the phone once, add a temporary **private** address in Rqeim pointing at
  `gowa:3000`, scan the QR, then remove the address.
- Test with the owner's own number, never a customer's.

## Tests

Japa, in `tests/unit` (no database) and `tests/functional` (HTTP, Inertia, `/api/v1`, `/mcp`,
the logs, accounts, files and jobs). `bin/test.ts` fixes the answers a machine's `.env` could
change: `admin@example.com` is the one admin, there is no email and no WhatsApp, and the server
listens on `127.0.0.1`.
`node ace test` runs them against their own database (`tmp/test.sqlite`, or `<DB_DATABASE>_test`
on the same PostgreSQL server): it is created and migrated on the first run, and each functional test runs in a transaction that is rolled back, so
the app's data is never touched. Run them in a copy, never in production.

- A new operation gets a functional test through `/api/v1`; the unit suite already checks its
  name, path, field descriptions and its place in the OpenAPI document.
- Every query scoped to the user gets a test that another user's id answers `not_found`.
- Use `.withCsrfToken()` for forms, `.loginAs(user)` for signed-in pages, `.withInertia()` with
  `assertInertiaComponent` for pages, and `.bearerToken()` for the API.

## Checks before you push

`npm run typecheck`, `npm run lint`, `npm run format`, and `node ace test` in a copy. A push to the
default branch deploys production.
