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
import { MigrationRunner } from '@adonisjs/lucid/migration'

async function run() {
  // Its own lock fails a second machine instead of making it wait, so migrate() takes one.
  const runner = new MigrationRunner(db, app, { direction: 'up', disableLocks: true })
  runner.on('migration:completed', ({ file }) => logger.info(`migrated ${file.name}`))
  await runner.run()
  if (runner.error) throw runner.error
}

export async function migrate() {
  // SQLite is one file on one machine: there is nobody to wait for.
  if (db.connection().dialect.name !== 'postgres') return run()
  // Machines that start together: one migrates while the others wait here, then find nothing left
  // to run. PostgreSQL drops the lock by itself if that machine dies. 1 is the lock `node ace
  // migration:run` takes too.
  await db.transaction(async (trx) => {
    await trx.rawQuery('select pg_advisory_xact_lock(1)')
    await run()
  })
}
