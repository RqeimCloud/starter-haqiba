import { errors } from '@vinejs/vine'
import type User from '#models/user'
import logger from '@adonisjs/core/services/logger'
import { operations } from '#operations/index'
import { OperationError } from '#operations/operation'
import { Server } from '@modelcontextprotocol/sdk/server/index.js'
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  type CallToolResult,
} from '@modelcontextprotocol/sdk/types.js'

const text = (value: unknown, isError = false): CallToolResult => ({
  content: [{ type: 'text', text: JSON.stringify(value) }],
  ...(isError ? { isError: true } : {}),
})

/**
 * The MCP door: the same operations as /api/v1, listed with their exact JSON Schema and risk
 * hints. Unknown tools and bad input answer a structured error instead of a guess.
 */
export function createMcpServer(user: User) {
  const server = new Server(
    { name: 'app', version: '1.0.0' },
    {
      capabilities: { tools: {} },
      instructions:
        "Tools act on the signed-in user's data only. Call only listed tools with their schema. Ask the user before any tool marked destructive.",
    }
  )

  server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: operations.map((op) => ({
      name: op.name,
      description: op.description,
      inputSchema: op.input.toJSONSchema() as { type: 'object' },
      annotations: {
        readOnlyHint: op.risk === 'read',
        destructiveHint: op.risk === 'destructive',
        idempotentHint: op.risk !== 'write',
      },
    })),
  }))

  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const op = operations.find((candidate) => candidate.name === request.params.name)
    if (!op) {
      return text(
        { error: { code: 'unknown_tool', message: 'No such tool. Call tools/list.' } },
        true
      )
    }
    try {
      const input = await op.input.validate(request.params.arguments ?? {})
      return text({ data: await op.run(user, input) })
    } catch (error) {
      if (error instanceof errors.E_VALIDATION_ERROR) {
        return text({ error: { code: 'invalid', fields: error.messages } }, true)
      }
      if (error instanceof OperationError) {
        return text({ error: { code: error.code, message: error.message } }, true)
      }
      logger.error({ err: error, tool: op.name }, 'mcp tool failed')
      return text({ error: { code: 'server_error', message: 'Unexpected error.' } }, true)
    }
  })

  return server
}
