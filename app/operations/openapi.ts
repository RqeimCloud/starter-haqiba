import env from '#start/env'
import { operations } from '#operations/index'

type ObjectSchema = { properties?: Record<string, object>; required?: string[] }

const error = {
  type: 'object',
  required: ['error'],
  properties: {
    error: {
      type: 'object',
      required: ['code', 'message'],
      properties: {
        code: { type: 'string', enum: ['invalid', 'not_found', 'conflict'] },
        message: { type: 'string' },
        fields: { type: 'array', items: { type: 'object' } },
      },
    },
  },
}
const errorResponse = (description: string) => ({
  description,
  content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
})

/**
 * The OpenAPI 3.1 document of `/api/v1`, generated from the operations themselves: the same
 * names, schemas and paths the routes and the MCP tools use, so it can never drift from them.
 */
export function openApiDocument() {
  const paths: Record<string, Record<string, object>> = {}

  for (const op of operations) {
    const schema = op.input.toJSONSchema() as ObjectSchema
    const properties = schema.properties ?? {}
    const required = new Set(schema.required ?? [])
    const inPath = [...op.path.matchAll(/:(\w+)/g)].map((match) => match[1]!)
    const rest = Object.keys(properties).filter((name) => !inPath.includes(name))
    const inQuery = op.method === 'GET' || op.method === 'DELETE'

    const parameters = [
      ...inPath.map((name) => ({ name, in: 'path', required: true, schema: properties[name] })),
      ...(inQuery ? rest : []).map((name) => ({
        name,
        in: 'query',
        required: required.has(name),
        schema: properties[name],
      })),
    ]
    const body =
      !inQuery && rest.length > 0
        ? {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: Object.fromEntries(rest.map((name) => [name, properties[name]])),
                  required: rest.filter((name) => required.has(name)),
                  additionalProperties: false,
                },
              },
            },
          }
        : undefined

    const path = op.path.replace(/:(\w+)/g, '{$1}')
    paths[path] ??= {}
    paths[path][op.method.toLowerCase()] = {
      'operationId': op.name,
      'summary': op.description,
      'x-risk': op.risk,
      ...(op.permission ? { 'x-permission': op.permission } : {}),
      ...(parameters.length > 0 ? { parameters } : {}),
      ...(body ? { requestBody: body } : {}),
      'responses': {
        [op.method === 'POST' ? '201' : '200']: {
          description: 'Done.',
          content: {
            'application/json': {
              schema: { type: 'object', required: ['data'], properties: { data: {} } },
            },
          },
        },
        '401': { description: 'Missing, unknown or deleted token.' },
        '422': errorResponse('The input does not match the schema.'),
        '429': { description: 'Too many requests; wait a minute.' },
        'default': errorResponse('A refused request: not_found or conflict.'),
      },
    }
  }

  return {
    openapi: '3.1.0',
    info: {
      title: env.get('APP_NAME') ?? 'App API',
      version: '1',
      description:
        'Every operation is also an MCP tool at /mcp with the same name and schema. Tokens are created in the dashboard.',
    },
    servers: [{ url: new URL('/api/v1', env.get('APP_URL')).href }],
    security: [{ bearer: [] }],
    components: {
      securitySchemes: { bearer: { type: 'http', scheme: 'bearer' } },
      schemas: { Error: error },
    },
    paths,
  }
}
