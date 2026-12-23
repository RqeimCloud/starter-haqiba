import { test } from '@japa/runner'
import User from '#models/user'
import Upload from '#models/upload'
import db from '@adonisjs/lucid/services/db'
import hash from '@adonisjs/core/services/hash'
import testUtils from '@adonisjs/core/services/test_utils'
import { runOne, dispatch } from '#services/jobs'
import { accountLinkFor } from '#services/account_links'

/** The path and query of a signed link, as the test client requests it. */
const pathOf = (url: string) => {
  const parsed = new URL(url)
  return `${parsed.pathname}${parsed.search}`
}

test.group('accounts, files and jobs', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  test('a reset link changes the password once, then dies', async ({ client, assert }) => {
    const user = await User.create({ email: 'reset@example.com', password: 'old-password' })
    const link = pathOf(accountLinkFor(user, 'reset'))
    const body = { password: 'new-password', passwordConfirmation: 'new-password' }

    const first = await client.post(link).form(body).withCsrfToken().redirects(0)
    first.assertStatus(302)
    first.assertHeader('location', '/dashboard')
    await user.refresh()
    assert.isTrue(await hash.verify(user.password, 'new-password'))

    const again = await client.post(link).form(body).withCsrfToken().redirects(0)
    again.assertHeader('location', '/auth/forgot-password')
  })

  test('a forged reset link is refused', async ({ client }) => {
    const user = await User.create({ email: 'forged@example.com', password: 'old-password' })
    const response = await client.get(`/auth/reset-password/${user.id}?v=x`).redirects(0)
    response.assertHeader('location', '/auth/forgot-password')
  })

  test('a mistake in the reset form returns to the signed link', async ({ client }) => {
    const user = await User.create({ email: 'typo@example.com', password: 'old-password' })
    const link = accountLinkFor(user, 'reset')
    const response = await client
      .post(pathOf(link))
      .header('host', new URL(link).host)
      .header('referer', link)
      .form({ password: 'new-password', passwordConfirmation: 'another-one' })
      .withCsrfToken()
      .redirects(0)
    response.assertHeader('location', pathOf(link))
  })

  test('a confirmation link confirms the email', async ({ client, assert }) => {
    const user = await User.create({ email: 'verify@example.com', password: 'secret-password' })
    const response = await client.get(pathOf(accountLinkFor(user, 'verify'))).redirects(0)
    response.assertHeader('location', '/auth/login')
    await user.refresh()
    assert.isNotNull(user.emailVerifiedAt)
  })

  test("another user's file answers 404", async ({ client }) => {
    const owner = await User.create({ email: 'owner@example.com', password: 'secret-password' })
    const other = await User.create({ email: 'other@example.com', password: 'secret-password' })
    const file = await Upload.create({
      userId: owner.id,
      name: 'a.pdf',
      storedName: 'a.pdf',
      mime: 'application/pdf',
      size: 1,
    })
    const response = await client.get(`/dashboard/files/${file.id}`).loginAs(other)
    response.assertStatus(404)
  })

  test('a failing job is kept and retried later, not lost', async ({ assert }) => {
    // No WhatsApp in tests, so the job fails on purpose.
    await dispatch('send_whatsapp', { phone: '966500000000', message: 'hi' })
    assert.isTrue(await runOne())

    const row = await db.from('jobs').where('name', 'send_whatsapp').firstOrFail()
    assert.equal(row.attempts, 1)
    assert.isNull(row.failed_at)
    assert.isNotNull(row.last_error)
    assert.isAbove(new Date(row.run_at).getTime(), Date.now())
  })
})
