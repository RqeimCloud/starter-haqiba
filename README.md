# Web app

**First visit installs it:** a database with no account shows `/setup` and nothing else; the first account it creates is the owner (role `admin`) and is signed in at the dashboard. Every template made from this one inherits that screen.
For an app where people sign up and keep their data: AdonisJS with SQLite (PostgreSQL when it grows), ready to deploy, with a bilingual landing page, sign-in and accounts, a dashboard with role-based admin, a job queue, and an API and MCP.

A Rqeim Cloud template: an AdonisJS 7 monolith with Inertia 3 + Vue, shadcn-vue (RTL and LTR),
Tailwind CSS 4, VueUse and motion-v, on SQLite (PostgreSQL when it grows). It ships a bilingual landing page with
privacy and terms pages, sign-in with "remember me", password reset and email confirmation at
`/auth`, a dashboard with files and account settings (email, password, signing out other devices,
data export, deletion) at `/dashboard`, an admin area at `/admin` with roles and permissions,
users and their suspension, and the error and
activity logs, a job queue in the database, files through Drive, an installable web app (no service
worker, so nothing is cached), a strict Content-Security-Policy, and bearer-token access at
`/api/v1` and `/mcp`.

Rqeim builds it from the `Dockerfile` and runs it from `compose.yaml`; `GET /health` is the
readiness check. The rules for changing it are in `AGENTS.md`, with the details of each part
in `.agent/`, and `npm run check` runs every check before publishing; local agents also get the Context7 docs server
from `.mcp.json` (and `opencode.json`).

```bash
npm install
cp .env.example .env && node ace generate:key
node ace migration:run && node ace db:seed   # admin@example.com / password
npm run dev
```
