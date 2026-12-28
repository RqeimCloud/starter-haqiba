/*
|--------------------------------------------------------------------------
| Environment variables
|--------------------------------------------------------------------------
|
| Every variable the app reads is declared here and validated at boot. A setting has its default
| in the code; on Rqeim, compose.yaml gives only what wires the app to the platform, and the
| project's variables the rest. `.env` is for local development only.
|
*/

import { Env } from '@adonisjs/core/env'

export default await Env.create(new URL('../', import.meta.url), {
  // Node
  NODE_ENV: Env.schema.enum(['development', 'production', 'test'] as const),
  // The server listens on 0.0.0.0:3333 unless these say otherwise (AdonisJS's own defaults).
  PORT: Env.schema.number.optional(),
  HOST: Env.schema.string.optional({ format: 'host' }),
  LOG_LEVEL: Env.schema.string.optional(),

  // App
  APP_KEY: Env.schema.secret(),
  APP_URL: Env.schema.string({ format: 'url', tld: false }),
  APP_NAME: Env.schema.string.optional(),
  /** Comma-separated emails that may open /admin. Empty: nobody. */
  ADMIN_EMAILS: Env.schema.string.optional(),

  // Session
  SESSION_DRIVER: Env.schema.enum.optional(['cookie', 'memory'] as const),

  // Database: SQLite in one file unless DB_CONNECTION is pg (then the DB_HOST… values below)
  DB_CONNECTION: Env.schema.enum.optional(['sqlite', 'pg'] as const),
  DB_FILE: Env.schema.string.optional(),
  DB_HOST: Env.schema.string.optional({ format: 'host' }),
  DB_PORT: Env.schema.number.optional(),
  DB_USER: Env.schema.string.optional(),
  DB_PASSWORD: Env.schema.string.optional(),
  DB_DATABASE: Env.schema.string.optional(),

  // Rate limiting
  LIMITER_STORE: Env.schema.enum.optional(['database', 'memory'] as const),

  // Jobs run inside the web server unless this is false (then: `node ace jobs:work`)
  JOBS_IN_PROCESS: Env.schema.boolean.optional(),

  // Email over SMTP (optional: without it, password reset and email confirmation say so)
  SMTP_HOST: Env.schema.string.optional({ format: 'host' }),
  SMTP_PORT: Env.schema.number.optional(),
  SMTP_USERNAME: Env.schema.string.optional(),
  SMTP_PASSWORD: Env.schema.secret.optional(),
  MAIL_FROM_ADDRESS: Env.schema.string.optional({ format: 'email' }),
  MAIL_FROM_NAME: Env.schema.string.optional(),

  // Uploaded files: a directory on the `uploads` volume
  UPLOADS_DIR: Env.schema.string.optional(),
  /** How much each user may store in Files, in MB. Default 100. */
  UPLOAD_QUOTA_MB: Env.schema.number.optional(),

  // Object storage: Rqeim sets these when the project's storage is on (production, or a copy
  // that asked for its own). AWS_URL is the bucket's public address: it serves `public/` keys only.
  AWS_ACCESS_KEY_ID: Env.schema.string.optional(),
  AWS_SECRET_ACCESS_KEY: Env.schema.string.optional(),
  AWS_ENDPOINT_URL: Env.schema.string.optional(),
  AWS_REGION: Env.schema.string.optional(),
  AWS_BUCKET: Env.schema.string.optional(),
  AWS_URL: Env.schema.string.optional({ format: 'url', tld: false }),

  // WhatsApp through gowa on the internal network (optional; see .agent/whatsapp.md)
  GOWA_URL: Env.schema.string.optional({ format: 'url', tld: false }),
  GOWA_BASIC_AUTH: Env.schema.secret.optional(),
  GOWA_DEVICE_ID: Env.schema.string.optional(),
})
