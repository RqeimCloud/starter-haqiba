import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'

/**
 * A time to write or compare in a query that does not go through a model. It is written the way
 * the models write their own times on this database (text on SQLite, a timestamp on
 * PostgreSQL), so `created_at < ?` compares like with like on both.
 */
export function dbTime(date: Date = new Date()) {
  return DateTime.fromJSDate(date).toFormat(db.connection().dialect.dateTimeFormat)
}
