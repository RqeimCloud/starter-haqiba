import db from '@adonisjs/lucid/services/db'
import logger from '@adonisjs/core/services/logger'
import { setTimeout as wait } from 'node:timers/promises'
import type { DatabaseQueryBuilderContract } from '@adonisjs/lucid/types/querybuilder'
import { recordError } from '#services/error_log'
import { dbTime } from '#services/db_time'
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
    run_at: dbTime(new Date(Date.now() + (options.delaySeconds ?? 0) * 1000)),
    created_at: dbTime(),
  })
}

type Claimed = {
  id: string
  name: string
  payload: unknown
  attempts: number
  max_attempts: number
}

/** Due, and not running in another loop (or its loop died with its machine). */
function due(query: DatabaseQueryBuilderContract, now: Date) {
  return query
    .whereNull('failed_at')
    .where('run_at', '<=', dbTime(now))
    .where((free) =>
      free
        .whereNull('locked_at')
        .orWhere('locked_at', '<', dbTime(new Date(now.getTime() - STALE_MINUTES * 60_000)))
    )
}

/**
 * One job, taken so that no other machine or loop takes it too: the update only lands while the
 * job is still free, so a loop that took it first leaves this one with nothing (it tries again).
 * Plain SQL on purpose, so it runs the same on SQLite and PostgreSQL.
 */
async function claim(): Promise<Claimed | undefined> {
  const now = new Date()
  const job = (await due(db.from('jobs'), now).orderBy('run_at').first()) as Claimed | null
  if (!job) return undefined
  const taken = await due(db.from('jobs').where('id', job.id), now).update({
    locked_at: dbTime(now),
    attempts: job.attempts + 1,
  })
  if (Number(taken) === 0) return undefined
  // PostgreSQL hands JSON back parsed, SQLite as text.
  const payload = typeof job.payload === 'string' ? JSON.parse(job.payload) : job.payload
  return { ...job, payload, attempts: job.attempts + 1 }
}

/** Runs one due job. False when there was none. */
export async function runOne() {
  const claimed = await claim()
  if (!claimed) return false
  const definition = jobList[claimed.name as JobName] as
    | { run(payload: unknown): Promise<void> }
    | undefined

  try {
    if (!definition) throw new Error(`No job named ${claimed.name} in app/services/job_list.ts`)
    await definition.run(claimed.payload)
    await db.from('jobs').where('id', claimed.id).delete()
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
          ? { failed_at: dbTime() }
          : {
              run_at: dbTime(
                new Date(Date.now() + Math.min(2 ** claimed.attempts * 15, 3600) * 1000)
              ),
            }),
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

const pause = (ms: number, signal: AbortSignal) =>
  wait(ms, undefined, { signal }).catch(() => {
    // Aborted: the loop sees it and ends.
  })

/**
 * Runs due jobs until `signal` aborts: inside the web server by default (start/jobs.ts), or as
 * its own service with `node ace jobs:work`. Several loops on several machines are safe. It runs
 * what was queued, never a schedule: periodic work is a scheduled service in compose.yaml.
 */
export async function work(signal: AbortSignal) {
  while (!signal.aborted) {
    let busy = false
    try {
      busy = await runOne()
    } catch (error) {
      // The database is away, or the tables are not migrated yet: wait and try again.
      logger.warn({ err: error }, 'job loop could not run')
      await pause(5000, signal)
    }
    if (!busy) await pause(2000, signal)
  }
}
