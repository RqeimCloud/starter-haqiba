import type { HttpContext } from '@adonisjs/core/http'
import vine from '@vinejs/vine'
import Note from '#models/note'

const noteValidator = vine.compile(
  vine.object({ body: vine.string().trim().minLength(1).maxLength(500) })
)

export default class NotesController {
  async index({ view }: HttpContext) {
    const notes = await Note.query().orderBy('id', 'desc').limit(50)
    return view.render('pages/home', { notes })
  }

  async store({ request, response }: HttpContext) {
    const { body } = await request.validateUsing(noteValidator)
    await Note.create({ body })
    return response.redirect('/')
  }
}
