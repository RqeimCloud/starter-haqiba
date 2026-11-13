import User from '#models/user'
import env from '#start/env'
import { tokenValidator } from '#validators/user'
import type { HttpContext } from '@adonisjs/core/http'
import { recordActivity } from '#services/activity'

/** Tokens are made here, in a signed-in page, and never through the API they unlock. */
export default class TokensController {
  async index({ inertia, auth }: HttpContext) {
    const tokens = await User.accessTokens.all(auth.getUserOrFail())
    return inertia.render('dashboard/tokens', {
      tokens: tokens.map((token) => ({
        id: String(token.identifier),
        name: token.name,
        createdAt: token.createdAt.toISOString(),
        lastUsedAt: token.lastUsedAt?.toISOString() ?? null,
      })),
      mcpUrl: new URL('/mcp', env.get('APP_URL')).href,
      apiUrl: new URL('/api/v1', env.get('APP_URL')).href,
    })
  }

  async store({ request, response, auth, session, i18n }: HttpContext) {
    const { name } = await request.validateUsing(tokenValidator)
    const user = auth.getUserOrFail()
    const token = await User.accessTokens.create(user, ['*'], { name })
    await recordActivity({
      userId: user.id,
      door: 'web',
      action: 'create_token',
      subject: String(token.identifier),
    })
    session.flash('token', token.value!.release())
    session.flash('success', i18n.t('app.tokens.created'))
    return response.redirect().back()
  }

  async destroy({ params, response, auth, session, i18n }: HttpContext) {
    const user = auth.getUserOrFail()
    await User.accessTokens.delete(user, params.id)
    await recordActivity({
      userId: user.id,
      door: 'web',
      action: 'revoke_token',
      subject: String(params.id),
    })
    session.flash('success', i18n.t('app.tokens.revoked'))
    return response.redirect().back()
  }
}
