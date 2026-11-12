import vine from '@vinejs/vine'
import Note from '#models/note'
import { operation, OperationError } from '#operations/operation'

const present = (note: Note) => ({
  id: note.id,
  body: note.body,
  createdAt: note.createdAt.toISO(),
})

export const listNotes = operation({
  name: 'list_notes',
  description: "List the signed-in user's notes, newest first. Returns { id, body, createdAt }[].",
  risk: 'read',
  method: 'GET',
  path: '/notes',
  input: vine.create({
    limit: vine
      .number()
      .withoutDecimals()
      .range([1, 100])
      .optional()
      .meta({ description: 'How many notes to return, 1 to 100. Default 50.' }),
  }),
  async run(user, { limit }) {
    const notes = await Note.query()
      .where('userId', user.id)
      .orderBy('id', 'desc')
      .limit(limit ?? 50)
    return notes.map(present)
  },
})

export const createNote = operation({
  name: 'create_note',
  description: 'Save a new note for the signed-in user. Returns the saved note.',
  risk: 'write',
  method: 'POST',
  path: '/notes',
  input: vine.create({
    body: vine
      .string()
      .trim()
      .minLength(1)
      .maxLength(500)
      .meta({ description: 'The note text, 1 to 500 characters.' }),
  }),
  async run(user, { body }) {
    return present(await Note.create({ userId: user.id, body }))
  },
})

export const deleteNote = operation({
  name: 'delete_note',
  description: "Delete one of the signed-in user's notes by id. Ask the user before calling.",
  risk: 'destructive',
  method: 'DELETE',
  path: '/notes/:id',
  input: vine.create({
    id: vine.number().withoutDecimals().positive().meta({ description: 'The note id.' }),
  }),
  async run(user, { id }) {
    const note = await Note.query().where('userId', user.id).where('id', id).first()
    if (!note) throw new OperationError('not_found', 'No note with that id.')
    await note.delete()
    return { id }
  },
})
