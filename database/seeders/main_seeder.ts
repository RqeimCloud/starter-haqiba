import env from '#start/env'
import { DateTime } from 'luxon'
import i18nManager from '@adonisjs/i18n/services/main'
import Reason from '#models/reason'
import SchoolClass from '#models/school_class'
import Student from '#models/student'
import { perform } from '#operations/operation'
import { awardPoints, addStarterReasons } from '#operations/points'
import { importStudents } from '#operations/classes'
import User from '#models/user'
import { BaseSeeder } from '@adonisjs/lucid/seeders'

/**
 * Sample data for a local machine: `node ace db:seed`. It never runs in production, and running
 * it twice changes nothing. Both accounts sign in with the password `password`.
 *
 * - The admin is the first email in ADMIN_EMAILS (admin@example.com if it is empty), so /admin
 *   opens for it.
 * - support@example.com has the `support` role (the admin area without changing roles).
 * - user@example.com is a teacher with a class of five students, the starter reasons and a few
 *   points already given, so the leaderboard has something to show.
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
    if ((await SchoolClass.query().where('userId', user.id).first()) === null) {
      const t = i18nManager.locale('en')
      await addStarterReasons(user, (key) => t.t(key))
      const schoolClass = await SchoolClass.create({ userId: user.id, name: 'Grade 3 / 2' })
      await perform(
        importStudents,
        user,
        {
          classId: schoolClass.id,
          text: 'Sara Ahmed, 1\nOmar Ali, 2\nLina Hassan, 3\nYousef Khaled, 4\nMaha Saad, 5',
        },
        'web'
      )
      const reasons = await Reason.query().where('userId', user.id).orderBy('sortOrder')
      const roster = await Student.query().where('classId', schoolClass.id).orderBy('id')
      for (const [index, student] of roster.entries()) {
        for (const reason of reasons.slice(0, 5 - index)) {
          await perform(awardPoints, user, { studentId: student.id, reasonId: reason.id }, 'web')
        }
      }
    }
  }
}
