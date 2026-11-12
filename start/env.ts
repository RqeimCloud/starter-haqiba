/*
|--------------------------------------------------------------------------
| Environment variables
|--------------------------------------------------------------------------
|
| Every variable the app reads is declared here and validated at boot. On Rqeim the values come
| from compose.yaml and the project's variables; `.env` is for local development only.
|
*/

import { Env } from '@adonisjs/core/env'

export default await Env.create(new URL('../', import.meta.url), {
  // Node
  NODE_ENV: Env.schema.enum(['development', 'production', 'test'] as const),
  PORT: Env.schema.number(),
  HOST: Env.schema.string({ format: 'host' }),
  LOG_LEVEL: Env.schema.string(),

  // App
  APP_KEY: Env.schema.secret(),
  APP_URL: Env.schema.string({ format: 'url', tld: false }),
  APP_NAME: Env.schema.string.optional(),
  /** Comma-separated emails that may open /admin. Empty: nobody. */
  ADMIN_EMAILS: Env.schema.string.optional(),

  // Session
  SESSION_DRIVER: Env.schema.enum(['cookie', 'memory'] as const),

  // Database
  DB_HOST: Env.schema.string({ format: 'host' }),
  DB_PORT: Env.schema.number(),
  DB_USER: Env.schema.string(),
  DB_PASSWORD: Env.schema.string.optional(),
  DB_DATABASE: Env.schema.string(),

  // Rate limiting
  LIMITER_STORE: Env.schema.enum(['memory'] as const),

  // WhatsApp through gowa on the internal network (optional; see AGENTS.md)
  GOWA_URL: Env.schema.string.optional({ format: 'url', tld: false }),
  GOWA_BASIC_AUTH: Env.schema.secret.optional(),
  GOWA_DEVICE_ID: Env.schema.string.optional(),
})
