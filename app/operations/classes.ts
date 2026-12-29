import { randomInt } from 'node:crypto'
import vine from '@vinejs/vine'
import db from '@adonisjs/lucid/services/db'
import type User from '#models/user'
import PointEntry from '#models/point_entry'
import SchoolClass from '#models/school_class'
import Student from '#models/student'
import { operation, OperationError } from '#operations/operation'

/** The colours a new class or student gets in turn; the owner never has to pick one. */
const COLORS = ['#0F766E', '#2563EB', '#7C3AED', '#CA8A04', '#DC2626', '#0891B2', '#DB2777']
/** A card code: 8 characters a person can read aloud (no 0/O, 1/I/L), printed under the QR. */
const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
const PAGE_SIZE = 20

const newCode = () =>
  Array.from({ length: 8 }, () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]).join('')

export const id = (description: string) =>
  vine.number().withoutDecimals().positive().meta({ description })

const fullName = vine
  .string()
  .trim()
  .minLength(2)
  .maxLength(160)
  .meta({ description: "The student's full name, 2 to 160 characters." })
const studentNo = vine
  .string()
  .trim()
  .maxLength(40)
  .optional()
  .meta({ description: "The student's number on the school's roster, up to 40 characters." })

export const presentStudent = (student: Student) => ({
  id: student.id,
  fullName: student.fullName,
  studentNo: student.studentNo,
  code: student.code,
  points: student.points,
  avatarColor: student.avatarColor,
  classId: student.classId,
  className: student.schoolClass?.name ?? null,
})

export type ListedStudent = ReturnType<typeof presentStudent>

/** One of the user's classes, or a `not_found` refusal. */
async function ownClass(user: User, classId: number) {
  const found = await SchoolClass.query().where('userId', user.id).where('id', classId).first()
  if (!found) throw new OperationError('not_found', 'No class with that id.')
  return found
}

/** Adds students to a class; their colours continue from the user's last student. */
async function addStudents(
  user: User,
  schoolClass: SchoolClass,
  rows: { fullName: string; studentNo?: string | null }[]
) {
  const count = Number(
    (await db.from('students').where('user_id', user.id).count('* as total').first())?.total ?? 0
  )
  const created = await Student.createMany(
    rows.map((row, index) => ({
      userId: user.id,
      classId: schoolClass.id,
      fullName: row.fullName,
      studentNo: row.studentNo || null,
      code: newCode(),
      avatarColor: COLORS[(count + index) % COLORS.length],
    }))
  )
  for (const student of created) student.$setRelated('schoolClass', schoolClass)
  return created.map(presentStudent)
}

export const listClasses = operation({
  name: 'list_classes',
  description:
    "List the user's classes by name, each with how many students it has. Returns { id, name, grade, color, students }[].",
  risk: 'read',
  method: 'GET',
  path: '/classes',
  input: vine.create({}),
  async run(user) {
    const [classes, counts] = await Promise.all([
      SchoolClass.query().where('userId', user.id).orderBy('name'),
      db
        .from('students')
        .where('user_id', user.id)
        .groupBy('class_id')
        .select('class_id')
        .count('* as total'),
    ])
    const byClass = new Map(counts.map((row) => [Number(row.class_id), Number(row.total)]))
    return classes.map((item) => ({
      id: item.id,
      name: item.name,
      grade: item.grade,
      color: item.color,
      students: byClass.get(item.id) ?? 0,
    }))
  },
})

export const createClass = operation({
  name: 'create_class',
  description: 'Create a class (a group of students). Returns { id, name, grade, color }.',
  risk: 'write',
  method: 'POST',
  path: '/classes',
  input: vine.create({
    name: vine
      .string()
      .trim()
      .minLength(1)
      .maxLength(120)
      .meta({ description: 'The class name, for example "3/2", 1 to 120 characters.' }),
    grade: vine
      .string()
      .trim()
      .maxLength(60)
      .optional()
      .meta({ description: 'The grade or stage, for example "Grade 3", up to 60 characters.' }),
  }),
  async run(user, { name, grade }) {
    const count = await SchoolClass.query().where('userId', user.id).count('* as total').first()
    const created = await SchoolClass.create({
      userId: user.id,
      name,
      grade: grade ?? null,
      color: COLORS[Number(count?.$extras.total ?? 0) % COLORS.length],
    })
    return { id: created.id, name: created.name, grade: created.grade, color: created.color }
  },
})

export const listStudents = operation({
  name: 'list_students',
  description:
    "List the user's students, most points first, 20 a page. Filter by class or by a search on name, roster number or card code. Returns { items, page, hasMore }.",
  risk: 'read',
  method: 'GET',
  path: '/students',
  input: vine.create({
    classId: id('Only the students of this class.').optional(),
    q: vine
      .string()
      .trim()
      .maxLength(80)
      .optional()
      .meta({ description: 'Part of a name, a roster number or a card code.' }),
    page: vine
      .number()
      .withoutDecimals()
      .range([1, 10000])
      .optional()
      .meta({ description: 'The page, from 1. Default 1.' }),
  }),
  async run(user, { classId, q, page = 1 }) {
    const query = Student.query()
      .where('userId', user.id)
      .preload('schoolClass')
      .orderBy('points', 'desc')
      .orderBy('fullName')
    if (classId) query.where('classId', classId)
    if (q) {
      query.where((builder) =>
        builder
          .whereLike('fullName', `%${q}%`)
          .orWhereLike('studentNo', `%${q}%`)
          .orWhere('code', q.toUpperCase())
      )
    }
    const rows = await query.limit(PAGE_SIZE + 1).offset((page - 1) * PAGE_SIZE)
    return {
      items: rows.slice(0, PAGE_SIZE).map(presentStudent),
      page,
      hasMore: rows.length > PAGE_SIZE,
    }
  },
})

export const createStudent = operation({
  name: 'create_student',
  description:
    'Add a student to one of the classes. The student gets a card code for their QR card. Returns the student.',
  risk: 'write',
  method: 'POST',
  path: '/students',
  input: vine.create({ classId: id('The class to add the student to.'), fullName, studentNo }),
  async run(user, { classId, ...row }) {
    const [student] = await addStudents(user, await ownClass(user, classId), [row])
    return student
  },
})

export const importStudents = operation({
  name: 'import_students',
  description:
    'Add many students to a class at once from text: one student per line, the name and then, optionally, the roster number after a comma, a semicolon or a tab (as pasted from a spreadsheet). Lines shorter than 2 characters are skipped. Returns { added }.',
  risk: 'write',
  method: 'POST',
  path: '/classes/:classId/students',
  input: vine.create({
    classId: id('The class to add the students to.'),
    text: vine
      .string()
      .trim()
      .minLength(2)
      .maxLength(20000)
      .meta({ description: 'The list, one student per line: "name" or "name, roster number".' }),
  }),
  async run(user, { classId, text }) {
    const schoolClass = await ownClass(user, classId)
    const rows = text
      .split(/\r?\n/)
      .map((line) => line.split(/[,;\t|]/).map((part) => part.trim()))
      .filter(([name]) => name && name.length >= 2)
      .slice(0, 500)
      .map(([name, number]) => ({
        fullName: name!.slice(0, 160),
        studentNo: number?.slice(0, 40) || null,
      }))
    if (rows.length === 0) throw new OperationError('conflict', 'No names were found in the text.')
    return { added: (await addStudents(user, schoolClass, rows)).length }
  },
})

export const updateStudent = operation({
  name: 'update_student',
  description:
    "Change a student's name, roster number or class. The card code and points stay. Returns the student.",
  risk: 'write',
  method: 'PATCH',
  path: '/students/:id',
  input: vine.create({
    id: id('The student id.'),
    classId: id('The class the student belongs to.'),
    fullName,
    studentNo,
  }),
  async run(user, { id: studentId, classId, fullName: name, studentNo: number }) {
    const student = await Student.query().where('userId', user.id).where('id', studentId).first()
    if (!student) throw new OperationError('not_found', 'No student with that id.')
    const schoolClass = await ownClass(user, classId)
    student.merge({ classId, fullName: name, studentNo: number ?? null })
    await student.save()
    student.$setRelated('schoolClass', schoolClass)
    return presentStudent(student)
  },
})

export const deleteStudents = operation({
  name: 'delete_students',
  description:
    'Delete students and their whole points history. This cannot be undone: ask the user first. Returns { deleted }.',
  risk: 'destructive',
  method: 'POST',
  path: '/students/delete',
  input: vine.create({
    ids: vine
      .array(id('A student id.'))
      .minLength(1)
      .maxLength(500)
      .meta({ description: 'The ids of the students to delete, 1 to 500.' }),
  }),
  async run(user, { ids }) {
    const deleted = await db.transaction(async (trx) => {
      const owned = (
        await Student.query({ client: trx }).where('userId', user.id).whereIn('id', ids)
      ).map((student) => student.id)
      await PointEntry.query({ client: trx }).whereIn('studentId', owned).delete()
      await Student.query({ client: trx }).whereIn('id', owned).delete()
      return owned.length
    })
    return { deleted }
  },
})

export const findStudent = operation({
  name: 'find_student',
  description:
    'Find the student whose card has this code (what the QR on the printed card holds). Returns the student.',
  risk: 'read',
  method: 'GET',
  path: '/students/by-code/:code',
  input: vine.create({
    code: vine
      .string()
      .trim()
      .minLength(4)
      .maxLength(16)
      .meta({ description: 'The card code, as printed under the QR.' }),
  }),
  async run(user, { code }) {
    const student = await Student.query()
      .where('userId', user.id)
      .where('code', code.toUpperCase())
      .preload('schoolClass')
      .first()
    if (!student) throw new OperationError('not_found', 'No student has a card with that code.')
    return presentStudent(student)
  },
})
