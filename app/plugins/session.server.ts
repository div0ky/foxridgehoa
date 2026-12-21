import { AUTH_REFRESH_COOKIE } from '@convex-dev/auth/ssr'

export default defineNuxtPlugin(() => {
  // Public visitors don't need a session request. Keep the cookie itself
  // out of the Nuxt payload. This hint is never used to grant access.
  useState('operator:restore', () => Boolean(useCookie(AUTH_REFRESH_COOKIE, { readonly: true }).value))
})
