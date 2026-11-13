/* eslint-disable prettier/prettier */
import type { AdonisEndpoint } from '@tuyau/core/types'
import type { Registry } from './schema.d.ts'
import type { ApiDefinition } from './tree.d.ts'

export type { Route, Path } from './schema.d.ts'

const placeholder: any = {}

const routes = {
  'home': {
    methods: ["GET","HEAD"],
    pattern: '/',
    tokens: [[0,"/"]],
    types: placeholder as Registry['home']['types'],
  },
  'health': {
    methods: ["GET","HEAD"],
    pattern: '/health',
    tokens: [[0,"health"]],
    types: placeholder as Registry['health']['types'],
  },
  'locale.update': {
    methods: ["POST"],
    pattern: '/locale/:locale',
    tokens: [[0,"locale"],[1,"locale"]],
    types: placeholder as Registry['locale.update']['types'],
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
  'session.destroy': {
    methods: ["POST"],
    pattern: '/auth/logout',
    tokens: [[0,"auth"],[0,"logout"]],
    types: placeholder as Registry['session.destroy']['types'],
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
  'admin': {
    methods: ["GET","HEAD"],
    pattern: '/admin',
    tokens: [[0,"admin"]],
    types: placeholder as Registry['admin']['types'],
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
