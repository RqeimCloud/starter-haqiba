import app from '@adonisjs/core/services/app'
import { defineConfig, formatters, loaders } from '@adonisjs/i18n'

/**
 * Arabic first, English second. Strings live in resources/lang/<locale>/*.json; the client
 * imports the same app.json files, so each string is written once.
 */
const i18nConfig = defineConfig({
  defaultLocale: 'ar',
  supportedLocales: ['ar', 'en'],
  formatter: formatters.icu(),
  loaders: [loaders.fs({ location: app.languageFilesPath() })],
})

export default i18nConfig
