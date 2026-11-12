import type { HttpContext } from '@adonisjs/core/http'
import { createMcpServer } from '#operations/mcp'
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js'

/**
 * `POST /mcp` (streamable HTTP), behind the same bearer-token gate as /api/v1. Stateless: a
 * server and transport per request, so any machine can answer any request.
 */
export default class McpController {
  async handle(ctx: HttpContext) {
    const server = createMcpServer(ctx.auth.getUserOrFail())
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined })
    const res = ctx.response.response
    res.setHeader('Cache-Control', 'no-store')
    res.on('close', () => {
      void transport.close()
      void server.close()
    })

    await server.connect(transport)
    await transport.handleRequest(ctx.request.request, res, ctx.request.body())
    // The SDK writes the response itself; return only once it is finished.
    if (!res.writableEnded) await new Promise<void>((resolve) => res.once('close', resolve))
  }

  /** Stateless servers have no stream to open and no session to close. */
  async notAllowed({ response }: HttpContext) {
    return response
      .status(405)
      .header('Allow', 'POST')
      .send({ jsonrpc: '2.0', error: { code: -32000, message: 'Method not allowed.' }, id: null })
  }
}
