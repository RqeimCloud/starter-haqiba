import { test } from '@japa/runner'
import User from '#models/user'
import Reason from '#models/reason'
import testUtils from '@adonisjs/core/services/test_utils'

async function teacher(email: string) {
  const user = await User.create({ email, password: 'secret-password' })
  const token = (await User.accessTokens.create(user)).value!.release()
  return { user, token }
}

test.group('classroom', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  test('a card is scanned, points are given and taken back', async ({ client, assert }) => {
    const { token } = await teacher('teacher@example.com')
    const schoolClass = (
      await client.post('/api/v1/classes').bearerToken(token).json({ name: '3/2' })
    ).body().data
    const imported = await client
      .post(`/api/v1/classes/${schoolClass.id}/students`)
      .bearerToken(token)
      .json({ text: 'Sara Ahmed, 12\nOmar Ali\tX\n\nx' })
    imported.assertBodyContains({ data: { added: 2 } })

    const listed = (await client.get('/api/v1/students').bearerToken(token)).body().data
    const sara = listed.items.find((item: { fullName: string }) => item.fullName === 'Sara Ahmed')
    assert.equal(sara.studentNo, '12')
    assert.match(sara.code, /^[A-Z2-9]{8}$/)

    const found = await client
      .get(`/api/v1/students/by-code/${sara.code.toLowerCase()}`)
      .bearerToken(token)
    found.assertBodyContains({ data: { id: sara.id, className: '3/2' } })

    const reason = (
      await client.post('/api/v1/reasons').bearerToken(token).json({ label: 'Answer', delta: 3 })
    ).body().data
    const awarded = await client
      .post(`/api/v1/students/${sara.id}/points`)
      .bearerToken(token)
      .json({ reasonId: reason.id })
    awarded.assertBodyContains({ data: { points: 3, entry: { reasonLabel: 'Answer', delta: 3 } } })

    const board = (await client.get('/api/v1/overview').bearerToken(token)).body().data
    assert.equal(board.points, 3)
    assert.equal(board.leaders[0].id, sara.id)

    const undone = await client
      .delete(`/api/v1/points/${awarded.body().data.entry.id}`)
      .bearerToken(token)
    undone.assertBodyContains({ data: { points: 0 } })
  })

  test('a reason that moves no points is refused', async ({ client }) => {
    const { token } = await teacher('zero@example.com')
    const response = await client
      .post('/api/v1/reasons')
      .bearerToken(token)
      .json({ label: 'Nothing', delta: 0 })
    response.assertStatus(409)
  })

  test('a new account starts with the reasons, in its language', async ({ client, assert }) => {
    // The app is installed: with no account at all every door leads to /setup.
    await User.create({ email: 'owner@example.com', password: 'secret-password' })
    await client
      .post('/auth/signup')
      .header('accept-language', 'ar')
      .form({
        fullName: 'معلمة',
        email: 'new-teacher@example.com',
        password: 'secret-password',
        passwordConfirmation: 'secret-password',
      })
      .withCsrfToken()
      .redirects(0)
    const user = await User.findByOrFail('email', 'new-teacher@example.com')
    const reasons = await Reason.query().where('userId', user.id).orderBy('sortOrder')
    assert.lengthOf(reasons, 9)
    assert.equal(reasons[0]!.label, 'مشاركة فعّالة')
  })
})
