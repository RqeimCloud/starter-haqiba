import db from '@adonisjs/lucid/services/db'
import logger from '@adonisjs/core/services/logger'
import { setTimeout as wait } from 'node:timers/promises'
import { recordError } from '#services/error_log'
import { type JobName, type JobPayload, jobList } from '#services/job_list'

/** A job running longer than this is taken to have died with its machine, and is retried. */
const STALE_MINUTES = 15

/**
 * Queues work to run outside the request: it is stored first, so a crash or a deploy loses
 * nothing, and a failure is retried with growing delays (30s, 1m, 2m… up to an hour).
 */
export async function dispatch<Name extends JobName>(
  name: Name,
  payload: JobPayload<Name>,
  options: { delaySeconds?: number } = {}
) {
  await db.table('jobs').insert({
    name,
    payload: JSON.stringify(payload),
    max_attempts: jobList[name].maxAttempts ?? 5,
    run_at: new Date(Date.now() + (options.delaySeconds ?? 0) * 1000),
    created_at: new Date(),
  })
}

type Claimed = {
  id: string
  name: string
  payload: unknown
  attempts: number
  max_attempts: number
}

/** One job, taken so that no other machine or loop takes it too (`SKIP LOCKED`). */
async function claim(): Promise<Claimed | undefined> {
  const result = await db.rawQuery(
    `UPDATE jobs SET locked_at = now(), attempts = attempts + 1
     WHERE id = (
       SELECT id FROM jobs
       WHERE failed_at IS NULL AND run_at <= now()
         AND (locked_at IS NULL OR locked_at < now() - make_interval(mins => ?))
       ORDER BY run_at
       LIMIT 1
       FOR UPDATE SKIP LOCKED
     )
     RETURNING id, name, payload, attempts, max_attempts`,
    [STALE_MINUTES]
  )
  return result.rows[0]
}

/** Repeating jobs exist once each; the first loop to start adds the missing ones. */
async function ensureRepeating() {
  for (const [name, definition] of Object.entries(jobList)) {
    if (!('every' in definition)) continue
    await db.rawQuery(
      `INSERT INTO jobs (name, payload, max_attempts, run_at, created_at)
       SELECT ?, '{}'::jsonb, ?, now(), now()
       WHERE NOT EXISTS (SELECT 1 FROM jobs WHERE name = ? AND failed_at IS NULL)`,
      [name, definition.maxAttempts ?? 5, name]
    )
  }
}

/** Runs one due job. False when there was none. */
export async function runOne() {
  const claimed = await claim()
  if (!claimed) return false
  const definition = jobList[claimed.name as JobName] as
    | { run(payload: unknown): Promise<void>; every?: number }
    | undefined

  try {
    if (!definition) throw new Error(`No job named ${claimed.name} in app/services/job_list.ts`)
    await definition.run(claimed.payload)
    if (definition.every) {
      await db
        .from('jobs')
        .where('id', claimed.id)
        .update({
          run_at: new Date(Date.now() + definition.every * 1000),
          attempts: 0,
          locked_at: null,
          last_error: null,
        })
    } else {
      await db.from('jobs').where('id', claimed.id).delete()
    }
  } catch (error) {
    const failure = error instanceof Error ? error : new Error(String(error))
    const last = !definition || claimed.attempts >= claimed.max_attempts
    logger.warn({ err: failure, job: claimed.name, attempt: claimed.attempts }, 'job failed')
    await db
      .from('jobs')
      .where('id', claimed.id)
      .update({
        locked_at: null,
        last_error: failure.message.slice(0, 2000),
        ...(last
          ? { failed_at: new Date() }
          : { run_at: new Date(Date.now() + Math.min(2 ** claimed.attempts * 15, 3600) * 1000) }),
      })
    // Only the last failure is an error worth fixing; earlier ones may be a passing outage.
    if (last) {
      await recordError({
        source: 'job',
        message: `${claimed.name}: ${failure.message}`,
        stack: failure.stack,
      })
    }
  }
  return true
}

/**
 * Runs due jobs until `signal` aborts: inside the web server by default (start/jobs.ts), or as
 * its own service with `node ace jobs:work`. Several loops on several machines are safe.
 */
export async function work(signal: AbortSignal) {
  let ready = false
  while (!signal.aborted) {
    let busy = false
    try {
      if (!ready) {
        await ensureRepeating()
        ready = true
      }
      busy = await runOne()
    } catch (error) {
      // The database is away, or the tables are not migrated yet: wait and try again.
      logger.warn({ err: error }, 'job loop could not run')
      await wait(5000, undefined, { signal }).catch(() => {})
    }
    if (!busy) await wait(2000, undefined, { signal }).catch(() => {})
  }
}
