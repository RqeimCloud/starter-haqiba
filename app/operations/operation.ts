// First: the schemas in this folder compile as they load, and need its fix to `.meta()`.
import '#start/validator'
import type User from '#models/user'
import type { Permission } from '#services/roles'
import { type Door, recordActivity } from '#services/activity'
import type { VineValidator } from '@vinejs/vine'
import type { Infer, SchemaTypes } from '@vinejs/vine/types'

/**
 * `read` changes nothing; `write` creates or updates; `destructive` removes data. MCP clients
 * get the matching hints, so an agent asks before it deletes.
 */
export type Risk = 'read' | 'write' | 'destructive'

/**
 * One action of the app, written once. The dashboard calls `run`, `/api/v1` routes it at
 * `method path`, and `/mcp` lists it as a tool with `input` as its JSON Schema. A model can
 * only call what is listed here, with exactly these fields; it cannot invent an endpoint.
 */
export interface Operation<Schema extends SchemaTypes = SchemaTypes, Output = unknown> {
  /** snake_case verb_noun, also the MCP tool name. */
  name: string
  /** What it does and returns, written for a person and a model alike. */
  description: string
  risk: Risk
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE'
  /** Under /api/v1. Route params (`:id`) are merged into the input. */
  path: string
  /**
   * Only for users whose role has this permission (`app/services/roles.ts`): hidden from
   * everyone else's MCP tools, and 404 at /api/v1.
   */
  permission?: Permission
  input: VineValidator<Schema, Record<string, any> | undefined>
  run(user: User, input: Infer<Schema>): Promise<Output>
}

export function operation<Schema extends SchemaTypes, Output>(
  definition: Operation<Schema, Output>
) {
  return definition
}

/** An id worth naming in the activity log: the input's, or else the result's. */
function subjectOf(...values: unknown[]) {
  for (const value of values) {
    const id = (value as { id?: unknown } | null)?.id
    if (typeof id === 'number' || typeof id === 'string') return String(id)
  }
  return null
}

/** Whether `user` may see and call `op` at all. */
export const allowed = (op: Operation<any, unknown>, user: User) =>
  !op.permission || user.can(op.permission)

/**
 * Runs an operation for one of the three doors. Every door goes through here, so the permission
 * check and the activity log cannot be skipped by calling `run` from a new place.
 */
export async function perform<Schema extends SchemaTypes, Output>(
  op: Operation<Schema, Output>,
  user: User,
  input: Infer<Schema>,
  door: Door
): Promise<Output> {
  if (!allowed(op, user)) throw new OperationError('not_found', 'No such operation.')
  const output = await op.run(user, input)
  if (op.risk !== 'read') {
    await recordActivity({
      userId: user.id,
      door,
      action: op.name,
      subject: subjectOf(input, output),
    })
  }
  return output
}

/** An expected refusal with a stable code; anything else is a bug and goes to the logs. */
export class OperationError extends Error {
  constructor(
    readonly code: 'not_found' | 'conflict',
    message: string
  ) {
    super(message)
  }

  get status() {
    return this.code === 'not_found' ? 404 : 409
  }
}
