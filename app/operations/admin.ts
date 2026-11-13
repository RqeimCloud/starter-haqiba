import vine from '@vinejs/vine'
import db from '@adonisjs/lucid/services/db'
import { operation, OperationError } from '#operations/operation'

const iso = (value: Date | string | null) => (value ? new Date(value).toISOString() : null)

type ErrorRow = {
  id: string
  source: string
  level: string
  message: string
  stack: string | null
  url: string | null
  count: number
  first_seen_at: Date
  last_seen_at: Date
  resolved_at: Date | null
}

/**
 * The fix loop: errors from the server, the browser, /api/v1, /mcp, jobs and CSP land in one
 * log. An admin's agent reads them here, fixes the cause in a copy, publishes, then resolves
 * them. One that happens again opens again by itself.
 */
export const listErrors = operation({
  name: 'list_errors',
  description:
    'Admin only. The app\'s errors, one row per distinct error, most recent first. level "error" is a failure; "warning" is a caller (often an agent) that sent a wrong input or tool name. Fix the cause, publish, then call resolve_error; an error that happens again reopens by itself.',
  risk: 'read',
  method: 'GET',
  path: '/errors',
  admin: true,
  input: vine.create({
    status: vine
      .enum(['open', 'resolved', 'all'] as const)
      .optional()
      .meta({ description: 'open (default), resolved, or all.' }),
    source: vine
      .enum(['server', 'api', 'mcp', 'client', 'job', 'csp'] as const)
      .optional()
      .meta({ description: 'Only errors from this source.' }),
    limit: vine
      .number()
      .withoutDecimals()
      .range([1, 100])
      .optional()
      .meta({ description: 'How many errors, 1 to 100. Default 50.' }),
  }),
  async run(_, { status, source, limit }) {
    const query = db
      .from('error_logs')
      .orderBy('last_seen_at', 'desc')
      .limit(limit ?? 50)
    if ((status ?? 'open') === 'open') query.whereNull('resolved_at')
    if (status === 'resolved') query.whereNotNull('resolved_at')
    if (source) query.where('source', source)
    const rows: ErrorRow[] = await query
    return rows.map((row) => ({
      id: Number(row.id),
      source: row.source,
      level: row.level,
      message: row.message,
      stack: row.stack,
      url: row.url,
      count: row.count,
      firstSeenAt: iso(row.first_seen_at),
      lastSeenAt: iso(row.last_seen_at),
      resolvedAt: iso(row.resolved_at),
    }))
  },
})

export const resolveError = operation({
  name: 'resolve_error',
  description:
    'Admin only. Mark an error as fixed once the fix is published. If it happens again it reopens, so resolve only what you fixed.',
  risk: 'write',
  method: 'POST',
  path: '/errors/:id/resolve',
  admin: true,
  input: vine.create({
    id: vine.number().withoutDecimals().positive().meta({ description: 'The error id.' }),
  }),
  async run(_, { id }) {
    const found = await db.from('error_logs').where('id', id).first()
    if (!found) throw new OperationError('not_found', 'No error with that id.')
    await db.from('error_logs').where('id', id).update({ resolved_at: new Date() })
    return { id }
  },
})

export const listActivity = operation({
  name: 'list_activity',
  description:
    'Admin only. Who did what and when, newest first: sign-ins, tokens, files and every write through the dashboard ("web"), /api/v1 ("api") or MCP ("mcp").',
  risk: 'read',
  method: 'GET',
  path: '/activity',
  admin: true,
  input: vine.create({
    door: vine
      .enum(['web', 'api', 'mcp'] as const)
      .optional()
      .meta({ description: 'Only actions through this door.' }),
    limit: vine
      .number()
      .withoutDecimals()
      .range([1, 200])
      .optional()
      .meta({ description: 'How many entries, 1 to 200. Default 100.' }),
  }),
  async run(_, { door, limit }) {
    const query = db
      .from('activity_logs')
      .leftJoin('users', 'users.id', 'activity_logs.user_id')
      .select(
        'activity_logs.id',
        'activity_logs.door',
        'activity_logs.action',
        'activity_logs.subject',
        'activity_logs.created_at',
        'users.email'
      )
      .orderBy('activity_logs.id', 'desc')
      .limit(limit ?? 100)
    if (door) query.where('activity_logs.door', door)
    const rows: {
      id: string
      door: string
      action: string
      subject: string | null
      created_at: Date
      email: string | null
    }[] = await query
    return rows.map((row) => ({
      id: Number(row.id),
      door: row.door,
      action: row.action,
      subject: row.subject,
      email: row.email,
      at: iso(row.created_at),
    }))
  },
})
