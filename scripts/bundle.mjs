/**
 * Gathers the packages the web server loads into a few files, after `node ace build` and only in
 * the production image (Dockerfile). A start opens every file it loads, and on the machine that
 * runs the app each one is a slow read: about 1,300 files from node_modules took half a minute.
 *
 * It writes build/server/, a second root for the web server alone. Each of the app's own files
 * keeps its path there, so the framework finds config/ and database/migrations/, and a stack trace
 * still names app/services/jobs.js. `node ace …` keeps running from build/ with node_modules,
 * because its commands look for their files beside themselves.
 */
import { globSync, symlinkSync } from 'node:fs'
import { join } from 'node:path'
import { rolldown } from 'vite/rolldown'

const build = join(import.meta.dirname, '../build')

/**
 * Stay in node_modules: packages that open files or binaries of their own by path, and the
 * development tools the framework imports only outside production. Add a package here when the
 * published app says it cannot find a file that belongs to that package.
 */
const EXTERNAL = [
  'better-sqlite3',
  'sharp',
  'pino',
  'youch',
  'vite',
  'typescript',
  '@adonisjs/assembler',
]

const files = globSync(
  ['adonisrc.js', '{app,config,start,.adonisjs}/**/*.js', 'bin/server.js', 'database/**/*.js'],
  { cwd: build }
)

const bundle = await rolldown({
  cwd: build,
  platform: 'node',
  input: Object.fromEntries(files.map((file) => [file.replace(/\.js$/, ''), `./${file}`])),
  external: (id) => EXTERNAL.some((name) => id === name || id.startsWith(`${name}/`)),
  // Drivers a package offers and this app does not install (MySQL, Redis…) stay unresolved.
  onLog(level, log, handle) {
    if (log.code !== 'UNRESOLVED_IMPORT' || !log.id?.includes('node_modules')) handle(level, log)
  },
})
await bundle.write({
  dir: 'server',
  entryFileNames: '[name].js',
  chunkFileNames: 'packages/[name]-[hash].js',
  // Lucid names a model's table after its class.
  keepNames: true,
})
await bundle.close()

for (const shared of ['public', 'resources', 'storage']) {
  symlinkSync(`../${shared}`, join(build, 'server', shared))
}
