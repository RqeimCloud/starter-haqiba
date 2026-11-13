/*
|--------------------------------------------------------------------------
| HTTP limiters
|--------------------------------------------------------------------------
*/

import type { HttpContext } from '@adonisjs/core/http'
import limiter from '@adonisjs/limiter/services/main'

/**
 * The visitor's address. On Rqeim every request reaches the app through the edge, which sets
 * `cf-connecting-ip` itself (the cluster accepts nothing else), so a visitor cannot forge it.
 * Without the header (local development) it is the connection's address. Never the leftmost
 * `X-Forwarded-For`: anyone can write that one.
 */
export const clientIp = ({ request }: HttpContext) =>
  request.header('cf-connecting-ip') ?? request.ip()

/** Sign-in and sign-up: per address, so guessing passwords stays slow. */
export const authThrottle = limiter.define('auth', (ctx) => {
  return limiter
    .allowRequests(10)
    .every('1 minute')
    .usingKey(`auth_${clientIp(ctx)}`)
})

/** /api/v1 and /mcp: per address before the token is even read, so a bad token costs as much. */
export const apiThrottle = limiter.define('api', (ctx) => {
  return limiter
    .allowRequests(120)
    .every('1 minute')
    .usingKey(`api_${clientIp(ctx)}`)
})

/** Error and CSP reports from browsers: enough for a broken page, not enough to flood the log. */
export const reportThrottle = limiter.define('report', (ctx) => {
  return limiter
    .allowRequests(30)
    .every('1 minute')
    .usingKey(`report_${clientIp(ctx)}`)
})
