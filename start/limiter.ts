/*
|--------------------------------------------------------------------------
| HTTP limiters
|--------------------------------------------------------------------------
*/

import limiter from '@adonisjs/limiter/services/main'

/** Sign-in and sign-up: per IP, so guessing passwords stays slow. */
export const authThrottle = limiter.define('auth', (ctx) => {
  return limiter.allowRequests(10).every('1 minute').usingKey(`auth_${ctx.request.ip()}`)
})

/** /api/v1 and /mcp: per IP before the token is even read, so a bad token costs as much. */
export const apiThrottle = limiter.define('api', (ctx) => {
  return limiter.allowRequests(120).every('1 minute').usingKey(`api_${ctx.request.ip()}`)
})
