import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * The queue no longer repeats jobs (periodic work is a scheduled service in compose.yaml), and the
 * logs are pruned when the server starts. The queued `prune_logs` row would fail as an unknown
 * job: remove it.
 */
export default class extends BaseSchema {
  async up() {
    this.defer(async (db) => {
      await db.from('jobs').where('name', 'prune_logs').delete()
    })
  }

  async down() {}
}
