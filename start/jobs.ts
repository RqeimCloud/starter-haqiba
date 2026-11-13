/*
|--------------------------------------------------------------------------
| Job queue
|--------------------------------------------------------------------------
|
| Imported by bin/server.ts once the web server is up: it runs queued jobs itself, so one
| service is enough. When jobs grow heavy
| enough to slow requests, set JOBS_IN_PROCESS=false and run `node ace jobs:work` as a
| second service (see AGENTS.md).
|
*/

import env from '#start/env'
import { work } from '#services/jobs'
import app from '@adonisjs/core/services/app'

if (env.get('JOBS_IN_PROCESS') ?? true) {
  const controller = new AbortController()
  const running = work(controller.signal)
  app.terminating(async () => {
    controller.abort()
    await running
  })
}
