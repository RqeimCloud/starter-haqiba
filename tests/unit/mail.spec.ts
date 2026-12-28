import { test } from '@japa/runner'
import { letter, linkEmail } from '#services/mail'
import i18nManager from '@adonisjs/i18n/services/main'

test.group('letter', () => {
  test('says the same as text and as HTML, in the reader’s direction', ({ assert }) => {
    const mail = letter(i18nManager.locale('ar'), {
      subject: 'فاتورتك',
      body: ['السلام عليكم', 'فاتورتك جاهزة.'],
      action: { label: 'افتحها', url: 'https://example.com/i?a=1&b=2' },
    })
    assert.equal(mail.text, 'السلام عليكم\n\nفاتورتك جاهزة.\n\nhttps://example.com/i?a=1&b=2')
    assert.include(mail.html, 'dir="rtl"')
    assert.include(mail.html, 'https://example.com/i?a=1&#38;b=2')
    assert.include(mail.html, 'prefers-color-scheme: dark')
  })

  test('never lets a value into the email as HTML', ({ assert }) => {
    const mail = letter(i18nManager.locale('en'), { subject: '<b>', body: ['<img src=x>'] })
    assert.notInclude(mail.html, '<img')
    assert.notInclude(mail.html, '<b>')
  })

  test('the account’s emails have their words in both languages', ({ assert }) => {
    for (const locale of ['ar', 'en']) {
      for (const kind of ['reset', 'verify'] as const) {
        const mail = linkEmail(i18nManager.locale(locale), kind, 'https://example.com/x')
        assert.include(mail.text, 'https://example.com/x')
        assert.notInclude(mail.subject + mail.text, 'app.mail')
      }
    }
  })
})
