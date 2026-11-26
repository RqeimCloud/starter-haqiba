import vine from '@vinejs/vine'
import { DateTime } from 'luxon'
import db from '@adonisjs/lucid/services/db'
import User from '#models/user'
import { roleNames } from '#services/roles'
import { referenceOf } from '#services/error_log'
import { revokeSessions } from '#services/sessions'
import { operation, OperationError } from '#operations/operation'
import { dbTime } from '#services/db_time'

const iso = (value: Date | string | null) => (value ? new Date(value).toISOString() : null)

type ErrorRow = {
  id: string
  fingerprint: string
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
    'Needs errors.manage. The app\'s errors, one row per distinct error, most recent first. level "error" is a failure; "warning" is a caller (often an agent) that sent a wrong input or tool name. Fix the cause, publish, then call resolve_error; an error that happens again reopens by itself.',
  risk: 'read',
  method: 'GET',
  path: '/errors',
  permission: 'errors.manage',
  input: vine.create({
    status: vine
      .enum(['open', 'resolved', 'all'] as const)
      .optional()
      .meta({ description: 'open (default), resolved, or all.' }),
    source: vine
      .enum(['server', 'api', 'mcp', 'client', 'job', 'csp'] as const)
      .optional()
      .meta({ description: 'Only errors from this source.' }),
    reference: vine
      .string()
      .trim()
      .regex(/^[\dA-Fa-f]{4,8}$/)
      .optional()
      .meta({
        description:
          'The code a visitor read off the error page (e.g. A7F3C201), in any status. The start of it is enough.',
      }),
    limit: vine
      .number()
      .withoutDecimals()
      .range([1, 100])
      .optional()
      .meta({ description: 'How many errors, 1 to 100. Default 50.' }),
  }),
  async run(_, { status, source, reference, limit }) {
    const query = db
      .from('error_logs')
      .orderBy('last_seen_at', 'desc')
      .limit(limit ?? 50)
    if (reference) {
      // A visitor's code finds its error whether it was resolved or not.
      query.whereLike('fingerprint', `${reference.toLowerCase()}%`)
    } else {
      if ((status ?? 'open') === 'open') query.whereNull('resolved_at')
      if (status === 'resolved') query.whereNotNull('resolved_at')
    }
    if (source) query.where('source', source)
    const rows: ErrorRow[] = await query
    return rows.map((row) => ({
      id: Number(row.id),
      reference: referenceOf(row.fingerprint),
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
    'Needs errors.manage. Mark an error as fixed once the fix is published. If it happens again it reopens, so resolve only what you fixed.',
  risk: 'write',
  method: 'POST',
  path: '/errors/:id/resolve',
  permission: 'errors.manage',
  input: vine.create({
    id: vine.number().withoutDecimals().positive().meta({ description: 'The error id.' }),
  }),
  async run(_, { id }) {
    const found = await db.from('error_logs').where('id', id).first()
    if (!found) throw new OperationError('not_found', 'No error with that id.')
    await db.from('error_logs').where('id', id).update({ resolved_at: dbTime() })
    return { id }
  },
})

export const listActivity = operation({
  name: 'list_activity',
  description:
    'Needs activity.view. Who did what and when, newest first: sign-ins, tokens, files and every write through the dashboard ("web"), /api/v1 ("api") or MCP ("mcp").',
  risk: 'read',
  method: 'GET',
  path: '/activity',
  permission: 'activity.view',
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

const pageSize = 50

/** The users, newest first, 50 per page, optionally only those whose email or name matches. */
export const listUsers = operation({
  name: 'list_users',
  description:
    'Needs admin.access. The users, newest first, 50 per page, with their role and whether they are suspended. Search by part of an email or name.',
  risk: 'read',
  method: 'GET',
  path: '/users',
  permission: 'admin.access',
  input: vine.create({
    search: vine
      .string()
      .trim()
      .maxLength(100)
      .optional()
      .meta({ description: 'Part of an email or a name; case does not matter.' }),
    page: vine
      .number()
      .withoutDecimals()
      .range([1, 10000])
      .optional()
      .meta({ description: 'Page number, from 1. Default 1.' }),
  }),
  async run(_, { search, page }) {
    const query = User.query().orderBy('id', 'desc')
    if (search) {
      // The search is a value, never part of the SQL; % and _ in it match themselves.
      const like = `%${search.replace(/[\\%_]/g, (char) => `\\${char}`)}%`
      query.where((where) => where.whereILike('email', like).orWhereILike('full_name', like))
    }
    const result = await query.paginate(page ?? 1, pageSize)
    return {
      total: result.total,
      page: result.currentPage,
      lastPage: Math.max(1, result.lastPage),
      users: result.all().map((user) => ({
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.effectiveRole,
        owner: user.isOwner,
        verified: user.emailVerifiedAt !== null,
        suspended: user.suspendedAt !== null,
        createdAt: user.createdAt.toISO(),
      })),
    }
  },
})

export const setUserRole = operation({
  name: 'set_user_role',
  description:
    'Needs users.manage. Give a user another role. Owners (ADMIN_EMAILS) and your own account cannot be changed.',
  risk: 'write',
  method: 'POST',
  path: '/users/:id/role',
  permission: 'users.manage',
  input: vine.create({
    id: vine.number().withoutDecimals().positive().meta({ description: 'The user id.' }),
    role: vine.enum(roleNames).meta({ description: `One of: ${roleNames.join(', ')}.` }),
  }),
  async run(actor, { id, role }) {
    const user = await User.find(id)
    if (!user) throw new OperationError('not_found', 'No user with that id.')
    if (user.isOwner) throw new OperationError('conflict', 'An owner is always an admin.')
    if (user.id === actor.id)
      throw new OperationError('conflict', 'You cannot change your own role.')
    user.role = role
    await user.save()
    return { id, role }
  },
})

/**
 * Stops an account without deleting anything: it is signed out everywhere, cannot sign in, and
 * its access tokens answer 401. Lifting it gives the account back as it was.
 */
export const setUserSuspended = operation({
  name: 'set_user_suspended',
  description:
    'Needs users.manage. Suspend a user (signed out on every device, cannot sign in, their access tokens stop working; their data stays) or lift the suspension. Owners (ADMIN_EMAILS) and your own account cannot be suspended.',
  risk: 'write',
  method: 'POST',
  path: '/users/:id/suspension',
  permission: 'users.manage',
  input: vine.create({
    id: vine.number().withoutDecimals().positive().meta({ description: 'The user id.' }),
    suspended: vine
      .boolean()
      .meta({ description: 'true to suspend the user, false to lift the suspension.' }),
  }),
  async run(actor, { id, suspended }) {
    const user = await User.find(id)
    if (!user) throw new OperationError('not_found', 'No user with that id.')
    if (user.isOwner) throw new OperationError('conflict', 'An owner cannot be suspended.')
    if (user.id === actor.id)
      throw new OperationError('conflict', 'You cannot suspend your own account.')
    if (suspended && !user.suspendedAt) {
      user.suspendedAt = DateTime.now()
      // Every device signs in again after the suspension is lifted (this saves the user too).
      await revokeSessions(user)
    } else if (!suspended && user.suspendedAt) {
      user.suspendedAt = null
      await user.save()
    }
    return { id, suspended }
  },
})
