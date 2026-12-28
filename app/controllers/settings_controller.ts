import User from '#models/user'
import Upload from '#models/upload'
import db from '@adonisjs/lucid/services/db'
import logger from '@adonisjs/core/services/logger'
import drive from '@adonisjs/drive/services/main'
import type { HttpContext } from '@adonisjs/core/http'
import { mailConfigured } from '#services/mail'
import { recordActivity } from '#services/activity'
import { sendAccountLink } from '#services/account_links'
import { revokeSessions, sessionVersionKey } from '#services/sessions'
import {
  confirmPasswordValidator,
  emailChangeValidator,
  passwordChangeValidator,
  profileValidator,
} from '#validators/user'

/**
 * The owner's own account. These stay in the signed-in dashboard on purpose and have no
 * /api/v1 or /mcp door: a leaked token must never change the password or delete the account.
 */
export default class SettingsController {
  async index({ inertia, auth }: HttpContext) {
    const user = auth.getUserOrFail()
    return inertia.render('dashboard/settings', {
      profile: { fullName: user.fullName, email: user.email },
    })
  }

  async profile({ request, response, auth, session, i18n }: HttpContext) {
    const { fullName } = await request.validateUsing(profileValidator)
    const user = auth.getUserOrFail()
    user.fullName = fullName
    await user.save()
    session.flash('success', i18n.t('app.settings.saved'))
    return response.redirect().back()
  }

  async password(ctx: HttpContext) {
    const { currentPassword, password } = await ctx.request.validateUsing(passwordChangeValidator)
    const user = ctx.auth.getUserOrFail()
    if (!(await user.verifyPassword(currentPassword))) return this.wrongPassword(ctx)
    // Every reset link dies with the old password (it is bound to it), and every other
    // device is signed out; this one stays signed in (this saves the user too).
    user.password = password
    await revokeSessions(user)
    ctx.session.regenerate()
    ctx.session.put(sessionVersionKey, user.sessionVersion)
    await recordActivity({ userId: user.id, door: 'web', action: 'change_password' })
    ctx.session.flash('success', ctx.i18n.t('app.auth.passwordChanged'))
    return ctx.response.redirect().back()
  }

  /** For a lost phone or a shared computer: every other device must sign in again. */
  async sessions({ auth, session, response, i18n }: HttpContext) {
    const user = auth.getUserOrFail()
    await revokeSessions(user)
    session.put(sessionVersionKey, user.sessionVersion)
    await recordActivity({ userId: user.id, door: 'web', action: 'sign_out_others' })
    session.flash('success', i18n.t('app.settings.signedOutOthers'))
    return response.redirect().back()
  }

  /** The new address is used at once and must be confirmed again; old links stop working. */
  async email(ctx: HttpContext) {
    const { email, currentPassword } = await ctx.request.validateUsing(emailChangeValidator)
    const user = ctx.auth.getUserOrFail()
    if (!(await user.verifyPassword(currentPassword))) return this.wrongPassword(ctx)
    user.email = email
    user.emailVerifiedAt = null
    await user.save()
    if (mailConfigured()) await sendAccountLink(user, 'verify', ctx.i18n)
    await recordActivity({ userId: user.id, door: 'web', action: 'change_email' })
    ctx.session.flash('success', ctx.i18n.t('app.settings.emailChanged'))
    return ctx.response.redirect().back()
  }

  /**
   * Everything the app holds about the owner, as one JSON file (the right of access in data
   * protection laws, Saudi PDPL included). Add every new table that has a `user_id` here.
   * File contents are not inside: each one downloads from the files page.
   */
  async export({ auth, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const mine = (table: string) => db.from(table).where('user_id', user.id).orderBy('id')
    const [classes, students, reasons, points, uploads, tokens, activity] = await Promise.all([
      mine('school_classes').select('id', 'name', 'grade', 'created_at'),
      mine('students').select('id', 'class_id', 'full_name', 'student_no', 'code', 'points'),
      mine('reasons').select('id', 'label', 'delta', 'sort_order'),
      mine('point_entries').select('id', 'student_id', 'reason_label', 'delta', 'created_at'),
      Upload.query().where('userId', user.id).orderBy('id'),
      User.accessTokens.all(user),
      db
        .from('activity_logs')
        .where('user_id', user.id)
        .orderBy('id')
        .select('door', 'action', 'subject', 'created_at'),
    ])
    await recordActivity({ userId: user.id, door: 'web', action: 'export_account' })
    response.header('Content-Type', 'application/json; charset=utf-8')
    response.header('Content-Disposition', 'attachment; filename="account-export.json"')
    response.header('Cache-Control', 'private, no-store')
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        account: {
          email: user.email,
          fullName: user.fullName,
          emailVerifiedAt: user.emailVerifiedAt?.toISO() ?? null,
          createdAt: user.createdAt.toISO(),
        },
        classes,
        students,
        reasons,
        points,
        files: uploads.map((file) => ({
          name: file.name,
          mime: file.mime,
          size: file.size,
          createdAt: file.createdAt.toISO(),
        })),
        accessTokens: tokens.map((token) => ({
          name: token.name,
          createdAt: token.createdAt.toISOString(),
          lastUsedAt: token.lastUsedAt?.toISOString() ?? null,
        })),
        activity,
      },
      null,
      2
    )
  }

  /**
   * Deletes the account for good: its rows go with it (ON DELETE CASCADE), its files from the
   * disk, and the activity log keeps the entries without a name.
   */
  async destroy(ctx: HttpContext) {
    const { currentPassword } = await ctx.request.validateUsing(confirmPasswordValidator)
    const user = ctx.auth.getUserOrFail()
    if (!(await user.verifyPassword(currentPassword))) return this.wrongPassword(ctx)
    const keys = await Upload.query().where('userId', user.id).select('storedName')
    await recordActivity({ userId: user.id, door: 'web', action: 'delete_account' })
    await ctx.auth.use('web').logout()
    await user.delete()
    // After the rows: a file left behind is only disk space, a row without its file a 404.
    await Promise.all(
      keys.map((file) =>
        drive
          .use()
          .delete(file.storedName)
          .catch((error) => logger.warn({ err: error }, 'a deleted account left a file on disk'))
      )
    )
    ctx.session.flash('success', ctx.i18n.t('app.settings.deleted'))
    return ctx.response.redirect().toRoute('home')
  }

  private wrongPassword({ session, i18n, response }: HttpContext) {
    session.flash('inputErrorsBag', { currentPassword: i18n.t('app.settings.wrongPassword') })
    return response.redirect().back()
  }
}
