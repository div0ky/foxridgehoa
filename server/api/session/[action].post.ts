import { setupConvexAuthServer } from '@convex-dev/auth/ssr'
import { sendWebResponse, toWebRequest } from 'h3'
import { api } from '~~/convex/_generated/api'

export default defineEventHandler(async (event) => {
  const { convexUrl } = useRuntimeConfig(event).public
  if (!convexUrl)
    throw createError({ statusCode: 503 })

  const request = toWebRequest(event)
  const secure = !import.meta.dev
  const auth = setupConvexAuthServer({
    convexUrl,
    cookieOptions: { secure },
    refreshSession: api.auth.refreshSession,
    signIn: [api.auth.signInWithUsernamePassword],
    signOut: api.auth.signOut
  })
  setResponseHeader(event, 'Cache-Control', 'no-store')
  switch (getRouterParam(event, 'action')) {
    case 'signin':
      return sendWebResponse(
        event,
        withSessionHintCookie(await auth.convexProxyHandler(request), { action: 'signin', secure })
      )
    case 'refresh': {
      const response = await auth.refreshHandler(request)
      // An anonymous page load is an expected session check. Preserve cookie
      // deletions on expiry, and keep origin failures and server errors intact.
      return sendWebResponse(
        event,
        withSessionHintCookie(response, {
          action: 'refresh',
          secure,
          statusOverride: response.status === 401 ? 200 : undefined
        })
      )
    }
    case 'signout':
      return sendWebResponse(
        event,
        withSessionHintCookie(await auth.signOutHandler(request), { action: 'signout', secure })
      )
    default:
      throw createError({ statusCode: 404 })
  }
})
