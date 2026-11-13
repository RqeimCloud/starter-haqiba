import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * `session_version`: each browser session carries the number it signed in with; raising it signs
 * every other device out (password change, "sign out other devices"). `suspended_at`: an admin
 * stopped this account; it cannot sign in or use its tokens until the admin lifts it.
 */
export default class extends BaseSchema {
  protected tableName = 'users'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.integer('session_version').notNullable().defaultTo(1)
      table.timestamp('suspended_at').nullable()
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('session_version')
      table.dropColumn('suspended_at')
    })
  }
}
