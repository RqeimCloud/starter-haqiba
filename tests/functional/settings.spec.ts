import { test } from '@japa/runner'
import SchoolClass from '#models/school_class'
import User from '#models/user'
import hash from '@adonisjs/core/services/hash'
import testUtils from '@adonisjs/core/services/test_utils'

const owner = () => User.create({ email: 'owner@example.com', password: 'old-password' })

test.group('account settings', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  test('a wrong current password changes nothing', async ({ client, assert }) => {
    const user = await owner()
    await client
      .post('/dashboard/settings/password')
      .form({
        currentPassword: 'wrong',
        password: 'new-password',
        passwordConfirmation: 'new-password',
      })
      .withCsrfToken()
      .loginAs(user)
      .redirects(0)
    await user.refresh()
    assert.isTrue(await hash.verify(user.password, 'old-password'))
  })

  test('the password changes with the current one', async ({ client, assert }) => {
    const user = await owner()
    await client
      .post('/dashboard/settings/password')
      .form({
        currentPassword: 'old-password',
        password: 'new-password',
        passwordConfirmation: 'new-password',
      })
      .withCsrfToken()
      .loginAs(user)
      .redirects(0)
    await user.refresh()
    assert.isTrue(await hash.verify(user.password, 'new-password'))
  })

  test('a new email is used at once and must be confirmed again', async ({ client, assert }) => {
    const user = await owner()
    await client
      .post('/dashboard/settings/email')
      .form({ email: 'new@example.com', currentPassword: 'old-password' })
      .withCsrfToken()
      .loginAs(user)
      .redirects(0)
    await user.refresh()
    assert.equal(user.email, 'new@example.com')
    assert.isNull(user.emailVerifiedAt)
  })

  test('the export holds the account and its classes', async ({ client, assert }) => {
    const user = await owner()
    await SchoolClass.create({ userId: user.id, name: 'mine' })
    const response = await client.get('/dashboard/settings/export').loginAs(user)
    response.assertStatus(200)
    const data = JSON.parse(response.text())
    assert.equal(data.account.email, 'owner@example.com')
    assert.deepEqual(
      data.classes.map((item: { name: string }) => item.name),
      ['mine']
    )
  })

  test('deleting the account removes it and its rows', async ({ client, assert }) => {
    const user = await owner()
    await SchoolClass.create({ userId: user.id, name: 'mine' })
    const response = await client
      .delete('/dashboard/settings')
      .form({ currentPassword: 'old-password' })
      .withCsrfToken()
      .loginAs(user)
      .redirects(0)
    response.assertHeader('location', '/')
    assert.isNull(await User.find(user.id))
    assert.isNull(await SchoolClass.findBy('userId', user.id))
  })

  test('every response carries the security headers', async ({ client }) => {
    const response = await client.get('/')
    response.assertHeader('referrer-policy', 'strict-origin-when-cross-origin')
    response.assertHeader('cross-origin-opener-policy', 'same-origin')
  })
})
