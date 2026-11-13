import { BaseSchema } from '@adonisjs/lucid/schema'

/** Each user has one role; what a role may do is code (`app/services/roles.ts`), not data. */
export default class extends BaseSchema {
  protected tableName = 'users'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.string('role', 32).notNullable().defaultTo('member')
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('role')
    })
  }
}
