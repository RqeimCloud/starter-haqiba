/*
|--------------------------------------------------------------------------
| Migrations at start, in production
|--------------------------------------------------------------------------
|
| Called by bin/server.ts before the server takes visitors. It runs inside the server's own
| process: a separate `node ace migration:run` loads the whole app a second time, which is most of
| a start. A failed migration throws, so the server never starts and the deploy fails.
|
*/

import db from '@adonisjs/lucid/services/db'
import app from '@adonisjs/core/services/app'
import logger from '@adonisjs/core/services/logger'
import { errors } from '@adonisjs/lucid'
import { MigrationRunner } from '@adonisjs/lucid/migration'
import { setTimeout as wait } from 'node:timers/promises'

export async function migrate() {
  for (;;) {
    const runner = new MigrationRunner(db, app, { direction: 'up' })
    runner.on('migration:completed', ({ file }) => logger.info(`migrated ${file.name}`))
    await runner.run()
    if (!runner.error) return
    // Two machines starting at once on PostgreSQL: one migrates, the other waits, then finds
    // nothing left to run. The health check's start period bounds the wait.
    if (!(runner.error instanceof errors.E_UNABLE_ACQUIRE_LOCK)) throw runner.error
    await wait(1000)
  }
}
