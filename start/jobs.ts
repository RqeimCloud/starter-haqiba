/*
|--------------------------------------------------------------------------
| Job queue and housekeeping
|--------------------------------------------------------------------------
|
| Imported by bin/server.ts once the web server is up. The logs are pruned once per start (it
| starts on every deploy, and on every wake when the app stops while idle). The queue runs
| queued jobs inside the server, so one service is enough. When jobs grow heavy enough to slow
| requests, set JOBS_IN_PROCESS=false and run `node ace jobs:work` as a second service (see
| .agent/jobs-email-files.md). Nothing here runs on a schedule: periodic work is a scheduled service.
|
*/

import env from '#start/env'
import logger from '@adonisjs/core/services/logger'
import { work } from '#services/jobs'
import { pruneLogs } from '#services/housekeeping'
import app from '@adonisjs/core/services/app'

pruneLogs().catch((error) => logger.warn({ err: error }, 'log pruning did not run'))

if (env.get('JOBS_IN_PROCESS') ?? true) {
  const controller = new AbortController()
  const running = work(controller.signal)
  app.terminating(async () => {
    controller.abort()
    await running
  })
}
