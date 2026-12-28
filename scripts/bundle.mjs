/**
 * Gathers the framework's packages into a few files, after `node ace build` and only in the
 * production image (Dockerfile). A start opens every file it loads, and on the machine that runs
 * the app each one is a slow read: 1,300 files from node_modules take most of a start.
 *
 * It writes build/server/, a second root for the web server alone. Each of the app's own files
 * keeps its path there, so the framework finds config/ and database/migrations/, and a stack trace
 * still names app/services/jobs.js. `node ace …` keeps running from build/ with node_modules,
 * because its commands look for their files beside themselves.
 */
import { globSync, readFileSync, symlinkSync } from 'node:fs'
import { join, sep } from 'node:path'
import { rolldown } from 'vite/rolldown'

const root = join(import.meta.dirname, '..')
const build = join(root, 'build')
const manifest = (folder) => JSON.parse(readFileSync(join(folder, 'package.json'), 'utf8'))

/** Large packages of this template, known to work from a bundle. */
const BUNDLED = [
  '@aws-sdk/client-s3',
  '@aws-sdk/s3-request-presigner',
  '@modelcontextprotocol/sdk',
  '@vinejs/vine',
  'edge.js',
  'luxon',
  'reflect-metadata',
]

/**
 * Loaded by the framework, not by the app: these pick a file of their own by name while running,
 * or are development tools that production never imports.
 */
const UNBUNDLED = [
  '@adonisjs/assembler',
  'knex-dynamic-connection',
  'pino',
  'typescript',
  'vite',
  'youch',
]

/** A package built on the framework must share its one running copy, so it is bundled with it. */
const usesFramework = (name) => {
  const { dependencies, peerDependencies } = manifest(join(root, 'node_modules', name))
  return name === '@adonisjs/core' || '@adonisjs/core' in { ...dependencies, ...peerDependencies }
}

/** A package added to the app later stays in node_modules, where any package works. */
const external = [
  ...UNBUNDLED,
  ...Object.keys(manifest(root).dependencies).filter(
    (name) => !BUNDLED.includes(name) && !usesFramework(name)
  ),
]

const files = globSync(
  ['adonisrc.js', '{app,config,start,.adonisjs}/**/*.js', 'bin/server.js', 'database/**/*.js'],
  { cwd: build }
)

const bundle = await rolldown({
  cwd: build,
  platform: 'node',
  input: Object.fromEntries(files.map((file) => [file.replace(/\.js$/, ''), `./${file}`])),
  plugins: [
    {
      name: 'external-packages',
      async resolveId(source, importer) {
        const name = external.find((name) => source === name || source.startsWith(`${name}/`))
        if (!name) return null
        // Another package's own older copy is not the app's: it is bundled with that package.
        const found = await this.resolve(source, importer, { skipSelf: true })
        const own = join(root, 'node_modules', name) + sep
        return found && !found.id.startsWith(own) ? found : { id: source, external: true }
      },
    },
  ],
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
