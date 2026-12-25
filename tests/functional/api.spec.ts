import { test } from '@japa/runner'
import User from '#models/user'
import SchoolClass from '#models/school_class'
import Student from '#models/student'
import testUtils from '@adonisjs/core/services/test_utils'

async function tokenFor(email: string) {
  const user = await User.create({ email, password: 'secret-password' })
  const token = await User.accessTokens.create(user)
  return { user, token: token.value!.release() }
}

test.group('/api/v1', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  test('refuses a request without a token', async ({ client }) => {
    const response = await client.get('/api/v1/classes')
    response.assertStatus(401)
  })

  test('creates and lists classes with a bearer token', async ({ client }) => {
    const { token } = await tokenFor('api@example.com')

    const created = await client.post('/api/v1/classes').bearerToken(token).json({ name: '3/2' })
    created.assertStatus(201)
    created.assertBodyContains({ data: { name: '3/2' } })

    const listed = await client.get('/api/v1/classes').bearerToken(token)
    listed.assertStatus(200)
    listed.assertBodyContains({ data: [{ name: '3/2', students: 0 }] })
  })

  test('answers input that does not match the schema with 422', async ({ client }) => {
    const { token } = await tokenFor('invalid@example.com')
    const response = await client.post('/api/v1/classes').bearerToken(token).json({ name: '' })
    response.assertStatus(422)
    response.assertBodyContains({ error: { code: 'invalid' } })
  })

  test("never reaches another user's student", async ({ client, assert }) => {
    const owner = await User.create({ email: 'owner@example.com', password: 'secret-password' })
    const schoolClass = await SchoolClass.create({ userId: owner.id, name: 'Mine' })
    const student = await Student.create({
      userId: owner.id,
      classId: schoolClass.id,
      fullName: 'Private',
      code: 'PRIVATE1',
    })
    const { token } = await tokenFor('other@example.com')

    const found = await client.get('/api/v1/students/by-code/PRIVATE1').bearerToken(token)
    found.assertStatus(404)
    const awarded = await client
      .post(`/api/v1/students/${student.id}/points`)
      .bearerToken(token)
      .json({ delta: 5 })
    awarded.assertStatus(404)
    assert.equal((await Student.findOrFail(student.id)).points, 0)
  })

  test('publishes its OpenAPI document without a token', async ({ client }) => {
    const response = await client.get('/api/v1/openapi.json')
    response.assertStatus(200)
    response.assertBodyContains({ openapi: '3.1.0' })
  })
})

/** The stateless transport answers each call as one server-sent event. */
async function call(client: any, token: string, method: string, params: object) {
  const response = await client
    .post('/mcp')
    .bearerToken(token)
    .header('accept', 'application/json, text/event-stream')
    .json({ jsonrpc: '2.0', id: 1, method, params })
  response.assertStatus(200)
  const data = response
    .text()
    .split('\n')
    .find((line: string) => line.startsWith('data:'))
  return JSON.parse(data!.slice('data:'.length)).result
}

test.group('/mcp', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  test('lists the operations as tools and runs one', async ({ client, assert }) => {
    const { user, token } = await tokenFor('mcp@example.com')

    const { tools } = await call(client, token, 'tools/list', {})
    assert.includeMembers(
      tools.map((tool: { name: string }) => tool.name),
      ['list_classes', 'create_class', 'award_points']
    )

    const result = await call(client, token, 'tools/call', {
      name: 'create_class',
      arguments: { name: 'From an agent' },
    })
    assert.notOk(result.isError)
    assert.isNotNull(await SchoolClass.findBy({ userId: user.id, name: 'From an agent' }))
  })

  test('answers an unknown tool with an error, not a guess', async ({ client, assert }) => {
    const { token } = await tokenFor('unknown@example.com')
    const result = await call(client, token, 'tools/call', { name: 'drop_database' })
    assert.isTrue(result.isError)
  })
})
