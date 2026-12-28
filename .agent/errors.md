# Errors, the activity log and the fix loop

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
  else throws and is recorded. A `catch` uses its error (`logger.warn`, `recordError`) or says in a
  comment why nobody needs to know.
- Everything stored passes `redact()` (`app/services/error_log.ts`): no tokens, emails or query
  strings. Never put user content in an error message.
- `activity_logs` (`/admin/activity`, `list_activity`) records who did what and through which
  door: sign-ins, tokens, files and every write operation. Names and ids only.
- Resolved errors older than 90 days, activity older than 180 days and failed jobs older than 30
  days are pruned daily by the `prune_logs` job.
