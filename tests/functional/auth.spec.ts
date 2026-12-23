import { test } from '@japa/runner'
import User from '#models/user'
import testUtils from '@adonisjs/core/services/test_utils'

const password = 'secret-password'

test.group('auth', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  test('a guest is sent from /dashboard to sign in', async ({ client }) => {
    await User.create({ email: 'installed@example.com', password })
    const response = await client.get('/dashboard').redirects(0)
    response.assertStatus(302)
    response.assertHeader('location', '/auth/login')
  })

  test('signing up opens the dashboard', async ({ client, assert }) => {
    await User.create({ email: 'installed@example.com', password })
    const response = await client
      .post('/auth/signup')
      .form({
        fullName: 'Sara',
        email: 'sara@example.com',
        password,
        passwordConfirmation: password,
      })
      .withCsrfToken()
      .redirects(0)

    response.assertStatus(302)
    response.assertHeader('location', '/dashboard')
    assert.isNotNull(await User.findBy('email', 'sara@example.com'))
  })

  test('a wrong password does not sign in', async ({ client, assert }) => {
    await User.create({ email: 'omar@example.com', password })
    const response = await client
      .post('/auth/login')
      .form({ email: 'omar@example.com', password: 'not-the-password' })
      .withCsrfToken()
      .redirects(0)

    response.assertStatus(302)
    assert.notEqual(response.header('location'), '/dashboard')
  })

  test('a form without the CSRF token is refused', async ({ client, assert }) => {
    await User.create({ email: 'installed@example.com', password })
    const response = await client
      .post('/auth/login')
      .form({ email: 'omar@example.com', password })
      .redirects(0)
    // Shield answers with a toast on the same page, never an error screen.
    response.assertStatus(302)
    assert.property(response.flashMessage('errorsBag'), 'E_BAD_CSRF_TOKEN')
  })

  test('the dashboard renders its Inertia page', async ({ client }) => {
    const user = await User.create({ email: 'lina@example.com', password })
    const response = await client.get('/dashboard').withInertia().loginAs(user)
    response.assertStatus(200)
    response.assertInertiaComponent('dashboard/index')
  })

  test('/admin answers 404 to anyone not in ADMIN_EMAILS', async ({ client }) => {
    const user = await User.create({ email: 'not-admin@example.com', password })
    const response = await client.get('/admin').loginAs(user)
    response.assertStatus(404)
  })
})
