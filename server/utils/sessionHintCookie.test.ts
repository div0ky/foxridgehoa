import { AUTH_REFRESH_COOKIE } from '@convex-dev/auth/ssr'
import { describe, expect, test } from 'vitest'

import { OPERATOR_SESSION_HINT_COOKIE } from '../../shared/operatorSessionHint'
import { withSessionHintCookie } from './sessionHintCookie'

describe('withSessionHintCookie', () => {
  test('sets non-HttpOnly hint cookie with matching expiry when sign-in mints a refresh cookie', () => {
    const expires = 'Wed, 21 Oct 2026 07:28:00 GMT'
    const response = Response.json({ status: 'success' })
    response.headers.append(
      'set-cookie',
      `${AUTH_REFRESH_COOKIE}=secret-refresh; Path=/; Expires=${expires}; HttpOnly; SameSite=Lax; Secure`
    )

    const result = withSessionHintCookie(response, { action: 'signin', secure: true })
    const cookies = result.headers.getSetCookie()
    const hint = cookies.find(c => c.startsWith(`${OPERATOR_SESSION_HINT_COOKIE}=`))

    expect(hint).toBe(`${OPERATOR_SESSION_HINT_COOKIE}=1; Path=/; SameSite=Lax; Expires=${expires}; Secure`)
    expect(hint).not.toContain('HttpOnly')
    expect(hint).not.toContain('secret-refresh')
  })

  test('does not set hint cookie on failed sign-in or forbidden origin', () => {
    const failedSignin = Response.json({ status: 'error' }, { status: 200 })
    expect(withSessionHintCookie(failedSignin, { action: 'signin', secure: true }).headers.getSetCookie()).toEqual([])

    const forbidden = new Response('Forbidden', { status: 403 })
    expect(withSessionHintCookie(forbidden, { action: 'refresh', secure: true }).headers.getSetCookie()).toEqual([])
    expect(withSessionHintCookie(forbidden, { action: 'signout', secure: true }).headers.getSetCookie()).toEqual([])
  })

  test('clears hint cookie on 401 refresh even when no refresh cookie clear header is present', () => {
    const response = Response.json({ tokens: null }, { status: 401 })
    const result = withSessionHintCookie(response, {
      action: 'refresh',
      secure: false,
      statusOverride: 200
    })

    expect(result.status).toBe(200)
    expect(result.headers.getSetCookie()).toEqual([
      `${OPERATOR_SESSION_HINT_COOKIE}=; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax`
    ])
  })

  test('clears hint cookie when refresh or sign-out clears the refresh cookie', () => {
    const response = Response.json({ tokens: null })
    response.headers.append(
      'set-cookie',
      `${AUTH_REFRESH_COOKIE}=; Max-Age=0; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT`
    )

    const result = withSessionHintCookie(response, { action: 'signout', secure: true })
    const cookies = result.headers.getSetCookie()

    expect(cookies.at(-1)).toBe(
      `${OPERATOR_SESSION_HINT_COOKIE}=; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax; Secure`
    )
  })
})
