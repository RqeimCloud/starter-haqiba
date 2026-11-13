import { errors } from '@vinejs/vine'
import type { HttpContext } from '@adonisjs/core/http'
import { recordError } from '#services/error_log'
import { allowed, type Operation, OperationError, perform } from '#operations/operation'

/** The field names a validation error names, never their values. */
export const fieldsOf = (error: InstanceType<typeof errors.E_VALIDATION_ERROR>) =>
  [...new Set((error.messages as { field: string }[]).map((one) => one.field))].join(', ')

/** `/api/v1`: validate the request against the operation's schema, run it, answer JSON. */
export async function runRest(ctx: HttpContext, op: Operation<any>) {
  const { request, response, auth, params } = ctx
  response.header('Cache-Control', 'no-store')
  response.header('Vary', 'Authorization')

  try {
    // An operation the user lacks the permission for does not exist for them, not even as a validation error.
    if (!allowed(op, auth.getUserOrFail()))
      throw new OperationError('not_found', 'No such operation.')
    const input = await op.input.validate({ ...request.qs(), ...request.body(), ...params })
    const data = await perform(op, auth.getUserOrFail(), input, 'api')
    return response.status(op.method === 'POST' ? 201 : 200).send({ data })
  } catch (error) {
    if (error instanceof errors.E_VALIDATION_ERROR) {
      // A caller that keeps sending the wrong shape is worth reading: often an agent, sometimes
      // a description that misleads it.
      await recordError({
        source: 'api',
        level: 'warning',
        message: `invalid input for ${op.name}: ${fieldsOf(error)}`,
        url: request.url(),
        userId: auth.user?.id,
      })
      return response.unprocessableEntity({
        error: {
          code: 'invalid',
          message: 'Input does not match the schema.',
          fields: error.messages,
        },
      })
    }
    if (error instanceof OperationError) {
      return response
        .status(error.status)
        .send({ error: { code: error.code, message: error.message } })
    }
    throw error
  }
}
