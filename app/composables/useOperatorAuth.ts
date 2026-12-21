export function useOperatorAuth() {
  const app = useNuxtApp()
  return {
    ensureRestored: () => {
      if (import.meta.client)
        app.$operatorSession.ensureRestored()
    },
    isAuthenticated: useState('operator:signedIn', () => false),
    isPending: import.meta.client ? app.$operatorSession.pending : ref(false),
    signIn: (email: string, password: string) => app.$operatorSession.signIn(email, password),
    signOut: () => app.$operatorSession.signOut()
  }
}
