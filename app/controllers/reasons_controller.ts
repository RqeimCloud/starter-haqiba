import type { HttpContext } from '@adonisjs/core/http'
import { perform } from '#operations/operation'
import {
  createReason,
  deleteReason,
  listReasons,
  reorderReasons,
  updateReason,
} from '#operations/points'
import { webAction } from '#services/web_action'

/** The reasons offered when giving points, in the teacher's order. */
export default class ReasonsController {
  async index({ inertia, auth }: HttpContext) {
    return inertia.render('dashboard/reasons', {
      reasons: await perform(listReasons, auth.getUserOrFail(), {}, 'web'),
    })
  }

  async store(ctx: HttpContext) {
    return webAction(ctx, createReason, 'reasons.saved')
  }

  async update(ctx: HttpContext) {
    return webAction(ctx, updateReason, 'reasons.saved')
  }

  async destroy(ctx: HttpContext) {
    return webAction(ctx, deleteReason, 'reasons.deleted')
  }

  async order(ctx: HttpContext) {
    return webAction(ctx, reorderReasons, 'reasons.ordered')
  }
}
