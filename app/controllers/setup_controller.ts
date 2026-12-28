import { addStarterReasons } from '#operations/points'
import type { HttpContext } from '@adonisjs/core/http'
import vine from '@vinejs/vine'
import { DateTime } from 'luxon'
import User from '#models/user'
import { signIn } from '#services/sessions'

/**
 * A new app has no account, so the first visitor installs it: one screen makes the owner's
 * account, and the app is real from then on (.agent/accounts.md, "A new app installs itself"). Anyone
 * else who opens the address before that sees the same screen, never a half-working app.
 */
const schema = vine.compile(
  vine.object({
    fullName: vine.string().trim().minLength(2).maxLength(80),
    email: vine.string().trim().email().maxLength(254),
    password: vine.string().minLength(8).maxLength(120).confirmed({ as: 'passwordConfirmation' }),
  })
)

const installed = async () => (await User.query().first()) !== null

export default class SetupController {
  async show({ inertia, response }: HttpContext) {
    if (await installed()) return response.redirect().toRoute('session.create')
    return inertia.render('setup', {})
  }

  async store(ctx: HttpContext) {
    const { request, response, session, i18n } = ctx
    if (await installed()) return response.redirect().toRoute('session.create')
    const input = await request.validateUsing(schema)
    const user = await User.create({
      fullName: input.fullName,
      email: input.email.toLowerCase(),
      password: input.password,
      // The first account owns the app; ADMIN_EMAILS can still make it an untouchable owner.
      role: 'admin',
      emailVerifiedAt: DateTime.now(),
    })
    await addStarterReasons(user, (key) => i18n.t(key))
    await signIn(ctx, user)
    session.flash('success', i18n.t('app.setup.done'))
    return response.redirect().toRoute('dashboard')
  }
}
