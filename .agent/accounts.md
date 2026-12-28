# Accounts, security, roles and permissions

## A new app installs itself

A database with no user is an app nobody owns yet, so every page goes to `/setup` (the setup
middleware) and the only screen is the installation form: the owner's name, email and password.
That first account is created with the `admin` role, signed in, and sent to `/dashboard`; from
then on `/setup` redirects to sign-in and the app behaves normally. Nothing is seeded into a new
app except what its own seeder adds, so the installation screen never shows demo accounts.
`ADMIN_EMAILS` still marks untouchable owners when a deployment sets it.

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
- Authorization lives in the server: scope every query to `auth.user` (see `notes.ts`).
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
