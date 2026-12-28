/**
 * Everything to run before publishing, in one command: `npm run check`. It runs every part even
 * when one fails, so one run shows all there is to fix, and prints only what failed.
 */
import { spawnSync } from 'node:child_process'
import { readFileSync, readdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
process.chdir(root)

const run = (command, ...args) => {
  const result = spawnSync(command, args, { encoding: 'utf8', env: { ...process.env, CI: '1' } })
  const output = `${result.stdout ?? ''}${result.stderr ?? ''}${result.error ?? ''}`.trim()
  return { ok: result.status === 0, output }
}
const local = (name) => join('node_modules', '.bin', name)

/** What `node ace codegen` writes; the production build reads it as it is committed. */
const generated = () =>
  readdirSync('.adonisjs', { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name))
    .toSorted()
    .map((path) => `${path}\n${readFileSync(path, 'utf8')}`)
    .join('\n')

const parts = {
  'conventions': () => run('node', 'scripts/conventions.mjs'),
  'generated files': () => {
    const before = generated()
    const result = run('node', 'ace', 'codegen')
    if (!result.ok || generated() === before) return result
    return { ok: false, output: 'They were old and are written again: commit .adonisjs/.' }
  },
  'types (server)': () => run(local('tsc'), '--noEmit'),
  'types (pages)': () => run(local('vue-tsc'), '--noEmit', '--project', 'inertia/tsconfig.json'),
  'lint': () => run(local('vp'), 'lint'),
  'format': () => run(local('vp'), 'fmt', '--check'),
  'tests': () => {
    // A run that was stopped half way leaves its database behind.
    for (const end of ['', '-shm', '-wal']) rmSync(`tmp/test.sqlite${end}`, { force: true })
    return run('node', 'ace', 'test')
  },
}

let failed = 0
for (const [name, part] of Object.entries(parts)) {
  const started = Date.now()
  const { ok, output } = part()
  console.log(`${ok ? 'ok    ' : 'FAILED'} ${name} (${Math.round((Date.now() - started) / 1000)}s)`)
  if (ok) continue
  failed++
  console.log(output.split('\n').slice(-60).join('\n').replace(/^/gm, '    '))
}
console.log(failed ? `\n${failed} to fix, then run it again.` : '\nReady to publish.')
process.exitCode = failed ? 1 : 0
