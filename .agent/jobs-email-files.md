# Jobs, email and files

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
  Work that cannot wait needs a worker service (`.agent/database.md`, Workers) on PostgreSQL.
- The queue runs inside the web server (`start/jobs.ts`), so one service is enough. Only when
  jobs get CPU-heavy, set `JOBS_IN_PROCESS=false` and add a second service running
  `node ace jobs:work` (`.agent/database.md`, Workers). Several loops on several machines are safe.
- **Email:** SMTP from the project variables `SMTP_HOST`, `SMTP_PORT`, `SMTP_USERNAME`,
  `SMTP_PASSWORD`, `MAIL_FROM_ADDRESS` (`MAIL_FROM_NAME` optional). Without them the app still
  runs and the pages say email is not set up (`mailConfigured()`). Send through the
  `send_email` job, never inside the request.
- **One letter for every email.** `letter(i18n, { subject, body, action, footer })` in
  `app/services/mail.ts` draws it: the reader's language and direction, light and dark, the same
  words as plain text, one button at most. Never write an email's HTML anywhere else.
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
