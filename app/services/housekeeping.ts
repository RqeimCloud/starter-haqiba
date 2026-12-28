import db from '@adonisjs/lucid/services/db'
import { dbTime } from '#services/db_time'

const daysAgo = (count: number) => dbTime(new Date(Date.now() - count * 24 * 60 * 60 * 1000))

/**
 * Keeps the logs readable and the database small. Run once each time the server starts (every
 * deploy, and every wake when Rqeim Cloud stops the app while idle), never on a timer inside the
 * app: work that must happen at a set time is a scheduled service in compose.yaml (.agent/jobs-email-files.md).
 * Safe to run any number of times.
 */
export async function pruneLogs() {
  await db.from('error_logs').where('resolved_at', '<', daysAgo(90)).delete()
  await db.from('activity_logs').where('created_at', '<', daysAgo(180)).delete()
  await db.from('jobs').where('failed_at', '<', daysAgo(30)).delete()
}
