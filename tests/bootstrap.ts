import { assert } from '@japa/assert'
import app from '@adonisjs/core/services/app'
import type { Config } from '@japa/runner/types'
import { apiClient } from '@japa/api-client'
import { pluginAdonisJS } from '@japa/plugin-adonisjs'
import { dbAssertions } from '@adonisjs/lucid/plugins/db'
import { authApiClient } from '@adonisjs/auth/plugins/api_client'
import { shieldApiClient } from '@adonisjs/shield/plugins/api_client'
import { sessionApiClient } from '@adonisjs/session/plugins/api_client'
import { inertiaApiClient } from '@adonisjs/inertia/plugins/api_client'
import db from '@adonisjs/lucid/services/db'
import limiter from '@adonisjs/limiter/services/main'
import testUtils from '@adonisjs/core/services/test_utils'
import type { PostgreConfig } from '@adonisjs/lucid/types/database'

/**
 * Imported by `bin/test.ts`. Tests run against their own database (config/database.ts): a file
 * under tmp/ on SQLite, or `<DB_DATABASE>_test` on the same PostgreSQL server, created here on
 * first run. The app's own data is never touched.
 */
export const plugins: Config['plugins'] = [
  assert(),
  apiClient(),
  pluginAdonisJS(app),
  dbAssertions(app),
  sessionApiClient(app),
  shieldApiClient(),
  authApiClient(app),
  inertiaApiClient(app),
]

async function createTestDatabase() {
  // SQLite creates its file on first use.
  if (db.connection().dialect.name !== 'postgres') return
  const config = app.config.get<PostgreConfig>('database.connections.pg')
  const name = (config.connection as { database: string }).database
  // A short-lived connection to the server's own `postgres` database, to create the test one.
  db.manager.add('setup', {
    ...config,
    connection: { ...(config.connection as object), database: 'postgres' },
  })
  try {
    const found = await db
      .connection('setup')
      .rawQuery('SELECT 1 FROM pg_database WHERE datname = ?', [name])
    if (found.rowCount === 0) {
      await db.connection('setup').rawQuery(`CREATE DATABASE "${name.replaceAll('"', '""')}"`)
    }
  } finally {
    await db.manager.close('setup')
  }
}

export const runnerHooks: Required<Pick<Config, 'setup' | 'teardown'>> = {
  setup: [createTestDatabase, () => testUtils.db().migrate()],
  teardown: [],
}

export const configureSuite: Config['configureSuite'] = (suite) => {
  if (suite.name === 'functional') {
    // Every test starts with no sign-in attempts counted, whatever ran before it.
    suite.onGroup((group) => group.each.setup(() => limiter.clear()))
    return suite.setup(() => testUtils.httpServer().start())
  }
}
