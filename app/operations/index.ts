import type { Operation } from '#operations/operation'
import { createNote, deleteNote, listNotes } from '#operations/notes'
import {
  listActivity,
  listErrors,
  listUsers,
  resolveError,
  setUserRole,
  setUserSuspended,
} from '#operations/admin'

/**
 * Every action reachable with a bearer token. Add an operation here and it appears at
 * /api/v1 and as an MCP tool in the same change; leave it out and neither door has it.
 */
export const operations: Operation<any, unknown>[] = [
  listNotes,
  createNote,
  deleteNote,
  listErrors,
  resolveError,
  listActivity,
  listUsers,
  setUserRole,
  setUserSuspended,
]
