import env from '#start/env'
import { defineConfig, transports } from '@adonisjs/mail'

/**
 * SMTP from the project's variables. Without SMTP_HOST and MAIL_FROM_ADDRESS the app still
 * boots: `mailConfigured()` is false and the pages say email is not set up.
 */
const username = env.get('SMTP_USERNAME')
const password = env.get('SMTP_PASSWORD')?.release()
const port = env.get('SMTP_PORT') ?? 587

const mailConfig = defineConfig({
  default: 'smtp',
  from: {
    address: env.get('MAIL_FROM_ADDRESS') ?? 'no-reply@localhost',
    name: env.get('MAIL_FROM_NAME') ?? env.get('APP_NAME') ?? 'App',
  },
  mailers: {
    smtp: transports.smtp({
      host: env.get('SMTP_HOST') ?? 'localhost',
      port,
      // 465 speaks TLS from the first byte; 587 upgrades with STARTTLS, which is then required.
      secure: port === 465,
      requireTLS: port !== 465,
      ...(username && password ? { auth: { type: 'login', user: username, pass: password } } : {}),
    }),
  },
})

export default mailConfig

declare module '@adonisjs/mail/types' {
  export interface MailersList extends InferMailers<typeof mailConfig> {}
}
