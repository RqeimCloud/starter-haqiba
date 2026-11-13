import { createHash } from 'node:crypto'
import db from '@adonisjs/lucid/services/db'
import logger from '@adonisjs/core/services/logger'

/** Where an error came from. Each one is a door the fix loop reads from /admin/errors and MCP. */
export type ErrorSource = 'server' | 'api' | 'mcp' | 'client' | 'job' | 'csp'

/** `error` is something broke; `warning` is a caller (often an agent) that asked wrongly. */
export type ErrorLevel = 'error' | 'warning'

export type ErrorEntry = {
  source: ErrorSource
  level?: ErrorLevel
  message: string
  stack?: string | null
  url?: string | null
  userId?: number | null
}

const cap = (value: string, length: number) =>
  value.length > length ? `${value.slice(0, length - 1)}…` : value

/**
 * What must never sit in a log: tokens, emails and query strings (they carry signatures and
 * search terms). Applied to every message, stack and URL before it is stored.
 */
export function redact(value: string) {
  return value
    .replace(/app_[\w.-]+/g, 'app_<token>')
    .replace(/Bearer\s+\S+/gi, 'Bearer <token>')
    .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '<email>')
    .replace(/(https?:\/\/[^\s?#"']+)\?[^\s#"']*/g, '$1')
}

/** The same mistake with another id, line of input or bundle hash is still the same error. */
const normalize = (value: string) => value.replace(/-[\w]{8,}\.js/g, '.js').replace(/\d+/g, '#')

/**
 * Stores an error once per fingerprint and counts repeats. A repeat of a resolved error opens
 * it again, so a fix that did not hold shows up instead of hiding. Never throws: logging an
 * error must not become the next error.
 */
export async function recordError(entry: ErrorEntry) {
  try {
    const level = entry.level ?? 'error'
    const message = cap(redact(entry.message.trim() || 'Unknown error'), 500)
    const stack = entry.stack ? cap(redact(entry.stack), 4000) : null
    const url = entry.url ? cap(redact(entry.url.split('?')[0]!), 500) : null
    const frame = stack?.split('\n').find((line) => line.trim().startsWith('at ')) ?? ''
    const fingerprint = createHash('sha256')
      .update([entry.source, level, normalize(message), normalize(frame)].join('|'))
      .digest('hex')

    await db.rawQuery(
      `INSERT INTO error_logs
         (fingerprint, source, level, message, stack, url, user_id, count, first_seen_at, last_seen_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1, now(), now())
       ON CONFLICT (fingerprint) DO UPDATE SET
         count = error_logs.count + 1,
         last_seen_at = now(),
         resolved_at = NULL,
         stack = EXCLUDED.stack,
         url = EXCLUDED.url,
         user_id = EXCLUDED.user_id`,
      [fingerprint, entry.source, level, message, stack, url, entry.userId ?? null]
    )
  } catch (error) {
    logger.warn({ err: error }, 'could not record an error')
  }
}
