import { AUTH_REFRESH_COOKIE } from '@convex-dev/auth/ssr'

import { OPERATOR_SESSION_HINT_COOKIE } from '../../shared/operatorSessionHint'

type SessionAction = 'refresh' | 'signin' | 'signout'

function findRefreshSetCookie(headers: Headers): string | null {
  const prefix = `${AUTH_REFRESH_COOKIE}=`
  let matched: string | null = null
  for (const cookie of headers.getSetCookie()) {
    if (cookie.startsWith(prefix))
      matched = cookie
  }
  return matched
}

function serializeHintCookie(
  mode: 'clear' | 'set',
  options: { expires?: string, secure: boolean }
): string {
  const securePart = options.secure ? '; Secure' : ''
  if (mode === 'clear')
    return `${OPERATOR_SESSION_HINT_COOKIE}=; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax${securePart}`

  const expiresPart = options.expires ? `; Expires=${options.expires}` : ''
  return `${OPERATOR_SESSION_HINT_COOKIE}=1; Path=/; SameSite=Lax${expiresPart}${securePart}`
}

/**
 * Mirrors the HttpOnly refresh cookie's presence into a non-HttpOnly hint cookie
 * so public pages can be edge-cached without reading cookies during SSR.
 */
export function withSessionHintCookie(
  response: Response,
  options: { action: SessionAction, secure: boolean, statusOverride?: number }
): Response {
  const refreshCookie = findRefreshSetCookie(response.headers)
  let hintHeader: string | null = null

  if (refreshCookie) {
    const valuePart = refreshCookie.slice(AUTH_REFRESH_COOKIE.length + 1).split(';', 1)[0] ?? ''
    const clearsRefresh = valuePart.length === 0 || /;\s*max-age=0(?:\s*;|$)/i.test(refreshCookie)
    if (clearsRefresh) {
      hintHeader = serializeHintCookie('clear', { secure: options.secure })
    } else {
      const expires = refreshCookie.match(/;\s*expires=([^;]+)/i)?.[1]?.trim()
      hintHeader = serializeHintCookie('set', { expires, secure: options.secure })
    }
  } else if (
    (options.action === 'refresh' && response.status === 401)
    || (options.action === 'signout' && response.ok)
  ) {
    hintHeader = serializeHintCookie('clear', { secure: options.secure })
  }

  if (!hintHeader && options.statusOverride === undefined)
    return response

  const headers = new Headers(response.headers)
  if (hintHeader)
    headers.append('set-cookie', hintHeader)

  return new Response(response.body, {
    headers,
    status: options.statusOverride ?? response.status
  })
}
