import edge from 'edge.js'
import env from '#start/env'

/** Link previews need absolute URLs (og:image), so the layout gets the app's own origin. */
edge.global('appUrl', env.get('APP_URL').replace(/\/$/, ''))
