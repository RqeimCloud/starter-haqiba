import vine from '@vinejs/vine'
import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'
import type User from '#models/user'
import PointEntry from '#models/point_entry'
import Reason from '#models/reason'
import Student from '#models/student'
import { operation, OperationError } from '#operations/operation'
import { id } from '#operations/classes'
import { dbTime } from '#services/db_time'

/** The icons a reason can show; the pages draw each name with the same Lucide icon. */
export const REASON_ICONS = ['hand', 'check', 'book', 'star', 'users', 'trophy', 'alert'] as const

const presentReason = (reason: Reason) => ({
  id: reason.id,
  label: reason.label,
  delta: reason.delta,
  icon: reason.icon,
  color: reason.color,
})

const presentEntry = (entry: PointEntry) => ({
  id: entry.id,
  studentId: entry.studentId,
  studentName: entry.student?.fullName ?? null,
  reasonLabel: entry.reasonLabel,
  delta: entry.delta,
  awardedAt: entry.createdAt.toISO(),
})

const reasonFields = {
  label: vine
    .string()
    .trim()
    .minLength(2)
    .maxLength(80)
    .meta({ description: 'What the points are for, for example "Correct answer".' }),
  delta: vine
    .number()
    .withoutDecimals()
    .range([-100, 100])
    .meta({ description: 'Points it gives (1 to 100) or takes (-1 to -100); never 0.' }),
  icon: vine
    .enum(REASON_ICONS)
    .optional()
    .meta({ description: `Its icon: ${REASON_ICONS.join(', ')}. Default star.` }),
  color: vine
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/)
    .optional()
    .meta({ description: 'Its colour as #RRGGBB.' }),
}

/** A reason that moves no points would be a button that does nothing. */
function refuseZero(delta: number) {
  if (delta === 0) throw new OperationError('conflict', 'A reason gives or takes at least 1 point.')
}

async function ownReason(user: User, reasonId: number) {
  const reason = await Reason.query().where('userId', user.id).where('id', reasonId).first()
  if (!reason) throw new OperationError('not_found', 'No reason with that id.')
  return reason
}

export const listReasons = operation({
  name: 'list_reasons',
  description:
    'List the reasons points are given or taken for, in the order the teacher arranged them. Returns { id, label, delta, icon, color }[].',
  risk: 'read',
  method: 'GET',
  path: '/reasons',
  input: vine.create({}),
  async run(user) {
    const reasons = await Reason.query().where('userId', user.id).orderBy('sortOrder').orderBy('id')
    return reasons.map(presentReason)
  },
})

export const createReason = operation({
  name: 'create_reason',
  description: 'Add a reason at the end of the list. Returns the reason.',
  risk: 'write',
  method: 'POST',
  path: '/reasons',
  input: vine.create(reasonFields),
  async run(user, fields) {
    refuseZero(fields.delta)
    const last = await Reason.query().where('userId', user.id).max('sort_order as last').first()
    const reason = await Reason.create({
      userId: user.id,
      ...fields,
      icon: fields.icon ?? 'star',
      color: fields.color ?? null,
      sortOrder: Number(last?.$extras.last ?? 0) + 1,
    })
    return presentReason(reason)
  },
})

export const updateReason = operation({
  name: 'update_reason',
  description:
    'Change a reason. Points already given keep the label they were given with. Returns the reason.',
  risk: 'write',
  method: 'PATCH',
  path: '/reasons/:id',
  input: vine.create({ id: id('The reason id.'), ...reasonFields }),
  async run(user, { id: reasonId, ...fields }) {
    refuseZero(fields.delta)
    const reason = await ownReason(user, reasonId)
    reason.merge({ ...fields, icon: fields.icon ?? reason.icon, color: fields.color ?? null })
    await reason.save()
    return presentReason(reason)
  },
})

export const deleteReason = operation({
  name: 'delete_reason',
  description:
    'Delete a reason. Points already given with it stay, with its label. Returns { id }.',
  risk: 'destructive',
  method: 'DELETE',
  path: '/reasons/:id',
  input: vine.create({ id: id('The reason id.') }),
  async run(user, { id: reasonId }) {
    await (await ownReason(user, reasonId)).delete()
    return { id: reasonId }
  },
})

export const reorderReasons = operation({
  name: 'reorder_reasons',
  description:
    'Put the reasons in this order (the order they are offered when giving points). Ids not listed keep their place after these. Returns { ordered }.',
  risk: 'write',
  method: 'POST',
  path: '/reasons/order',
  input: vine.create({
    ids: vine
      .array(id('A reason id.'))
      .minLength(1)
      .maxLength(100)
      .meta({ description: 'The reason ids, first to last.' }),
  }),
  async run(user, { ids }) {
    await db.transaction(async (trx) => {
      for (const [index, reasonId] of ids.entries()) {
        await Reason.query({ client: trx })
          .where('userId', user.id)
          .where('id', reasonId)
          .update({ sortOrder: index + 1 })
      }
    })
    return { ordered: ids.length }
  },
})

export const awardPoints = operation({
  name: 'award_points',
  description:
    "Give or take a student's points, for one of the reasons or by a number. Returns { entry, points } (the student's new total).",
  risk: 'write',
  method: 'POST',
  path: '/students/:studentId/points',
  input: vine.create({
    studentId: id('The student id.'),
    reasonId: id('The reason; its points and label are used.').optional(),
    delta: vine
      .number()
      .withoutDecimals()
      .range([-100, 100])
      .optional()
      .meta({ description: 'Points to give or take when no reason is named, -100 to 100.' }),
  }),
  async run(user, { studentId, reasonId, delta }) {
    const reason = reasonId ? await ownReason(user, reasonId) : null
    const change = reason?.delta ?? delta
    if (!change) throw new OperationError('conflict', 'Name a reason or a number of points.')
    return db.transaction(async (trx) => {
      const student = await Student.query({ client: trx })
        .where('userId', user.id)
        .where('id', studentId)
        .first()
      if (!student) throw new OperationError('not_found', 'No student with that id.')
      const entry = await PointEntry.create(
        {
          userId: user.id,
          studentId: student.id,
          classId: student.classId,
          reasonId: reason?.id ?? null,
          reasonLabel: reason?.label ?? null,
          delta: change,
        },
        { client: trx }
      )
      student.points += change
      await student.save()
      entry.$setRelated('student', student)
      return { entry: presentEntry(entry), points: student.points }
    })
  },
})

export const undoPoints = operation({
  name: 'undo_points',
  description:
    "Undo one award: remove it from the history and from the student's total. Returns { id, studentId, points }.",
  risk: 'destructive',
  method: 'DELETE',
  path: '/points/:id',
  input: vine.create({ id: id('The award id (an entry of the history).') }),
  async run(user, { id: entryId }) {
    return db.transaction(async (trx) => {
      const entry = await PointEntry.query({ client: trx })
        .where('userId', user.id)
        .where('id', entryId)
        .first()
      if (!entry) throw new OperationError('not_found', 'No award with that id.')
      const student = await Student.findOrFail(entry.studentId, { client: trx })
      student.points -= entry.delta
      await student.save()
      await entry.delete()
      return { id: entryId, studentId: student.id, points: student.points }
    })
  },
})

export const listPoints = operation({
  name: 'list_points',
  description:
    'The latest awards, newest first: of one student, or of everyone. Returns { id, studentId, studentName, reasonLabel, delta, awardedAt }[].',
  risk: 'read',
  method: 'GET',
  path: '/points',
  input: vine.create({
    studentId: id('Only this student’s awards.').optional(),
    limit: vine
      .number()
      .withoutDecimals()
      .range([1, 200])
      .optional()
      .meta({ description: 'How many, 1 to 200. Default 20.' }),
  }),
  async run(user, { studentId, limit }) {
    const query = PointEntry.query()
      .where('userId', user.id)
      .preload('student')
      .orderBy('createdAt', 'desc')
      .orderBy('id', 'desc')
      .limit(limit ?? 20)
    if (studentId) query.where('studentId', studentId)
    return (await query).map(presentEntry)
  },
})

const sum = (list: PointEntry[]) => list.reduce((total, row) => total + row.delta, 0)
const rewarded = (list: PointEntry[]) => new Set(list.map((row) => row.studentId)).size

const day = vine
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .optional()

export const pointsOverview = operation({
  name: 'points_overview',
  description:
    'How the classroom did over a period (default the last 30 days): points given, students rewarded, the same for the period before, points per day, the top 10 students and the latest awards. Returns { from, to, points, students, previous: { points, students }, days: { day, points }[], leaders, recent }.',
  risk: 'read',
  method: 'GET',
  path: '/overview',
  input: vine.create({
    classId: id('Only this class.').optional(),
    from: day.clone().meta({ description: 'First day, YYYY-MM-DD.' }),
    to: day.clone().meta({ description: 'Last day, YYYY-MM-DD. Default today.' }),
  }),
  async run(user, input) {
    const parsedTo = input.to ? DateTime.fromISO(input.to) : DateTime.now()
    const end = (parsedTo.isValid ? parsedTo : DateTime.now()).endOf('day')
    const parsedFrom = input.from ? DateTime.fromISO(input.from) : null
    let start = (parsedFrom?.isValid ? parsedFrom : end.minus({ days: 29 })).startOf('day')
    // At most a year, so one request never reads more than a year of awards.
    if (start > end || end.diff(start, 'days').days > 366)
      start = end.minus({ days: 29 }).startOf('day')
    const span = Math.round(end.diff(start, 'days').days)
    const previousStart = start.minus({ days: span })

    const entries = PointEntry.query()
      .where('userId', user.id)
      .whereBetween('createdAt', [dbTime(previousStart.toJSDate()), dbTime(end.toJSDate())])
      .select('student_id', 'delta', 'created_at')
    if (input.classId) entries.where('classId', input.classId)
    const rows = await entries

    const current = rows.filter((row) => row.createdAt >= start)
    const previous = rows.filter((row) => row.createdAt < start)

    const perDay = new Map<string, number>()
    const perStudent = new Map<number, number>()
    for (const row of current) {
      const key = row.createdAt.toISODate()!
      perDay.set(key, (perDay.get(key) ?? 0) + row.delta)
      perStudent.set(row.studentId, (perStudent.get(row.studentId) ?? 0) + row.delta)
    }
    const days = Array.from({ length: span }, (_, index) => {
      const key = start.plus({ days: index }).toISODate()!
      return { day: key, points: perDay.get(key) ?? 0 }
    })

    const topIds = [...perStudent.entries()]
      .toSorted((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([studentId]) => studentId)
    const students = topIds.length
      ? await Student.query().whereIn('id', topIds).preload('schoolClass')
      : []
    const byId = new Map(students.map((student) => [student.id, student]))
    const leaders = topIds.flatMap((studentId) => {
      const student = byId.get(studentId)
      return student
        ? [
            {
              id: student.id,
              fullName: student.fullName,
              className: student.schoolClass?.name ?? null,
              avatarColor: student.avatarColor,
              points: perStudent.get(studentId)!,
            },
          ]
        : []
    })

    const recent = PointEntry.query()
      .where('userId', user.id)
      .whereBetween('createdAt', [dbTime(start.toJSDate()), dbTime(end.toJSDate())])
      .preload('student')
      .orderBy('createdAt', 'desc')
      .orderBy('id', 'desc')
      .limit(8)
    if (input.classId) recent.where('classId', input.classId)

    return {
      from: start.toISODate()!,
      to: end.toISODate()!,
      points: sum(current),
      students: rewarded(current),
      previous: { points: sum(previous), students: rewarded(previous) },
      days,
      leaders,
      recent: (await recent).map(presentEntry),
    }
  },
})

/** The reasons a new account starts with, in its language; the teacher edits them freely. */
export async function addStarterReasons(user: User, t: (key: string) => string) {
  const starters: [string, number, (typeof REASON_ICONS)[number], string][] = [
    ['participation', 1, 'hand', '#0F766E'],
    ['correctAnswer', 1, 'check', '#0F766E'],
    ['homeworkDone', 2, 'book', '#2563EB'],
    ['goodBehaviour', 2, 'star', '#CA8A04'],
    ['helpingOthers', 1, 'users', '#7C3AED'],
    ['testExcellence', 5, 'trophy', '#CA8A04'],
    ['misbehaviour', -1, 'alert', '#DC2626'],
    ['homeworkMissing', -1, 'book', '#DC2626'],
    ['disruption', -1, 'alert', '#DC2626'],
  ]
  await Reason.createMany(
    starters.map(([key, delta, icon, color], index) => ({
      userId: user.id,
      label: t(`app.reasons.starter.${key}`),
      delta,
      icon,
      color,
      sortOrder: index + 1,
    }))
  )
}
