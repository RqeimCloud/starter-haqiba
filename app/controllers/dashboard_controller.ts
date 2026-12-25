import type { HttpContext } from '@adonisjs/core/http'
import { perform } from '#operations/operation'
import { listClasses } from '#operations/classes'
import { pointsOverview } from '#operations/points'

/** The leaderboard: how the classroom did over a period, for one class or all of them. */
export default class DashboardController {
  async index({ inertia, auth, request }: HttpContext) {
    const user = auth.getUserOrFail()
    const input = await pointsOverview.input.validate(request.qs())
    return inertia.render('dashboard/index', {
      classId: input.classId ?? null,
      classes: await perform(listClasses, user, {}, 'web'),
      overview: await perform(pointsOverview, user, input, 'web'),
    })
  }
}
