import { setupConvexAuthServer } from '@convex-dev/auth/ssr'
import { sendWebResponse, toWebRequest } from 'h3'
import { api } from '~~/convex/_generated/api'

export default defineEventHandler(async (event) => {
  const { convexUrl } = useRuntimeConfig(event).public
  if (!convexUrl)
    throw createError({ statusCode: 503 })

  const request = toWebRequest(event)
  const auth = setupConvexAuthServer({
    convexUrl,
    cookieOptions: { secure: !import.meta.dev },
    refreshSession: api.auth.refreshSession,
    signIn: [api.auth.signInWithUsernamePassword],
    signOut: api.auth.signOut
  })
  setResponseHeader(event, 'Cache-Control', 'no-store')
  switch (getRouterParam(event, 'action')) {
    case 'signin':
      return sendWebResponse(event, await auth.convexProxyHandler(request))
    case 'refresh': {
      const response = await auth.refreshHandler(request)
      // An anonymous page load is an expected session check. Preserve cookie
      // deletions on expiry, and keep origin failures and server errors intact.
      if (response.status === 401)
        return sendWebResponse(event, new Response(response.body, { headers: response.headers }))
      return sendWebResponse(event, response)
    }
    case 'signout':
      return sendWebResponse(event, await auth.signOutHandler(request))
    default:
      throw createError({ statusCode: 404 })
  }
})
