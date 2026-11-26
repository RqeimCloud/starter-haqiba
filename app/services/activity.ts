import db from '@adonisjs/lucid/services/db'
import logger from '@adonisjs/core/services/logger'
import { dbTime } from '#services/db_time'

/** The door an action came through: the dashboard, `/api/v1`, or `/mcp` (an agent). */
export type Door = 'web' | 'api' | 'mcp'

/**
 * One line in the admin's activity log: who did what, when, and through which door. Only names
 * and ids, never what the user wrote. Never throws: the action already happened.
 */
export async function recordActivity(entry: {
  userId: number | null
  door: Door
  action: string
  subject?: string | null
}) {
  try {
    await db.table('activity_logs').insert({
      user_id: entry.userId,
      door: entry.door,
      action: entry.action,
      subject: entry.subject?.slice(0, 200) ?? null,
      created_at: dbTime(),
    })
  } catch (error) {
    logger.warn({ err: error, action: entry.action }, 'could not record activity')
  }
}
