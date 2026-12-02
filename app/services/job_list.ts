import { sendWhatsApp } from '#services/whatsapp'
import { type MailPayload, sendMail } from '#services/mail'

type Job<Payload> = {
  run(payload: Payload): Promise<void>
  /** Attempts before the job is kept as failed. Default 5. */
  maxAttempts?: number
}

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
}

export type JobName = keyof typeof jobList
export type JobPayload<Name extends JobName> = Parameters<(typeof jobList)[Name]['run']>[0]
