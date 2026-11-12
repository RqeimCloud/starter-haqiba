import { computed } from 'vue'
import { usePage } from '@inertiajs/vue3'
import ar from '@lang/ar/app.json'
import en from '@lang/en/app.json'

/**
 * The same resources/lang/<locale>/app.json the server reads, so every string is written once.
 * The server decides the language (cookie, then Accept-Language) and shares it as `locale`.
 */
const messages = { ar, en }
export type Locale = keyof typeof messages

function lookup(locale: Locale, key: string): string {
  const value = key
    .split('.')
    .reduce<unknown>(
      (node, part) => (node as Record<string, unknown> | undefined)?.[part],
      messages[locale]
    )
  return typeof value === 'string' ? value : key
}

export function translate(locale: Locale, key: string, data: Record<string, string | number> = {}) {
  return lookup(locale, key).replace(/\{(\w+)\}/g, (_, name: string) => String(data[name] ?? ''))
}

export const directionOf = (locale: Locale) => (locale === 'ar' ? 'rtl' : 'ltr')

export function useI18n() {
  const page = usePage()
  const locale = computed(() => page.props.locale)
  return {
    locale,
    dir: computed(() => directionOf(locale.value)),
    t: (key: string, data?: Record<string, string | number>) => translate(locale.value, key, data),
    date: (iso: string | null) =>
      iso
        ? new Intl.DateTimeFormat(locale.value === 'ar' ? 'ar-SA-u-nu-latn' : 'en', {
            dateStyle: 'medium',
          }).format(new Date(iso))
        : '',
  }
}
