/* eslint-disable prettier/prettier */
import type { routes } from './index.ts'

export interface ApiDefinition {
  home: typeof routes['home']
  health: typeof routes['health']
  locale: {
    update: typeof routes['locale.update']
  }
  session: {
    create: typeof routes['session.create']
    store: typeof routes['session.store']
    destroy: typeof routes['session.destroy']
  }
  newAccount: {
    create: typeof routes['new_account.create']
    store: typeof routes['new_account.store']
  }
  dashboard: typeof routes['dashboard'] & {
    store: typeof routes['dashboard.store']
    destroy: typeof routes['dashboard.destroy']
  }
  tokens: {
    index: typeof routes['tokens.index']
    store: typeof routes['tokens.store']
    destroy: typeof routes['tokens.destroy']
  }
  admin: typeof routes['admin']
  api: {
    listNotes: typeof routes['api.list_notes']
    createNote: typeof routes['api.create_note']
    deleteNote: typeof routes['api.delete_note']
  }
  openapi: typeof routes['openapi']
  mcp: typeof routes['mcp'] & {
    notAllowed: typeof routes['mcp.not_allowed']
  }
}
