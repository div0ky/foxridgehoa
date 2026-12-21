import type { AuthSessionResponse } from '@convex-dev/auth/ssr'

import { AuthClient, InMemoryStorage, runWithMutex } from '@convex-dev/auth/browser'
import { ConvexHttpClient } from 'convex/browser'
import { api } from '~~/convex/_generated/api'
import { operatorLogin } from '~~/shared/operatorLogin'
import { OPERATOR_SESSION_HINT_COOKIE } from '~~/shared/operatorSessionHint'

export default defineNuxtPlugin({
  enforce: 'post',
  setup(nuxtApp) {
    const { convexUrl } = useRuntimeConfig().public
    const client = nuxtApp.$convex ? useConvex() : null
    const router = useRouter()
    const signedIn = useState('operator:signedIn', () => false)
    const sessionHint = useCookie(OPERATOR_SESSION_HINT_COOKIE, { readonly: true })
    const pending = ref(false)
    const toast = useToast()
    // All tabs share the HttpOnly cookie. Serialize sign-in and sign-out with
    // refresh so a late response cannot overwrite a newer session.
    const sessionRequest = (path: string, options?: RequestInit) => runWithMutex(
      'operator-session',
      () => fetch(path, { ...options, method: 'POST', signal: AbortSignal.timeout(30000) })
    )
    const proxy = new ConvexHttpClient('/api/session/signin?path=', {
      fetch: (url, options) => sessionRequest(String(url), options),
      skipConvexDeploymentUrlCheck: true
    })
    async function revokeSession() {
      const response = await sessionRequest('/api/session/signout')
      if (!response.ok)
        throw new Error('Sign-out failed.')
    }
    const auth = new AuthClient({
      authApi: {
        async refreshSession() {
          const response = await sessionRequest('/api/session/refresh')
          if (!response.ok)
            throw new Error('Session refresh failed.')
          return ((await response.json()) as AuthSessionResponse).tokens
        },
        signOut: revokeSession
      },
      mode: 'ssr',
      storage: new InMemoryStorage(),
      storageNamespace: convexUrl
    })

    let stop: (() => void) | undefined
    let signingOut = false
    let confirmationTimer: ReturnType<typeof setTimeout> | undefined
    function endSession() {
      clearTimeout(confirmationTimer)
      stop?.()
      stop = undefined
      signedIn.value = false
      pending.value = false
      if (!signingOut && router.currentRoute.value.path.startsWith('/admin'))
        void router.replace({ path: '/auth/signin', query: { redirect: router.currentRoute.value.fullPath } })
    }

    function connect() {
      if (!client)
        return
      pending.value = true
      clearTimeout(confirmationTimer)
      confirmationTimer = setTimeout(endSession, 30000)
      client.setAuth(async (options) => {
        try {
          return await auth.fetchAccessToken(options)
        } catch {
          return null
        }
      }, (accepted) => {
        if (!accepted) {
          endSession()
          return
        }
        // A valid JWT can outlive a revoked session. Keep the actual profile
        // subscribed so a password change in another browser removes access.
        stop?.()
        stop = client.onUpdate(api.auth.getCurrentUser, {}, ({ user }) => {
          if (!user) {
            endSession()
            return
          }
          clearTimeout(confirmationTimer)
          signedIn.value = true
          pending.value = false
        }, endSession)
      })
    }

    const init = auth.init()
    let restored = false
    function ensureRestored() {
      if (restored || signedIn.value || !client)
        return
      restored = true
      pending.value = true
      void init.then(connect)
    }

    if (sessionHint.value)
      ensureRestored()

    async function signIn(email: string, password: string) {
      await init
      if (!client)
        throw new Error('Sign-in is unavailable.')
      restored = true
      const result = await proxy.mutation(api.auth.signInWithUsernamePassword, {
        password,
        username: await operatorLogin(email)
      })
      if (result.status === 'error')
        return result.userError.error

      await auth.setSession(result.tokens)
      connect()
      await until(pending).toBe(false)
      if (!signedIn.value)
        throw new Error('Session could not be confirmed.')
    }

    async function signOut() {
      signingOut = true
      try {
        // AuthClient.signOut ignores network failures. Require the server to
        // clear the cookie before reporting that sign-out succeeded.
        await revokeSession()
        // Drop all private query caches and in-memory tokens together.
        window.location.replace('/')
      } catch {
        signingOut = false
        toast.add({ color: 'error', title: 'Sign-out failed. Please try again.' })
      }
    }

    return { provide: { operatorSession: { ensureRestored, pending, signIn, signOut } } }
  }
})
