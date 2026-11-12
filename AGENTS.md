# Working on this app

An AdonisJS 6 monolith with PostgreSQL, run by Rqeim from `compose.yaml`.

- **Shape:** `app` is built from the `Dockerfile`; `db` is PostgreSQL. The app reaches it as
  `db:5432`. Keep `compose.yaml` at the root: it is what runs.
- **Database changes:** `node ace make:migration <name>`. Write them backward compatible (add,
  never rename or drop in the same release): the old version may still serve while the new one
  starts. Migrations run at start, before the app takes visitors; a failed one fails the deploy
  and the running version stays.
- **Readiness:** `GET /health` answers 200 only when the database answers. Keep it cheap and keep
  it checking the database.
- **Secrets:** never in the repository or in `compose.yaml`. Add them as the project's variables
  and read them through `start/env.ts`.
- **Files that must persist:** declare a named volume in `compose.yaml`; anything else is gone at
  the next deploy.
- **Checks before you push:** `npm run typecheck` and `npm run lint`.
