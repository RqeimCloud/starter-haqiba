import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * The job queue (app/services/jobs.ts). A row is work still to do: it is deleted once done, and
 * kept with `failed_at` once it ran out of attempts, so a failure stays readable.
 */
export default class extends BaseSchema {
  protected tableName = 'jobs'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.bigIncrements('id')
      table.string('name', 60).notNullable()
      table.jsonb('payload').notNullable()
      table.integer('attempts').notNullable().defaultTo(0)
      table.integer('max_attempts').notNullable().defaultTo(5)
      table.timestamp('run_at').notNullable()
      table.timestamp('locked_at').nullable()
      table.timestamp('failed_at').nullable()
      table.text('last_error').nullable()
      table.timestamp('created_at').notNullable()
      table.index(['failed_at', 'run_at'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
