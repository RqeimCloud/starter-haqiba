import env from '#start/env'
import mail from '@adonisjs/mail/services/main'
import type { I18n } from '@adonisjs/i18n'

export const mailConfigured = () => Boolean(env.get('SMTP_HOST') && env.get('MAIL_FROM_ADDRESS'))

/** What the `send_email` job carries: the final text, already in the reader's language. */
export type MailPayload = { to: string; subject: string; text: string; html: string }

export async function sendMail({ to, subject, text, html }: MailPayload) {
  if (!mailConfigured()) throw new Error('Email is not configured (SMTP_HOST, MAIL_FROM_ADDRESS)')
  await mail.send((message) => {
    message.to(to).subject(subject).text(text).html(html)
  })
}

const escape = (value: string) => value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`)

export type Letter = {
  subject: string
  /** Its paragraphs, plain text. */
  body: string[]
  /** One button at most: a second one is a second email. */
  action?: { label: string; url: string }
  /** The small line at the end. */
  footer?: string
}

/**
 * Every email of the app is drawn here, in the reader's language and direction, light or dark as
 * their mail program is, with the same words as plain text. No template engine and no remote
 * images: spam filters and slow phones trip on both. Queue it with
 * `dispatch('send_email', { to, ...letter(i18n, { … }) })`.
 */
export function letter(i18n: I18n, { subject, body, action, footer }: Letter) {
  const dir = i18n.locale === 'ar' ? 'rtl' : 'ltr'
  const text = [...body, ...(action ? [action.url] : []), ...(footer ? [footer] : [])].join('\n\n')
  const html = `<!doctype html>
<html lang="${i18n.locale}" dir="${dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>${escape(subject)}</title>
<style>
@media (prefers-color-scheme: dark) {
  .page { background: #111 !important; color: #eee !important }
  .button { background: #eee !important; color: #111 !important }
  .small { color: #aaa !important }
}
</style>
</head>
<body class="page" style="margin:0;background:#fff;color:#111">
<div dir="${dir}" style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.6;max-width:480px;margin:0 auto;padding:24px">
${body.map((line) => `<p>${escape(line)}</p>`).join('\n')}
${action ? `<p><a class="button" href="${escape(action.url)}" style="display:inline-block;padding:10px 18px;border-radius:10px;background:#111;color:#fff;text-decoration:none">${escape(action.label)}</a></p>` : ''}
${footer ? `<p class="small" style="color:#666;font-size:13px">${escape(footer)}</p>` : ''}
</div>
</body>
</html>`
  return { subject, text, html }
}

/** The account's emails with one signed link: their words are `app.mail.<kind>`. */
export const linkEmail = (i18n: I18n, kind: 'reset' | 'verify', url: string) =>
  letter(i18n, {
    subject: i18n.t(`app.mail.${kind}.subject`),
    body: [i18n.t(`app.mail.${kind}.body`)],
    action: { label: i18n.t(`app.mail.${kind}.action`), url },
    footer: i18n.t('app.mail.footer'),
  })
