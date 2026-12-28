import env from '#start/env'
import logger from '@adonisjs/core/services/logger'

/**
 * WhatsApp through gowa, a service on this app's internal network (never published; see
 * .agent/whatsapp.md). Configured by GOWA_URL, GOWA_BASIC_AUTH (user:pass) and GOWA_DEVICE_ID (the
 * device's id from `GET /devices`, not a phone number).
 */
export function whatsappConfigured() {
  return Boolean(env.get('GOWA_URL') && env.get('GOWA_BASIC_AUTH') && env.get('GOWA_DEVICE_ID'))
}

/**
 * Sends a text message. `phone` is digits with the country code, no plus (9665XXXXXXXX).
 * Resolves only when gowa accepted it; throws with gowa's error otherwise.
 */
export async function sendWhatsApp(phone: string, message: string) {
  const base = env.get('GOWA_URL')
  const auth = env.get('GOWA_BASIC_AUTH')?.release()
  const device = env.get('GOWA_DEVICE_ID')
  if (!base || !auth || !device) throw new Error('WhatsApp is not configured')

  const response = await fetch(new URL('/send/message', base), {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${Buffer.from(auth).toString('base64')}`,
      'X-Device-Id': device,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ phone, message }),
    signal: AbortSignal.timeout(15_000),
  })
  // conventions-ok: not JSON (a proxy's error page); the status is logged and thrown just below.
  const body = (await response.json().catch(() => null)) as {
    code?: string
    message?: string
  } | null
  if (!response.ok) {
    logger.warn({ status: response.status, code: body?.code }, 'gowa refused the message')
    throw new Error(`gowa ${response.status} ${body?.code ?? ''}`.trim())
  }
  return body
}
