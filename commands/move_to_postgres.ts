import { BaseCommand } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'

/** Copies the SQLite file into PostgreSQL, once (.agent/database.md, «Moving to PostgreSQL»). */
export default class MoveToPostgres extends BaseCommand {
  static commandName = 'db:move-to-postgres'
  static description = 'Copy the SQLite file into an empty PostgreSQL database'
  static options: CommandOptions = { startApp: true }

  async run() {
    const { default: db } = await import('@adonisjs/lucid/services/db')
    const { migrate } = await import('#start/migrate')
    await migrate()

    const source = db.connection('sqlite')
    const tables: { name: string }[] = await source.rawQuery(
      `select name from sqlite_master where type = 'table'
       and name not like 'sqlite_%' and name not like 'adonis_schema%'`
    )
    // One transaction: everything arrives, or nothing does and the next start tries again.
    await db.connection('pg').transaction(async (target) => {
      if (await target.from('users').first()) return this.logger.info('already moved')
      // SQLite already checked the foreign keys; here the tables arrive in any order.
      await target.rawQuery('set local session_replication_role = replica')
      for (const { name } of tables) {
        const { rows: columns } = await target.rawQuery(
          `select column_name as name, data_type as type, column_default as start
           from information_schema.columns
           where table_schema = current_schema() and table_name = ?`,
          [name]
        )
        // The framework writes some times into SQLite as milliseconds, others as text.
        const times = columns
          .filter((column: { type: string }) => column.type.startsWith('timestamp'))
          .map((column: { name: string }) => column.name)
        let count = 0
        for (let last = 0; ;) {
          const page = await source
            .from(name)
            .select('rowid as moved_rowid', '*')
            .where('rowid', '>', last)
            .orderBy('rowid')
            .limit(500)
          if (page.length === 0) break
          last = page.at(-1).moved_rowid
          count += page.length
          const rows = page.map((row) => {
            delete row.moved_rowid
            for (const time of times) {
              if (typeof row[time] === 'number') row[time] = new Date(row[time])
            }
            return row
          })
          await target.table(name).multiInsert(rows)
        }
        // The next new row continues after the last id that was copied.
        if (
          columns.some((column: { start: string | null }) => column.start?.startsWith('nextval'))
        ) {
          await target.rawQuery(
            `select setval(pg_get_serial_sequence(?, 'id'), coalesce(max(id), 0) + 1, false) from ??`,
            [name, name]
          )
        }
        this.logger.info(`${name}: ${count} rows`)
      }
    })
  }
}
