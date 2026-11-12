import type User from '#models/user'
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
  input: VineValidator<Schema, Record<string, any> | undefined>
  run(user: User, input: Infer<Schema>): Promise<Output>
}

export function operation<Schema extends SchemaTypes, Output>(
  definition: Operation<Schema, Output>
) {
  return definition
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
