import type { Operation } from '#operations/operation'
import {
  createClass,
  createStudent,
  deleteStudents,
  findStudent,
  importStudents,
  listClasses,
  listStudents,
  updateStudent,
} from '#operations/classes'
import {
  awardPoints,
  createReason,
  deleteReason,
  listPoints,
  listReasons,
  pointsOverview,
  reorderReasons,
  undoPoints,
  updateReason,
} from '#operations/points'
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
  pointsOverview,
  listClasses,
  createClass,
  listStudents,
  findStudent,
  createStudent,
  importStudents,
  updateStudent,
  deleteStudents,
  listReasons,
  createReason,
  updateReason,
  deleteReason,
  reorderReasons,
  awardPoints,
  undoPoints,
  listPoints,
  listErrors,
  resolveError,
  listActivity,
  listUsers,
  setUserRole,
  setUserSuspended,
]
