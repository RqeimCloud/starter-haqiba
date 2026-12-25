import env from '#start/env'
import { defineConfig, stores } from '@adonisjs/limiter'

/**
 * The database store: limits hold across every machine of the app and survive a restart, so the
 * app is ready to run on two machines. Memory is for the tests alone (`bin/test.ts`).
 */
const limiterConfig = defineConfig({
  default: env.get('LIMITER_STORE', 'database'),
  stores: {
    database: stores.database({ tableName: 'rate_limits' }),
    memory: stores.memory({}),
  },
})

export default limiterConfig

declare module '@adonisjs/limiter/types' {
  export interface LimitersList extends InferLimiters<typeof limiterConfig> {}
}
