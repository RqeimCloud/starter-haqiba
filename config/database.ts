import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import env from '#start/env'
import app from '@adonisjs/core/services/app'
import { defineConfig } from '@adonisjs/lucid'

const migrations = { naturalSort: true, paths: ['database/migrations'] }

/**
 * `node ace migration:run` rewrites database/schema.ts from the real tables in development.
 * Production only runs migrations; the compiled schema is already built.
 */
const schemaGeneration = { enabled: app.inDev, rulesPaths: ['./database/schema_rules.js'] }

// Tests use their own database next to the app's, so they never touch its data.
const sqliteFile = app.inTest
  ? app.tmpPath('test.sqlite')
  : env.get('DB_FILE', app.makePath('storage/data/app.sqlite'))
mkdirSync(dirname(sqliteFile), { recursive: true })

/**
 * SQLite by default: one file on the `data` volume, nothing else to run. PostgreSQL when
 * `DB_CONNECTION=pg` (.agent/database.md, «Moving to PostgreSQL»).
 */
const dbConfig = defineConfig({
  connection: env.get('DB_CONNECTION', 'sqlite'),
  connections: {
    sqlite: {
      client: 'better-sqlite3',
      connection: { filename: sqliteFile },
      useNullAsDefault: true,
      pool: {
        // WAL lets pages read while a job writes; the wait covers a write still going on.
        afterCreate: (
          connection: { pragma(sql: string): unknown },
          done: (error: Error | null) => void
        ) => {
          connection.pragma('journal_mode = WAL')
          connection.pragma('busy_timeout = 5000')
          connection.pragma('foreign_keys = ON')
          done(null)
        },
      },
      migrations,
      schemaGeneration,
      debug: app.inDev,
    },
    pg: {
      client: 'pg',
      connection: {
        host: env.get('DB_HOST'),
        port: env.get('DB_PORT'),
        user: env.get('DB_USER'),
        password: env.get('DB_PASSWORD'),
        database: app.inTest ? `${env.get('DB_DATABASE')}_test` : env.get('DB_DATABASE'),
      },
      migrations,
      schemaGeneration,
      debug: app.inDev,
    },
  },
})

export default dbConfig
