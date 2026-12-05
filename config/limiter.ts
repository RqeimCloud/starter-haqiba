import env from '#start/env'
import { defineConfig, stores } from '@adonisjs/limiter'

/**
 * Memory is per machine. Rqeim runs one code machine per environment (two for a few seconds
 * while a deploy swaps), so it is enough for sign-in and API throttles. Move to the database
 * store when you need limits that survive a restart.
 */
const limiterConfig = defineConfig({
  default: env.get('LIMITER_STORE', 'memory'),
  stores: {
    memory: stores.memory({}),
  },
})

export default limiterConfig

declare module '@adonisjs/limiter/types' {
  export interface LimitersList extends InferLimiters<typeof limiterConfig> {}
}
