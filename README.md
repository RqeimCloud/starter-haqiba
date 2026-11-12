# AdonisJS with PostgreSQL

A Rqeim Cloud template: an AdonisJS 7 monolith with Inertia 3 + Vue, shadcn-vue (RTL and LTR),
Tailwind CSS 4, VueUse and motion-v, on PostgreSQL. It ships a bilingual landing page, sign-in at
`/auth`, a dashboard at `/dashboard`, an admin area at `/admin`, and bearer-token access at
`/api/v1` and `/mcp`.

Rqeim builds it from the `Dockerfile` and runs it from `compose.yaml`; `GET /health` is the
readiness check. The rules for changing it are in `AGENTS.md`.

```bash
npm install
cp .env.example .env && node ace generate:key
npm run dev
```
