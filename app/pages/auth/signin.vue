<script setup lang="ts">
import { safeInternalPath } from '~/utils/safe-internal-path'

definePageMeta({
  layout: 'default'
})

useHead({
  meta: [
    {
      content: 'noindex, nofollow',
      name: 'robots'
    }
  ],
  title: 'Admin Sign In · Fox Ridge HOA'
})

const route = useRoute()

const { isAuthenticated, isPending, refreshAuth, signIn } = useConvexAuth()

const email = ref('')
const password = ref('')
const formError = ref<string | null>(null)
const isSubmitting = ref(false)

const defaultAfterLogin = '/admin'
const signInUnavailable = 'Sign-in is temporarily unavailable. Please try again in a moment.'

if (import.meta.client) {
  watch(
    [isAuthenticated, isPending],
    async ([authed, pending]) => {
      if (authed && !pending) {
        const target = safeInternalPath(route.query.redirect, defaultAfterLogin)
        await navigateTo(target, { replace: true })
      }
    },
    { immediate: true }
  )
}

async function onSubmit() {
  formError.value = null
  const trimmedEmail = email.value.trim()
  if (!trimmedEmail || !password.value) {
    formError.value = 'Enter your email and password.'
    return
  }
  isSubmitting.value = true
  try {
    const result = await signIn.email({
      email: trimmedEmail,
      password: password.value
    })
    if (result.error) {
      if (result.error.code === 'INVALID_EMAIL') {
        formError.value = 'Enter a valid email address.'
      } else if (result.error.code === 'INVALID_EMAIL_OR_PASSWORD') {
        formError.value = 'Sign-in failed. Check your email and password.'
      } else if (result.error.status === 429) {
        formError.value = 'Too many sign-in attempts. Wait a minute and try again.'
      } else {
        formError.value = signInUnavailable
      }
      return
    }
    await refreshAuth()
    const target = safeInternalPath(route.query.redirect, defaultAfterLogin)
    await navigateTo(target)
  } catch {
    formError.value = signInUnavailable
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="mx-auto max-w-md px-4 py-16 sm:px-6 lg:px-8">
    <M3Card variant="elevated">
      <h1 class="mb-2 font-display text-display-sm text-slate-900 dark:text-white">
        Admin sign in
      </h1>
      <p class="mb-8 text-sm text-slate-600 dark:text-slate-400">
        Board and site administrators only.
      </p>

      <form
        class="space-y-5"
        @submit.prevent="onSubmit"
      >
        <div>
          <label
            for="admin-email"
            class="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
          >Email</label>
          <input
            id="admin-email"
            v-model="email"
            type="email"
            name="email"
            autocomplete="username"
            required
            class="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 shadow-sm transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          >
        </div>
        <div>
          <label
            for="admin-password"
            class="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
          >Password</label>
          <input
            id="admin-password"
            v-model="password"
            type="password"
            name="password"
            autocomplete="current-password"
            required
            class="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 shadow-sm transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          >
        </div>

        <p
          v-if="formError"
          class="text-sm text-red-600 dark:text-red-400"
          role="alert"
        >
          {{ formError }}
        </p>

        <M3Button
          variant="primary"
          size="md"
          button-type="submit"
          class="w-full"
          :disabled="isSubmitting"
        >
          {{ isSubmitting ? 'Signing in…' : 'Sign in' }}
        </M3Button>
      </form>
    </M3Card>
  </div>
</template>
