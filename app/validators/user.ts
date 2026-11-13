import vine from '@vinejs/vine'

const email = () => vine.string().email().maxLength(254)
const password = () => vine.string().minLength(8).maxLength(72)

export const signupValidator = vine.create({
  fullName: vine.string().trim().maxLength(100).nullable(),
  email: email().unique({ table: 'users', column: 'email' }),
  password: password(),
  passwordConfirmation: password().sameAs('password'),
})

export const loginValidator = vine.create({
  email: email(),
  password: vine.string(),
})

export const tokenValidator = vine.create({
  name: vine.string().trim().minLength(1).maxLength(60),
})

export const forgotPasswordValidator = vine.create({
  email: email(),
})

export const resetPasswordValidator = vine.create({
  password: password(),
  passwordConfirmation: password().sameAs('password'),
})

/** What an upload may be: 10 MB at most, and only types a browser will not run as a page. */
export const uploadValidator = vine.create({
  file: vine.file({
    size: '10mb',
    extnames: ['jpg', 'jpeg', 'png', 'webp', 'gif', 'pdf', 'txt', 'csv', 'docx', 'xlsx', 'zip'],
  }),
})
