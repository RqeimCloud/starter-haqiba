import env from '#start/env'
import { DateTime } from 'luxon'
import Note from '#models/note'
import User from '#models/user'
import { BaseSeeder } from '@adonisjs/lucid/seeders'

/**
 * Sample data for a local machine: `node ace db:seed`. It never runs in production, and running
 * it twice changes nothing. Both accounts sign in with the password `password`.
 *
 * - The admin is the first email in ADMIN_EMAILS (admin@example.com if it is empty), so /admin
 *   opens for it.
 * - support@example.com has the `support` role (the admin area without changing roles).
 * - user@example.com is a plain account with a few notes.
 * - suspended@example.com is suspended, to see the badge in /admin and the refusal on sign-in.
 */
export default class MainSeeder extends BaseSeeder {
  static environment = ['development', 'testing']

  async run() {
    const adminEmail =
      (env.get('ADMIN_EMAILS') ?? '').split(',')[0]?.trim().toLowerCase() || 'admin@example.com'
    await User.updateOrCreate(
      { email: adminEmail },
      { fullName: 'Admin', password: 'password', emailVerifiedAt: DateTime.now() }
    )
    await User.updateOrCreate(
      { email: 'support@example.com' },
      {
        fullName: 'Support',
        password: 'password',
        role: 'support',
        emailVerifiedAt: DateTime.now(),
      }
    )
    await User.updateOrCreate(
      { email: 'suspended@example.com' },
      {
        fullName: 'Suspended User',
        password: 'password',
        emailVerifiedAt: DateTime.now(),
        suspendedAt: DateTime.now(),
      }
    )
    const user = await User.updateOrCreate(
      { email: 'user@example.com' },
      { fullName: 'Sample User', password: 'password', emailVerifiedAt: DateTime.now() }
    )
    if ((await Note.query().where('userId', user.id).first()) === null) {
      await Note.createMany(
        ['First note', 'Notes are a sample feature: replace them with your own.'].map((body) => ({
          userId: user.id,
          body,
        }))
      )
    }
  }
}
