import User from '#models/user'
import type { HttpContext } from '@adonisjs/core/http'

export default class AdminController {
  async index({ inertia }: HttpContext) {
    const users = await User.query().orderBy('id', 'desc').paginate(1, 50)
    return inertia.render('admin/index', {
      total: users.total,
      users: users.all().map((user) => ({
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        createdAt: user.createdAt.toISO(),
      })),
    })
  }
}
