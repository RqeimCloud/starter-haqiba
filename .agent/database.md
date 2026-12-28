# Database, deploys, more machines

## Database and deploys

- `node ace make:migration <name>`. Migrations are backward compatible: add, never rename or drop
  in the same release, because the old version may still serve while the new one starts.
  In production the server runs them itself, once per deploy, before it takes visitors
  (`start/migrate.ts`); a failed one fails the deploy and the running version stays. On PostgreSQL,
  machines that start together wait while one of them migrates. `database/schema.ts` is regenerated
  by `migration:run` in development.
- `GET /health` answers 200 only when the database answers. Keep it cheap.
- **Sample data:** `node ace db:seed` (`database/seeders/main_seeder.ts`) creates the owner (the
  first email in `ADMIN_EMAILS`), `support@example.com` (role `support`), `user@example.com` and
  `suspended@example.com` (suspended),
  all with the password `password`, and a few notes. It runs in development only and is safe to run twice. Extend it with every new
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
(with the owner's permission). One commit:

1. Add the `postgres` service from Rqeim's services (key `postgres`): it
   runs on the data machine, backed up daily, readable by the agent's read-only query.
2. In `app`'s environment set `DB_CONNECTION: pg`, `DB_HOST: postgres`, `DB_PORT: '5432'`,
   `DB_USER: app`, `DB_PASSWORD: ${SERVICE_PASSWORD_POSTGRES}`, `DB_DATABASE: app`.
3. In `app`, copy the data before the server starts. It runs in one transaction and does nothing
   once `users` has rows in PostgreSQL, so a restart never copies twice:

   ```yaml
   command: ['sh', '-c', 'node ace db:move-to-postgres && exec node server/bin/server.js']
   ```

The deploy stops the old version first (the volume), so nothing writes while the copy runs; the
pause lasts as long as the copy. Check the app in the copy: sign in, read a few rows, compare the
row counts of the main tables with a read-only query on production. The SQLite file is never
changed: if anything is wrong in production, publishing the previous version again brings the app
back on it. Once production runs well on PostgreSQL, a second commit removes that `command`,
`commands/move_to_postgres.ts` and the `data` volume from `compose.yaml`; the volume itself is
deleted only with the owner's permission.

## Written for two machines

The app is written from its first day as if two copies of it served visitors at once, so that
running more is only a setting later:

- Sessions in the cookie (`SESSION_DRIVER=cookie`, the default) or the database, never in memory.
- Rate limits in the database (`LIMITER_STORE=database`, the default; `rate_limits` table). No
  cache, counter or lock kept in the process: the database holds it.
- Files in object storage or on the `uploads` volume through Drive, never written anywhere else.
  SQLite stays the database until the app moves to PostgreSQL («Moving to PostgreSQL»).
- Jobs in the `jobs` table: any machine may run them, once each.
- Live updates (`@adonisjs/transmit`) on one machine need nothing more; across machines, add Redis
  from Rqeim's services and set transmit's Redis transport
  (`@adonisjs/transmit/transports/redis`).

## Workers

- **In the browser**, move CPU-heavy work (parsing a large file, image processing, search over a
  big list) off the main thread with a module worker, which Vite bundles as is:
  `new Worker(new URL('./parse.worker.ts', import.meta.url), { type: 'module' })`. Never fetch
  page data in a worker; data comes from Inertia.
- **On the server**, keep requests short (a few seconds) and send long or retrying work through
  the job queue (`.agent/jobs-email-files.md`). It runs inside `app`. If jobs ever slow requests, set
  `JOBS_IN_PROCESS=false` on `app` and add a worker service:

  ```yaml
  worker:
    build: .
    command: ['node', 'ace', 'jobs:work']
    environment: # the same block as app's environment
  ```

  It has no `ports`, so it never takes visitors. Each service with `build:` is built separately
  on every deploy, so a second one doubles the build: do it only when needed. Repeating work is a
  scheduled service (`.agent/jobs-email-files.md`), never a timer.
