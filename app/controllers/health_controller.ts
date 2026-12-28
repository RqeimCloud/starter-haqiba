import type { HttpContext } from '@adonisjs/core/http'
import logger from '@adonisjs/core/services/logger'
import db from '@adonisjs/lucid/services/db'

/**
 * The readiness check Rqeim waits for before a new version takes visitors: 200 only when the
 * database answers too, so a version that cannot reach its data never goes live.
 */
export default class HealthController {
  async handle({ response }: HttpContext) {
    try {
      await db.rawQuery('select 1')
      return response.ok({ status: 'ok' })
    } catch (error) {
      logger.error({ err: error }, 'the database does not answer')
      return response.serviceUnavailable({ status: 'database_unreachable' })
    }
  }
}
