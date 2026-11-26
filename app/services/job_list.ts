import db from '@adonisjs/lucid/services/db'
import { sendWhatsApp } from '#services/whatsapp'
import { type MailPayload, sendMail } from '#services/mail'
import { dbTime } from '#services/db_time'

type Job<Payload> = {
  run(payload: Payload): Promise<void>
  /** Attempts before the job is kept as failed. Default 5. */
  maxAttempts?: number
  /** Seconds between runs for a job that repeats; it then runs on its own, forever. */
  every?: number
}
const daysAgo = (count: number) => dbTime(new Date(Date.now() - count * 24 * 60 * 60 * 1000))

const job = <Payload>(definition: Job<Payload>) => definition

/**
 * Every job the queue can run. Add one here and `dispatch('<name>', payload)` is typed. A job
 * may run more than once (a retry, a machine stopped mid-way), so make each one safe to repeat.
 */
export const jobList = {
  send_email: job<MailPayload>({ run: sendMail }),

  send_whatsapp: job<{ phone: string; message: string }>({
    async run({ phone, message }) {
      await sendWhatsApp(phone, message)
    },
  }),

  /** Keeps the logs readable and the database small. Once a day. */
  prune_logs: job<Record<string, never>>({
    every: 24 * 60 * 60,
    async run() {
      await db.from('error_logs').where('resolved_at', '<', daysAgo(90)).delete()
      await db.from('activity_logs').where('created_at', '<', daysAgo(180)).delete()
      await db.from('jobs').where('failed_at', '<', daysAgo(30)).delete()
    },
  }),
}

export type JobName = keyof typeof jobList
export type JobPayload<Name extends JobName> = Parameters<(typeof jobList)[Name]['run']>[0]
