import type { HttpContext } from '@adonisjs/core/http'
import type { SchemaTypes } from '@vinejs/vine/types'
import { type Operation, OperationError, perform } from '#operations/operation'

/**
 * A dashboard form runs its operation like /api/v1 and /mcp do, then goes back with a toast:
 * `success` (a key under `app.`) when it worked, the refusal's own words when the operation
 * refused (no such class, nothing to import…). The form's fields and the route's params are the
 * input, so a page posts exactly what the API takes.
 */
export async function webAction<Schema extends SchemaTypes, Output>(
  { request, params, response, auth, session, i18n }: HttpContext,
  op: Operation<Schema, Output>,
  success: string,
  values: Record<string, unknown> = {}
) {
  const input = await op.input.validate({ ...request.all(), ...params, ...values })
  try {
    const output = await perform(op, auth.getUserOrFail(), input, 'web')
    session.flash('success', i18n.t(`app.${success}`, (output ?? {}) as Record<string, unknown>))
  } catch (error) {
    if (!(error instanceof OperationError)) throw error
    session.flash('error', i18n.t(`app.refusals.${op.name}`, {}, error.message))
  }
  return response.redirect().back()
}
