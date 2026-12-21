export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server)
    return
  const { isAuthenticated, isPending } = useOperatorAuth()
  await until(isPending).toBe(false)
  if (!isAuthenticated.value)
    return navigateTo({ path: '/auth/signin', query: { redirect: to.fullPath } }, { replace: true })
})
