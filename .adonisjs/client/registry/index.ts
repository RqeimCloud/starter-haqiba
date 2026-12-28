/* eslint-disable prettier/prettier */
import type { AdonisEndpoint } from '@tuyau/core/types'
import type { Registry } from './schema.d.ts'
import type { ApiDefinition } from './tree.d.ts'

export type { Route, Path } from './schema.d.ts'

const placeholder: any = {}

const routes = {
  'drive.media.serve': {
    methods: ["GET","HEAD"],
    pattern: '/media/*',
    tokens: [[0,"media"],[2,"*"]],
    types: placeholder as Registry['drive.media.serve']['types'],
  },
  'setup': {
    methods: ["GET","HEAD"],
    pattern: '/setup',
    tokens: [[0,"setup"]],
    types: placeholder as Registry['setup']['types'],
  },
  'setup.store': {
    methods: ["POST"],
    pattern: '/setup',
    tokens: [[0,"setup"]],
    types: placeholder as Registry['setup.store']['types'],
  },
  'home': {
    methods: ["GET","HEAD"],
    pattern: '/',
    tokens: [[0,"/"]],
    types: placeholder as Registry['home']['types'],
  },
  'privacy': {
    methods: ["GET","HEAD"],
    pattern: '/privacy',
    tokens: [[0,"privacy"]],
    types: placeholder as Registry['privacy']['types'],
  },
  'terms': {
    methods: ["GET","HEAD"],
    pattern: '/terms',
    tokens: [[0,"terms"]],
    types: placeholder as Registry['terms']['types'],
  },
  'robots': {
    methods: ["GET","HEAD"],
    pattern: '/robots.txt',
    tokens: [[0,"robots.txt"]],
    types: placeholder as Registry['robots']['types'],
  },
  'sitemap': {
    methods: ["GET","HEAD"],
    pattern: '/sitemap.xml',
    tokens: [[0,"sitemap.xml"]],
    types: placeholder as Registry['sitemap']['types'],
  },
  'manifest': {
    methods: ["GET","HEAD"],
    pattern: '/manifest.webmanifest',
    tokens: [[0,"manifest.webmanifest"]],
    types: placeholder as Registry['manifest']['types'],
  },
  'health': {
    methods: ["GET","HEAD"],
    pattern: '/health',
    tokens: [[0,"health"]],
    types: placeholder as Registry['health']['types'],
  },
  'locale.update': {
    methods: ["GET","HEAD"],
    pattern: '/locale/:locale',
    tokens: [[0,"locale"],[1,"locale"]],
    types: placeholder as Registry['locale.update']['types'],
  },
  'reports.client': {
    methods: ["POST"],
    pattern: '/client-errors',
    tokens: [[0,"client-errors"]],
    types: placeholder as Registry['reports.client']['types'],
  },
  'reports.csp': {
    methods: ["POST"],
    pattern: '/csp-report',
    tokens: [[0,"csp-report"]],
    types: placeholder as Registry['reports.csp']['types'],
  },
  'session.create': {
    methods: ["GET","HEAD"],
    pattern: '/auth/login',
    tokens: [[0,"auth"],[0,"login"]],
    types: placeholder as Registry['session.create']['types'],
  },
  'session.store': {
    methods: ["POST"],
    pattern: '/auth/login',
    tokens: [[0,"auth"],[0,"login"]],
    types: placeholder as Registry['session.store']['types'],
  },
  'new_account.create': {
    methods: ["GET","HEAD"],
    pattern: '/auth/signup',
    tokens: [[0,"auth"],[0,"signup"]],
    types: placeholder as Registry['new_account.create']['types'],
  },
  'new_account.store': {
    methods: ["POST"],
    pattern: '/auth/signup',
    tokens: [[0,"auth"],[0,"signup"]],
    types: placeholder as Registry['new_account.store']['types'],
  },
  'password_reset.create': {
    methods: ["GET","HEAD"],
    pattern: '/auth/forgot-password',
    tokens: [[0,"auth"],[0,"forgot-password"]],
    types: placeholder as Registry['password_reset.create']['types'],
  },
  'password_reset.store': {
    methods: ["POST"],
    pattern: '/auth/forgot-password',
    tokens: [[0,"auth"],[0,"forgot-password"]],
    types: placeholder as Registry['password_reset.store']['types'],
  },
  'password_reset.edit': {
    methods: ["GET","HEAD"],
    pattern: '/auth/reset-password/:id',
    tokens: [[0,"auth"],[0,"reset-password"],[1,"id"]],
    types: placeholder as Registry['password_reset.edit']['types'],
  },
  'password_reset.update': {
    methods: ["POST"],
    pattern: '/auth/reset-password/:id',
    tokens: [[0,"auth"],[0,"reset-password"],[1,"id"]],
    types: placeholder as Registry['password_reset.update']['types'],
  },
  'session.destroy': {
    methods: ["POST"],
    pattern: '/auth/logout',
    tokens: [[0,"auth"],[0,"logout"]],
    types: placeholder as Registry['session.destroy']['types'],
  },
  'email_verification.show': {
    methods: ["GET","HEAD"],
    pattern: '/auth/verify-email/:id',
    tokens: [[0,"auth"],[0,"verify-email"],[1,"id"]],
    types: placeholder as Registry['email_verification.show']['types'],
  },
  'dashboard': {
    methods: ["GET","HEAD"],
    pattern: '/dashboard',
    tokens: [[0,"dashboard"]],
    types: placeholder as Registry['dashboard']['types'],
  },
  'dashboard.store': {
    methods: ["POST"],
    pattern: '/dashboard/notes',
    tokens: [[0,"dashboard"],[0,"notes"]],
    types: placeholder as Registry['dashboard.store']['types'],
  },
  'dashboard.destroy': {
    methods: ["DELETE"],
    pattern: '/dashboard/notes/:id',
    tokens: [[0,"dashboard"],[0,"notes"],[1,"id"]],
    types: placeholder as Registry['dashboard.destroy']['types'],
  },
  'tokens.index': {
    methods: ["GET","HEAD"],
    pattern: '/dashboard/tokens',
    tokens: [[0,"dashboard"],[0,"tokens"]],
    types: placeholder as Registry['tokens.index']['types'],
  },
  'tokens.store': {
    methods: ["POST"],
    pattern: '/dashboard/tokens',
    tokens: [[0,"dashboard"],[0,"tokens"]],
    types: placeholder as Registry['tokens.store']['types'],
  },
  'tokens.destroy': {
    methods: ["DELETE"],
    pattern: '/dashboard/tokens/:id',
    tokens: [[0,"dashboard"],[0,"tokens"],[1,"id"]],
    types: placeholder as Registry['tokens.destroy']['types'],
  },
  'files.index': {
    methods: ["GET","HEAD"],
    pattern: '/dashboard/files',
    tokens: [[0,"dashboard"],[0,"files"]],
    types: placeholder as Registry['files.index']['types'],
  },
  'files.store': {
    methods: ["POST"],
    pattern: '/dashboard/files',
    tokens: [[0,"dashboard"],[0,"files"]],
    types: placeholder as Registry['files.store']['types'],
  },
  'files.show': {
    methods: ["GET","HEAD"],
    pattern: '/dashboard/files/:id',
    tokens: [[0,"dashboard"],[0,"files"],[1,"id"]],
    types: placeholder as Registry['files.show']['types'],
  },
  'files.destroy': {
    methods: ["DELETE"],
    pattern: '/dashboard/files/:id',
    tokens: [[0,"dashboard"],[0,"files"],[1,"id"]],
    types: placeholder as Registry['files.destroy']['types'],
  },
  'email_verification.store': {
    methods: ["POST"],
    pattern: '/dashboard/verify-email',
    tokens: [[0,"dashboard"],[0,"verify-email"]],
    types: placeholder as Registry['email_verification.store']['types'],
  },
  'settings.index': {
    methods: ["GET","HEAD"],
    pattern: '/dashboard/settings',
    tokens: [[0,"dashboard"],[0,"settings"]],
    types: placeholder as Registry['settings.index']['types'],
  },
  'settings.profile': {
    methods: ["POST"],
    pattern: '/dashboard/settings/profile',
    tokens: [[0,"dashboard"],[0,"settings"],[0,"profile"]],
    types: placeholder as Registry['settings.profile']['types'],
  },
  'settings.password': {
    methods: ["POST"],
    pattern: '/dashboard/settings/password',
    tokens: [[0,"dashboard"],[0,"settings"],[0,"password"]],
    types: placeholder as Registry['settings.password']['types'],
  },
  'settings.email': {
    methods: ["POST"],
    pattern: '/dashboard/settings/email',
    tokens: [[0,"dashboard"],[0,"settings"],[0,"email"]],
    types: placeholder as Registry['settings.email']['types'],
  },
  'settings.sessions': {
    methods: ["POST"],
    pattern: '/dashboard/settings/sessions',
    tokens: [[0,"dashboard"],[0,"settings"],[0,"sessions"]],
    types: placeholder as Registry['settings.sessions']['types'],
  },
  'settings.export': {
    methods: ["GET","HEAD"],
    pattern: '/dashboard/settings/export',
    tokens: [[0,"dashboard"],[0,"settings"],[0,"export"]],
    types: placeholder as Registry['settings.export']['types'],
  },
  'settings.destroy': {
    methods: ["DELETE"],
    pattern: '/dashboard/settings',
    tokens: [[0,"dashboard"],[0,"settings"]],
    types: placeholder as Registry['settings.destroy']['types'],
  },
  'admin': {
    methods: ["GET","HEAD"],
    pattern: '/admin',
    tokens: [[0,"admin"]],
    types: placeholder as Registry['admin']['types'],
  },
  'admin.errors': {
    methods: ["GET","HEAD"],
    pattern: '/admin/errors',
    tokens: [[0,"admin"],[0,"errors"]],
    types: placeholder as Registry['admin.errors']['types'],
  },
  'admin.resolve': {
    methods: ["POST"],
    pattern: '/admin/errors/:id/resolve',
    tokens: [[0,"admin"],[0,"errors"],[1,"id"],[0,"resolve"]],
    types: placeholder as Registry['admin.resolve']['types'],
  },
  'admin.activity': {
    methods: ["GET","HEAD"],
    pattern: '/admin/activity',
    tokens: [[0,"admin"],[0,"activity"]],
    types: placeholder as Registry['admin.activity']['types'],
  },
  'admin.role': {
    methods: ["POST"],
    pattern: '/admin/users/:id/role',
    tokens: [[0,"admin"],[0,"users"],[1,"id"],[0,"role"]],
    types: placeholder as Registry['admin.role']['types'],
  },
  'admin.suspension': {
    methods: ["POST"],
    pattern: '/admin/users/:id/suspension',
    tokens: [[0,"admin"],[0,"users"],[1,"id"],[0,"suspension"]],
    types: placeholder as Registry['admin.suspension']['types'],
  },
  'api.list_notes': {
    methods: ["GET"],
    pattern: '/api/v1/notes',
    tokens: [[0,"api"],[0,"v1"],[0,"notes"]],
    types: placeholder as Registry['api.list_notes']['types'],
  },
  'api.create_note': {
    methods: ["POST"],
    pattern: '/api/v1/notes',
    tokens: [[0,"api"],[0,"v1"],[0,"notes"]],
    types: placeholder as Registry['api.create_note']['types'],
  },
  'api.delete_note': {
    methods: ["DELETE"],
    pattern: '/api/v1/notes/:id',
    tokens: [[0,"api"],[0,"v1"],[0,"notes"],[1,"id"]],
    types: placeholder as Registry['api.delete_note']['types'],
  },
  'api.list_errors': {
    methods: ["GET"],
    pattern: '/api/v1/errors',
    tokens: [[0,"api"],[0,"v1"],[0,"errors"]],
    types: placeholder as Registry['api.list_errors']['types'],
  },
  'api.resolve_error': {
    methods: ["POST"],
    pattern: '/api/v1/errors/:id/resolve',
    tokens: [[0,"api"],[0,"v1"],[0,"errors"],[1,"id"],[0,"resolve"]],
    types: placeholder as Registry['api.resolve_error']['types'],
  },
  'api.list_activity': {
    methods: ["GET"],
    pattern: '/api/v1/activity',
    tokens: [[0,"api"],[0,"v1"],[0,"activity"]],
    types: placeholder as Registry['api.list_activity']['types'],
  },
  'api.list_users': {
    methods: ["GET"],
    pattern: '/api/v1/users',
    tokens: [[0,"api"],[0,"v1"],[0,"users"]],
    types: placeholder as Registry['api.list_users']['types'],
  },
  'api.set_user_role': {
    methods: ["POST"],
    pattern: '/api/v1/users/:id/role',
    tokens: [[0,"api"],[0,"v1"],[0,"users"],[1,"id"],[0,"role"]],
    types: placeholder as Registry['api.set_user_role']['types'],
  },
  'api.set_user_suspended': {
    methods: ["POST"],
    pattern: '/api/v1/users/:id/suspension',
    tokens: [[0,"api"],[0,"v1"],[0,"users"],[1,"id"],[0,"suspension"]],
    types: placeholder as Registry['api.set_user_suspended']['types'],
  },
  'openapi': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/openapi.json',
    tokens: [[0,"api"],[0,"v1"],[0,"openapi.json"]],
    types: placeholder as Registry['openapi']['types'],
  },
  'mcp': {
    methods: ["POST"],
    pattern: '/mcp',
    tokens: [[0,"mcp"]],
    types: placeholder as Registry['mcp']['types'],
  },
  'mcp.not_allowed': {
    methods: ["GET","DELETE"],
    pattern: '/mcp',
    tokens: [[0,"mcp"]],
    types: placeholder as Registry['mcp.not_allowed']['types'],
  },
} as const satisfies Record<string, AdonisEndpoint>

export { routes }

export const registry = {
  routes,
  $tree: {} as ApiDefinition,
}

declare module '@tuyau/core/types' {
  export interface UserRegistry {
    routes: typeof routes
    $tree: ApiDefinition
  }
}
