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

/**
 * A short email with one link: `app.mail.<kind>` in the reader's language, as plain text and
 * a minimal HTML version (no template engine, no remote images).
 */
export function linkEmail(i18n: I18n, kind: 'reset' | 'verify', url: string) {
  const body = i18n.t(`app.mail.${kind}.body`)
  const action = i18n.t(`app.mail.${kind}.action`)
  const footer = i18n.t('app.mail.footer')
  const dir = i18n.locale === 'ar' ? 'rtl' : 'ltr'
  return {
    subject: i18n.t(`app.mail.${kind}.subject`),
    text: `${body}\n\n${url}\n\n${footer}`,
    html: `<div dir="${dir}" style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.6;max-width:480px">
<p>${escape(body)}</p>
<p><a href="${escape(url)}" style="display:inline-block;padding:10px 18px;border-radius:10px;background:#111;color:#fff;text-decoration:none">${escape(action)}</a></p>
<p style="color:#666;font-size:13px">${escape(footer)}</p>
</div>`,
  }
}
