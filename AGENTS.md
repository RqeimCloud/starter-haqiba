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

This file is what every change needs. The details of each part are in `.agent/`: read the one file
your change touches, before you touch it.

| Before you touch                                                  | Read                         |
| ----------------------------------------------------------------- | ---------------------------- |
| a page, a component, a link, a text, a colour or a direction      | `.agent/pages.md`            |
| something a user or an agent can do, `/api/v1`, `/mcp`            | `.agent/operations.md`       |
| sign-in, sessions, roles, permissions, headers, secrets, `/setup` | `.agent/accounts.md`         |
| an error, `/admin/errors`, the activity log                       | `.agent/errors.md`           |
| a job, periodic work, an email, an upload, an image               | `.agent/jobs-email-files.md` |
| a table, a migration, `compose.yaml`, PostgreSQL, a worker        | `.agent/database.md`         |
| WhatsApp                                                          | `.agent/whatsapp.md`         |
| search engines, link previews, the installed app, legal pages     | `.agent/launch.md`           |

A whole new feature, step by step: `.rqeim/recipe.md`.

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
Server libraries are `dependencies`. Production runs `build/server/`, where `scripts/bundle.mjs`
gathers the framework into a few files so the app starts in seconds; a library you add stays in
`node_modules`. An error of a missing module that only the published app shows is fixed there.

## The rules that hold everywhere

1. **One action, three doors.** What a user or an agent can do is one `operation()` in
   `app/operations/`, listed in its `index.ts`, run through `perform()`. It then exists in the
   dashboard, `/api/v1` and `/mcp` at once.
2. **The server decides.** Validate every input with VineJS, scope every query to the signed-in
   user, check a permission and never a role's name. What is not theirs answers 404.
3. **A page gets its data from its controller** as Inertia props, never with `fetch`.
4. **Routes by name** (`route="…"`, `urlFor('…')`, `toRoute('…')`), never a written address.
5. **Both languages in the same change** (`resources/lang/ar/app.json` and `en/app.json`), and
   logical sides only (`ms-`, `pe-`, `start-`).
6. **Controls from the kit, and a `ConfirmDialog`** before anything that cannot be undone.
7. **No error disappears.** An expected refusal is `OperationError`; anything else is thrown,
   logged, or explained in a comment.
8. **Nothing lives in the process:** no timer, cache, counter or file beside the app. Slow work is
   a job, repeated work a scheduled service, and a file goes through Drive.
9. **Every sign-in goes through `signIn()`**, and secrets are project variables in Rqeim, never in
   the repository, a log or a page.
10. **Migrations only add.** The old version still serves while the new one starts.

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

## Before you publish

```bash
npm run check
```

One command, about half a minute: the rules above that a machine can check
(`scripts/conventions.mjs`), the generated files, types, lint, format and tests. It goes on after a
failure, so one run shows everything. Fix what it names; a real exception to a rule carries
`conventions-ok: <why>` in a comment on its line. When the same mistake comes back a second time,
add a rule for it there. A push to the default branch deploys production, so run it first, in a
copy.
