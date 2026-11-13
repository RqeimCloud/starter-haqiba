import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * One row per distinct error (app/services/error_log.ts): the server, the browser, /api/v1,
 * /mcp, the job queue and CSP reports all land here. A repeat bumps `count`; a repeat of a
 * resolved error opens it again.
 */
export default class extends BaseSchema {
  protected tableName = 'error_logs'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.bigIncrements('id')
      table.string('fingerprint', 64).notNullable().unique()
      table.string('source', 10).notNullable()
      table.string('level', 10).notNullable()
      table.string('message', 500).notNullable()
      table.text('stack').nullable()
      table.string('url', 500).nullable()
      table.integer('user_id').nullable()
      table.integer('count').notNullable().defaultTo(1)
      table.timestamp('first_seen_at').notNullable()
      table.timestamp('last_seen_at').notNullable()
      table.timestamp('resolved_at').nullable()
      table.index(['resolved_at', 'last_seen_at'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
