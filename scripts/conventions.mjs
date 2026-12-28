/**
 * The rules of AGENTS.md that a machine can check, in about a second: `npm run check` runs them
 * first. Each finding says where it is and what to do instead. A real exception carries a comment
 * on its line or the line above: `conventions-ok: <why>`. A file that is one as a whole says so
 * anywhere in it: `conventions-ok-file: <rule>: <why>`.
 *
 * Add a rule here when the same mistake comes back a second time: a rule that runs is kept, a
 * sentence in a document is forgotten.
 */
import { readFileSync, readdirSync } from 'node:fs'
import { extname, join, relative } from 'node:path'

const root = join(import.meta.dirname, '..')
const findings = []

const walk = (folder) =>
  readdirSync(join(root, folder), { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile() && ['.ts', '.vue'].includes(extname(entry.name)))
    .map((entry) => relative(root, join(entry.parentPath, entry.name)))

const read = (path) => readFileSync(join(root, path), 'utf8')

function report(path, text, index, rule, advice) {
  if (new RegExp(`conventions-ok-file: ${rule}: \\S`).test(text)) return
  const line = text.slice(0, index).split('\n').length
  const lines = text.split('\n')
  if (/conventions-ok: \S/.test(`${lines[line - 2] ?? ''}\n${lines[line - 1]}`)) return
  findings.push({ path, line, rule, advice })
}

/** Everything from the bracket at `start` to the one that closes it. */
function block(text, start) {
  const open = text[start]
  const close = { '{': '}', '(': ')' }[open]
  let depth = 0
  for (let at = start; at < text.length; at++) {
    if (text[at] === open) depth++
    else if (text[at] === close && --depth === 0) return text.slice(start, at + 1)
  }
  return text.slice(start)
}

const hasComment = (code) => /\/\/|\/\*/.test(code)

/** An error that is caught is used (logged, shown, returned) or the code says why it is not. */
function silentCatch(path, text) {
  const advice = 'use the error (logger.warn, recordError, an answer) or say in a comment why not'
  for (const match of text.matchAll(/\bcatch\s*(?:\((\w+)[^)]*\)\s*)?\{/g)) {
    const body = block(text, match.index + match[0].length - 1)
    const used = match[1] && new RegExp(`\\b${match[1]}\\b`).test(body)
    if (!used && !hasComment(body)) report(path, text, match.index, 'silent-catch', advice)
  }
  for (const match of text.matchAll(/\.catch\(\s*\(\s*\)\s*=>/g)) {
    if (!hasComment(block(text, match.index + '.catch'.length)))
      report(path, text, match.index, 'silent-catch', advice)
  }
}

/** Pages use the kit, so every control has the same look, size and focus ring. */
function rawControl(path, text) {
  for (const match of text.matchAll(/<(button|input|select|textarea)\b[^>]*/g)) {
    if (/type="hidden"/.test(match[0])) continue
    const advice = `use the component in inertia/components/ui instead of <${match[1]}>`
    report(path, text, match.index, 'raw-control', advice)
  }
}

/** The kit's fields hold their own value, so a plain `value` or `checked` is shown as empty. */
function initialValue(path, text) {
  for (const match of text.matchAll(/<(Input|Checkbox)\b[^>]*/g)) {
    const [tag, name] = match
    if (name === 'Checkbox' ? !/\s:?checked\b/.test(tag) : !/\s:?value=/.test(tag)) continue
    const advice = name === 'Checkbox' ? ':model-value' : ':default-value'
    report(
      path,
      text,
      match.index,
      'initial-value',
      `give <${name}> its first value with ${advice}`
    )
  }
}

/** An address is a route name, so renaming a route is a type error and not a dead link. */
function handUrl(path, text) {
  const advice = "use the route's name: route=\"…\", urlFor('…') or toRoute('…')"
  const written = [
    /\bhref="\/(?!\/)[^"]*"/g,
    /:href="[`']\/[^"]*"/g,
    /\bfetch\(\s*[`'"]\/[^`'"]*/g,
    /\brouter\.(?:visit|get|post|put|patch|delete)\(\s*[`'"]\/[^`'"]*/g,
    /\bredirect\(\s*[`'"]\/[^`'"]*/g,
    /\.toPath\(\s*[`'"]\/[^`'"]*/g,
  ]
  for (const pattern of written) {
    for (const match of text.matchAll(pattern)) {
      // A file of public/ has no route.
      if (/\.(?:svg|png|webp|ico|js|pdf|txt|xml|webmanifest)["'`]?$/.test(match[0])) continue
      report(path, text, match.index, 'hand-url', advice)
    }
  }
}

/** Arabic reads from the right: only logical sides follow the page's direction. */
function direction(path, text) {
  const physical =
    /(?<=[\s"'`:])-?(?:m[lr]|p[lr]|left|right|border-[lr]|rounded-(?:[lr]|[tb][lr])|scroll-[mp][lr])-(?:\d|\[|px\b|auto\b|full\b|none\b|sm\b|md\b|lg\b|xl\b)[\w./[\]-]*|(?<=[\s"'`:])text-(?:left|right)\b/g
  for (const match of text.matchAll(physical))
    report(path, text, match.index, 'direction', `"${match[0]}": use ms-/me-/ps-/pe-/start-/end-`)
}

/** Deleting asks first; a form that asks for the password already does. */
function deleteAsks(path, text) {
  for (const match of text.matchAll(/\bwindow\.confirm\(/g))
    report(path, text, match.index, 'delete', 'ask with <ConfirmDialog>, not the browser')
  for (const match of text.matchAll(/<Form\b[^>]*\broute="[\w.]*\.destroy"/g)) {
    const end = text.indexOf('</Form>', match.index)
    const form = text.slice(match.index, end)
    if (/route="session\.destroy"/.test(match[0])) continue
    if (!/ConfirmDialog|type="password"/.test(form))
      report(path, text, match.index, 'delete', 'wrap its button in <ConfirmDialog>')
  }
}

/** Repeated work is a scheduled service in compose.yaml: a timer dies with every deploy. */
function timer(path, text) {
  for (const match of text.matchAll(/\bsetInterval\(|from '(?:node-cron|cron|croner)'/g))
    report(path, text, match.index, 'timer', 'use a service with x-rqeim.schedule in compose.yaml')
}

/** `signIn()` stamps the session, which is what lets «sign out other devices» end it. */
function signsIn(path, text) {
  if (path === 'app/services/sessions.ts') return
  for (const match of text.matchAll(/\.use\('web'\)\s*\.login\(/g))
    report(path, text, match.index, 'sign-in', 'use signIn() from #services/sessions')
}

/** An operation that is not in the list has no address, no MCP tool and no test. */
function operations(paths) {
  const index = read('app/operations/index.ts')
  for (const path of paths) {
    const text = read(path)
    for (const match of text.matchAll(/export const (\w+) = operation\(/g)) {
      if (!new RegExp(`\\b${match[1]}\\b`).test(index))
        report(path, text, match.index, 'operation', `add ${match[1]} to app/operations/index.ts`)
    }
  }
}

function flatten(node, prefix = '', out = new Map()) {
  for (const [key, value] of Object.entries(node)) {
    if (value && typeof value === 'object') flatten(value, `${prefix}${key}.`, out)
    else out.set(prefix + key, String(value))
  }
  return out
}

/** Both languages say the same things, and no screen shows a key or a sentence of one language. */
function language(paths) {
  const add = (path, advice) => findings.push({ path, line: 1, rule: 'language', advice })
  const names = (text) =>
    [...text.matchAll(/\{(\w+)/g)]
      .map((match) => match[1])
      .toSorted((a, b) => a.localeCompare(b))
      .join()
  const file = (locale) => `resources/lang/${locale}/app.json`
  const ar = flatten(JSON.parse(read(file('ar'))))
  const en = flatten(JSON.parse(read(file('en'))))
  for (const [key, value] of ar) {
    if (!en.has(key)) add(file('en'), `"${key}" is missing`)
    else if (names(value) !== names(en.get(key)))
      add(file('en'), `"${key}" does not have the same {names} as in Arabic`)
  }
  for (const key of en.keys()) if (!ar.has(key)) add(file('ar'), `"${key}" is missing`)

  for (const path of paths) {
    const text = read(path)
    for (const match of text.matchAll(/\bt\(\s*'((?:app\.)?[\w-]+(?:\.[\w-]+)+)'/g)) {
      const server = !path.startsWith('inertia/')
      if (server && !match[1].startsWith('app.')) continue
      const key = server ? match[1].slice('app.'.length) : match[1]
      if (!ar.has(key))
        report(path, text, match.index, 'language', `"${key}" is in neither language's app.json`)
    }
    const template = text.indexOf('<template>')
    if (!path.endsWith('.vue') || template < 0) continue
    // Same length, so the place stays right.
    const page = text.replace(/<!--[\s\S]*?-->/g, (comment) => comment.replace(/[^\n]/g, ' '))
    for (const match of page.matchAll(/[\u0621-\u064a]{2,}/g)) {
      if (match.index > template)
        report(path, text, match.index, 'language', 'move the text to both app.json files')
    }
  }
}

const server = ['app', 'start'].flatMap(walk)
const client = walk('inertia').filter((path) => !path.startsWith('inertia/components/ui/'))
const kit = walk('inertia/components/ui')

for (const path of [...server, ...client]) {
  const text = read(path)
  silentCatch(path, text)
  if (path !== 'start/routes.ts') handUrl(path, text)
}
for (const path of client) {
  const text = read(path)
  if (/^inertia\/(?:pages|layouts)\//.test(path)) rawControl(path, text)
  deleteAsks(path, text)
  initialValue(path, text)
}
for (const path of [...client, ...kit]) if (path.endsWith('.vue')) direction(path, read(path))
for (const path of server) {
  timer(path, read(path))
  signsIn(path, read(path))
}
operations(walk('app/operations'))
language([...server, ...client])

findings.sort((a, b) => a.path.localeCompare(b.path) || a.line - b.line)
for (const { path, line, rule, advice } of findings)
  console.log(`${path}:${line}  ${rule}: ${advice}`)
if (findings.length) {
  console.log(`\n${findings.length} to fix. The rules and their reasons: AGENTS.md.`)
  process.exitCode = 1
}
