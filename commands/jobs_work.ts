import { BaseCommand } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'

/** The job loop as its own process, for a second compose service (see .agent/database.md). */
export default class JobsWork extends BaseCommand {
  static commandName = 'jobs:work'
  static description = 'Run queued jobs until the process is stopped'
  static options: CommandOptions = { startApp: true, staysAlive: true }

  async run() {
    const { work } = await import('#services/jobs')
    const controller = new AbortController()
    for (const signal of ['SIGTERM', 'SIGINT'] as const) {
      process.once(signal, () => controller.abort())
    }
    await work(controller.signal)
    await this.app.terminate()
  }
}
