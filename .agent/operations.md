# Operations: one action, three doors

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
