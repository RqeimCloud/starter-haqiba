import type { HttpContext } from '@adonisjs/core/http'
import { perform } from '#operations/operation'
import {
  createClass,
  createStudent,
  deleteStudents,
  importStudents,
  listClasses,
  listStudents,
  updateStudent,
} from '#operations/classes'
import { listPoints } from '#operations/points'
import { webAction } from '#services/web_action'
import vine from '@vinejs/vine'

const cardsQuery = vine.create({
  classId: vine.number().withoutDecimals().positive().optional(),
  ids: vine.array(vine.number().withoutDecimals().positive()).maxLength(500).optional(),
})

/** Classes, students and their printed QR cards. */
export default class StudentsController {
  async index({ inertia, auth, request }: HttpContext) {
    const user = auth.getUserOrFail()
    const input = await listStudents.input.validate(request.qs())
    const studentId = Number(request.qs().studentId) || null
    return inertia.render('dashboard/students', {
      classId: input.classId ?? null,
      q: input.q ?? '',
      classes: await perform(listClasses, user, {}, 'web'),
      students: await perform(listStudents, user, input, 'web'),
      history: studentId ? await perform(listPoints, user, { studentId, limit: 50 }, 'web') : null,
      studentId,
    })
  }

  /** A sheet of cards to print: a whole class, or the students ticked on the list. */
  async cards({ inertia, auth, request }: HttpContext) {
    const user = auth.getUserOrFail()
    const { classId, ids } = await cardsQuery.validate(request.qs())
    const students = []
    for (let page = 1; page <= 25; page++) {
      const batch = await perform(listStudents, user, { classId, page }, 'web')
      students.push(...batch.items.filter((item) => !ids?.length || ids.includes(item.id)))
      if (!batch.hasMore) break
    }
    students.sort((a, b) => a.fullName.localeCompare(b.fullName))
    return inertia.render('dashboard/cards', { students })
  }

  async storeClass(ctx: HttpContext) {
    return webAction(ctx, createClass, 'students.classCreated')
  }

  async store(ctx: HttpContext) {
    return webAction(ctx, createStudent, 'students.created')
  }

  async import(ctx: HttpContext) {
    return webAction(ctx, importStudents, 'students.imported')
  }

  async update(ctx: HttpContext) {
    return webAction(ctx, updateStudent, 'students.updated')
  }

  async destroy(ctx: HttpContext) {
    return webAction(ctx, deleteStudents, 'students.deleted')
  }
}
