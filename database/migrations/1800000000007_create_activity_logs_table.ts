import { BaseSchema } from '@adonisjs/lucid/schema'

/** Who did what, when, and through which door: the dashboard, /api/v1 or /mcp. */
export default class extends BaseSchema {
  protected tableName = 'activity_logs'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.bigIncrements('id')
      table
        .integer('user_id')
        .nullable()
        .unsigned()
        .references('id')
        .inTable('users')
        .onDelete('SET NULL')
      table.string('door', 8).notNullable()
      table.string('action', 60).notNullable()
      table.string('subject', 200).nullable()
      table.timestamp('created_at').notNullable()
      table.index(['created_at'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
