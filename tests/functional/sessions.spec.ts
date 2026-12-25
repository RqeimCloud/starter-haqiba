import { test } from '@japa/runner'
import { DateTime } from 'luxon'
import User from '#models/user'
import db from '@adonisjs/lucid/services/db'
import testUtils from '@adonisjs/core/services/test_utils'
import { revokeSessions } from '#services/sessions'

const password = 'secret-password'

test.group('sessions and suspension', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  test('a session from before a sign-out everywhere is signed out', async ({ client }) => {
    const user = await User.create({ email: 'omar@example.com', password })
    const before = await client.get('/dashboard').loginAs(user).withSession({ sessionVersion: 1 })
    before.assertStatus(200)

    await revokeSessions(user)
    const after = await client
      .get('/dashboard')
      .loginAs(user)
      .withSession({ sessionVersion: 1 })
      .redirects(0)
    after.assertStatus(302)
    after.assertHeader('location', '/auth/login')
  })

  test('"sign out other devices" ends the others and keeps this one', async ({
    client,
    assert,
  }) => {
    const user = await User.create({ email: 'omar@example.com', password })
    const response = await client
      .post('/dashboard/settings/sessions')
      .withCsrfToken()
      .loginAs(user)
      .redirects(0)
    response.assertStatus(302)
    await user.refresh()
    assert.equal(user.sessionVersion, 2)
    response.assertSession('sessionVersion', 2)
  })

  test('"remember me" keeps a token for the device', async ({ client, assert }) => {
    const user = await User.create({ email: 'omar@example.com', password })
    await client
      .post('/auth/login')
      .form({ email: user.email, password, remember: 'on' })
      .withCsrfToken()
      .redirects(0)
    const rows = await db.from('remember_me_tokens').where('tokenable_id', user.id)
    assert.lengthOf(rows, 1)
  })

  test('a suspended account cannot sign in', async ({ client, assert }) => {
    await User.create({ email: 'omar@example.com', password, suspendedAt: DateTime.now() })
    const response = await client
      .post('/auth/login')
      .form({ email: 'omar@example.com', password })
      .withCsrfToken()
      .redirects(0)
    response.assertStatus(302)
    assert.notEqual(response.header('location'), '/dashboard')
  })

  test('suspending stops the session and the tokens; restoring brings them back', async ({
    client,
    assert,
  }) => {
    const admin = await User.create({ email: 'boss@example.com', password, role: 'admin' })
    const adminToken = (await User.accessTokens.create(admin)).value!.release()
    const member = await User.create({ email: 'omar@example.com', password })
    const memberToken = (await User.accessTokens.create(member)).value!.release()

    const suspend = await client
      .post(`/api/v1/users/${member.id}/suspension`)
      .bearerToken(adminToken)
      .json({ suspended: true })
    suspend.assertStatus(201)
    await member.refresh()
    assert.isNotNull(member.suspendedAt)

    ;(await client.get('/api/v1/classes').bearerToken(memberToken)).assertStatus(401)
    const page = await client.get('/dashboard').loginAs(member).redirects(0)
    page.assertHeader('location', '/auth/login')

    await client
      .post(`/api/v1/users/${member.id}/suspension`)
      .bearerToken(adminToken)
      .json({ suspended: false })
    ;(await client.get('/api/v1/classes').bearerToken(memberToken)).assertStatus(200)
  })

  test('an owner and your own account cannot be suspended', async ({ client }) => {
    const admin = await User.create({ email: 'boss@example.com', password, role: 'admin' })
    const token = (await User.accessTokens.create(admin)).value!.release()
    const owner = await User.create({ email: 'admin@example.com', password })

    for (const id of [owner.id, admin.id]) {
      const refused = await client
        .post(`/api/v1/users/${id}/suspension`)
        .bearerToken(token)
        .json({ suspended: true })
      refused.assertStatus(409)
    }
  })
})
