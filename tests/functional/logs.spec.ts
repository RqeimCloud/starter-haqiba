import { test } from '@japa/runner'
import User from '#models/user'
import db from '@adonisjs/lucid/services/db'
import testUtils from '@adonisjs/core/services/test_utils'

async function tokenFor(email: string) {
  const user = await User.create({ email, password: 'secret-password' })
  const token = await User.accessTokens.create(user)
  return { user, token: token.value!.release() }
}

test.group('error log and activity log', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  test('an agent that sends a wrong input leaves a warning to read', async ({ client, assert }) => {
    const { token } = await tokenFor('agent@example.com')
    await client.post('/api/v1/classes').bearerToken(token).json({})
    await client.post('/api/v1/classes').bearerToken(token).json({})

    const row = await db.from('error_logs').where('source', 'api').firstOrFail()
    assert.equal(row.level, 'warning')
    assert.equal(row.message, 'invalid input for create_class: name')
    assert.equal(row.count, 2)
  })

  test('a browser error is recorded without the visitor’s email', async ({ client, assert }) => {
    const response = await client
      .post('/client-errors')
      .json({
        kind: 'vue',
        message: 'Cannot read properties of undefined (sara@example.com)',
        url: '/dashboard?q=secret',
      })
      .withCsrfToken()
    response.assertStatus(204)

    const row = await db.from('error_logs').where('source', 'client').firstOrFail()
    assert.equal(row.message, 'vue: Cannot read properties of undefined (<email>)')
    assert.equal(row.url, '/dashboard')
  })

  test('a write through the API names its door in the activity log', async ({ client, assert }) => {
    const { user, token } = await tokenFor('writer@example.com')
    const created = await client.post('/api/v1/classes').bearerToken(token).json({ name: 'hi' })

    const row = await db.from('activity_logs').where('user_id', user.id).firstOrFail()
    assert.equal(row.door, 'api')
    assert.equal(row.action, 'create_class')
    assert.equal(row.subject, String(created.body().data.id))
  })

  test('admin tools exist for admins only', async ({ client, assert }) => {
    const member = await tokenFor('member@example.com')
    const admin = await tokenFor('admin@example.com')

    ;(await client.get('/api/v1/errors').bearerToken(member.token)).assertStatus(404)
    const listed = await client.get('/api/v1/errors').bearerToken(admin.token)
    listed.assertStatus(200)
    assert.isArray(listed.body().data)
  })

  test('a resolved error that happens again opens again', async ({ client, assert }) => {
    const admin = await tokenFor('admin@example.com')
    const report = () =>
      client.post('/client-errors').json({ kind: 'error', message: 'boom' }).withCsrfToken()

    await report()
    const row = await db.from('error_logs').where('source', 'client').firstOrFail()
    const resolved = await client
      .post(`/api/v1/errors/${row.id}/resolve`)
      .bearerToken(admin.token)
      .json({})
    resolved.assertStatus(201)
    assert.isNotNull((await db.from('error_logs').where('id', row.id).firstOrFail()).resolved_at)

    await report()
    assert.isNull((await db.from('error_logs').where('id', row.id).firstOrFail()).resolved_at)
  })
})
