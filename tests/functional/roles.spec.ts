import { test } from '@japa/runner'
import User from '#models/user'
import db from '@adonisjs/lucid/services/db'
import testUtils from '@adonisjs/core/services/test_utils'
import { recordError } from '#services/error_log'

/** admin@example.com is the one owner in tests (bin/test.ts). */
async function tokenFor(email: string, role = 'member') {
  const user = await User.create({ email, password: 'secret-password', role })
  const token = await User.accessTokens.create(user)
  return { user, token: token.value!.release() }
}

test.group('roles and permissions', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  test('support reads the errors but cannot change roles', async ({ client }) => {
    const { token } = await tokenFor('support@example.com', 'support')
    const { user: member } = await tokenFor('member@example.com')
    ;(await client.get('/api/v1/errors').bearerToken(token)).assertStatus(200)
    const refused = await client
      .post(`/api/v1/users/${member.id}/role`)
      .bearerToken(token)
      .json({ role: 'admin' })
    refused.assertStatus(404)
  })

  test('a member has no admin page and no admin tools', async ({ client }) => {
    const { user, token } = await tokenFor('member@example.com')
    ;(await client.get('/admin').loginAs(user)).assertStatus(404)
    ;(await client.get('/api/v1/users').bearerToken(token)).assertStatus(404)
  })

  test('an admin gives a role; an owner keeps theirs', async ({ client, assert }) => {
    const { token } = await tokenFor('boss@example.com', 'admin')
    const { user: member } = await tokenFor('member@example.com')
    const { user: owner } = await tokenFor('admin@example.com')

    await client
      .post(`/api/v1/users/${member.id}/role`)
      .bearerToken(token)
      .json({ role: 'support' })
    await member.refresh()
    assert.equal(member.role, 'support')

    const refused = await client
      .post(`/api/v1/users/${owner.id}/role`)
      .bearerToken(token)
      .json({ role: 'member' })
    refused.assertStatus(409)
  })

  test('list_users finds a user by part of the email', async ({ client, assert }) => {
    const { token } = await tokenFor('boss@example.com', 'admin')
    await tokenFor('sara.k@example.com')
    const response = await client.get('/api/v1/users?search=sara').bearerToken(token)
    assert.deepEqual(
      response.body().data.users.map((user: { email: string }) => user.email),
      ['sara.k@example.com']
    )
  })

  test('an error reference finds its error', async ({ client, assert }) => {
    const { token } = await tokenFor('boss@example.com', 'admin')
    const reference = await recordError({ source: 'server', message: 'boom' })
    assert.match(reference!, /^[\dA-F]{8}$/)
    await db.from('error_logs').update({ resolved_at: new Date() })

    const response = await client.get(`/api/v1/errors?reference=${reference}`).bearerToken(token)
    assert.deepEqual(
      response.body().data.map((row: { reference: string }) => row.reference),
      [reference]
    )
  })
})
