import type { HttpContext } from '@adonisjs/core/http'
import { OperationError, perform } from '#operations/operation'
import { findStudent, listClasses, listStudents } from '#operations/classes'
import { awardPoints, listPoints, listReasons, undoPoints } from '#operations/points'
import { webAction } from '#services/web_action'
import vine from '@vinejs/vine'

const query = vine.create({
  code: vine.string().trim().maxLength(200).optional(),
  classId: vine.number().withoutDecimals().positive().optional(),
  studentId: vine.number().withoutDecimals().positive().optional(),
  q: vine.string().trim().maxLength(80).optional(),
})

/**
 * Giving points in class: a card read by the camera or a USB scanner (`?code=`), or a student
 * picked from a class (`?classId=&studentId=`), then one tap on a reason.
 */
export default class ScanController {
  async show({ inertia, auth, request }: HttpContext) {
    const user = auth.getUserOrFail()
    const { code, classId, studentId, q } = await query.validate(request.qs())
    // A QR may hold a whole link; the code is its last part.
    const cardCode = code?.split(/[/=]/).pop()?.trim()
    let student = null
    let missing = false
    if (cardCode) {
      try {
        student = await perform(findStudent, user, { code: cardCode.slice(0, 16) }, 'web')
      } catch (error) {
        if (!(error instanceof OperationError)) throw error
        missing = true
      }
    }
    const students = classId ? await perform(listStudents, user, { classId, q }, 'web') : null
    student ??= students?.items.find((item) => item.id === studentId) ?? null
    return inertia.render('dashboard/scan', {
      classId: classId ?? null,
      q: q ?? '',
      missing,
      student,
      students: students?.items ?? [],
      classes: await perform(listClasses, user, {}, 'web'),
      reasons: await perform(listReasons, user, {}, 'web'),
      recent: await perform(listPoints, user, { limit: 6 }, 'web'),
    })
  }

  async award(ctx: HttpContext) {
    return webAction(ctx, awardPoints, 'scan.awarded')
  }

  async undo(ctx: HttpContext) {
    return webAction(ctx, undoPoints, 'scan.undone')
  }
}
