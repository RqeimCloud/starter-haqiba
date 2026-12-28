import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import User from '#models/user'
import { sessionVersionKey } from '#services/sessions'

const owner = {
  fullName: 'Owner',
  email: 'owner@example.com',
  password: 'first-password',
  passwordConfirmation: 'first-password',
}

test.group('setup', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  test('an app with no account shows the installation screen everywhere', async ({ client }) => {
    const home = await client.get('/').redirects(0)
    home.assertStatus(302)
    home.assertHeader('location', '/setup')

    const dashboard = await client.get('/dashboard').redirects(0)
    dashboard.assertStatus(302)
    dashboard.assertHeader('location', '/setup')

    const setup = await client.get('/setup').withInertia()
    setup.assertStatus(200)
    setup.assertInertiaComponent('setup')
  })

  test('the installation makes the owner and signs them in', async ({ client, assert }) => {
    const response = await client.post('/setup').form(owner).withCsrfToken().redirects(0)

    response.assertStatus(302)
    response.assertHeader('location', '/dashboard')
    const user = await User.findByOrFail('email', owner.email)
    assert.equal(user.role, 'admin')
    assert.isNotNull(user.emailVerifiedAt)

    // Stamped like every sign-in, so «sign out other devices» ends this session too.
    response.assertSession(sessionVersionKey, 1)

    const home = await client.get('/').loginAs(user).redirects(0)
    home.assertStatus(200)
  })

  test('an installed app sends /setup to sign-in and takes no second owner', async ({
    client,
    assert,
  }) => {
    await User.create({ email: 'someone@example.com', password: 'secret-password' })

    const page = await client.get('/setup').redirects(0)
    page.assertStatus(302)
    page.assertHeader('location', '/auth/login')

    const second = await client
      .post('/setup')
      .form({ ...owner, email: 'second@example.com' })
      .withCsrfToken()
      .redirects(0)
    second.assertStatus(302)
    second.assertHeader('location', '/auth/login')
    assert.isNull(await User.findBy('email', 'second@example.com'))
  })

  test('a short password is refused and nothing is created', async ({ client, assert }) => {
    const response = await client
      .post('/setup')
      .form({ ...owner, password: 'short', passwordConfirmation: 'short' })
      .withCsrfToken()
      .redirects(0)

    response.assertStatus(302)
    assert.isNull(await User.findBy('email', owner.email))
  })
})
