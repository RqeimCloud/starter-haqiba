# Teacher's Kit — student points and rewards

Reward students with points in class: a QR card for every student, scanned with the phone's camera or a USB barcode reader, the teacher's own reasons one tap away, and a leaderboard for every class. Arabic and English, on a phone or a computer.

An open Rqeim Cloud starter, built on the web-app template (AdonisJS 7, Inertia 3 + Vue, SQLite).
Anyone may start a project from it; it is MIT licensed.

- **Leaderboard** (`/dashboard`): points given and students rewarded over a period, against the
  period before, points per day, the top ten and the latest awards, for one class or all.
- **Give points** (`/dashboard/scan`): open a student by their card (camera, barcode reader or
  typed code) or from their class, then tap a reason or give any number; undo the latest.
- **Students** (`/dashboard/students`): classes, students added one by one or pasted as a list
  from a spreadsheet, editing, history, deletion, and a printable sheet of QR cards.
- **Reasons** (`/dashboard/reasons`): the buttons offered when giving points, with their points,
  icon, colour and order. A new account starts with nine.
- Everything the pages do is also an operation at `/api/v1` and an MCP tool at `/mcp`
  (`points_overview`, `find_student`, `award_points`…), so an agent can run the classroom too.

The rest is the template's: sign-in and accounts, roles and admin, files, access tokens, the job
queue, error and activity logs, and the installable web app. The rules for changing it are in
`AGENTS.md`, with the details of each part in `.agent/`; `npm run check` runs every check before
publishing.

```bash
npm install
cp .env.example .env && node ace generate:key
node ace migration:run && node ace db:seed   # user@example.com / password has a sample class
npm run dev
```
