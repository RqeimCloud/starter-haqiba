import { relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import app from '@adonisjs/core/services/app'
import edge from 'edge.js'
import env from '#start/env'

/** Link previews need absolute URLs (og:image), so the layout gets the app's own origin. */
edge.global('appUrl', env.get('APP_URL').replace(/\/$/, ''))

/**
 * Development only: every HTML tag of an Edge view carries data-insp-path="file:line:column", as
 * the Vue elements do (vite.config.ts), so Rqeim Agent's live preview can tell the agent which
 * view an element (or its layout) is written in. Comments, `{{ }}` and script/style bodies are
 * left alone; the mark is added on the tag's own line, so error lines do not move.
 */
// Same length as the text, so positions in the blanked copy are positions in the source.
const blank = (part: string) => part.replace(/[^\n]/g, ' ')

if (app.inDev) {
  const root = fileURLToPath(app.appRoot)
  const SKIP = [
    /{{--[\s\S]*?--}}/g,
    /<!--[\s\S]*?-->/g,
    /{{{?[\s\S]*?}}}?/g,
    /(<(script|style|textarea)\b[^>]*>)[\s\S]*?(?=<\/\2>)/gi,
  ]
  edge.processor.process('raw', ({ raw, path }) => {
    const file = relative(root, path)
    // The app's own views only; packages' templates stay as they are.
    if (!path.endsWith('.edge') || file.startsWith('..') || file.includes('node_modules')) return
    let scan = raw
    for (const pattern of SKIP)
      scan = scan.replace(pattern, (match, open?: string) =>
        typeof open === 'string' && open.startsWith('<')
          ? open + blank(match.slice(open.length))
          : blank(match)
      )
    const tags = [...scan.matchAll(/<([a-zA-Z][\w-]*)(?=[\s/>])/g)]
    let out = raw
    for (const tag of tags.toReversed()) {
      const end = tag.index + tag[0].length
      const before = raw.slice(0, tag.index).split('\n')
      const mark = ` data-insp-path="${file}:${before.length}:${before.at(-1)!.length + 1}"`
      out = out.slice(0, end) + mark + out.slice(end)
    }
    return out
  })
}
