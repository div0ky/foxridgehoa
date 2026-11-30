<script setup lang="ts">
import type { NuxtError } from '#app'

import { computed } from 'vue'

const props = defineProps<{
  error: NuxtError
}>()

const statusCode = computed(() => Number(props.error?.statusCode) || 500)
const isNotFound = computed(() => statusCode.value === 404)
const isUnavailable = computed(() => statusCode.value === 503)

const heading = computed(() => {
  if (isNotFound.value)
    return props.error?.statusMessage?.trim() || 'Page not found'
  if (isUnavailable.value)
    return 'Temporarily unavailable'
  return 'Something went wrong'
})

const description = computed(() => {
  if (isNotFound.value)
    return 'The page you are looking for may have moved or no longer exists.'
  if (isUnavailable.value)
    return 'This page is temporarily unavailable. Please check back in a moment.'
  return 'We ran into an unexpected error loading this page. Please try again in a moment.'
})

useHead({
  htmlAttrs: { lang: 'en' },
  title: () => `${heading.value} · Fox Ridge HOA`
})

function goHome() {
  void clearError({ redirect: '/' })
}

function tryAgain() {
  if (import.meta.client)
    window.location.reload()
  else
    void clearError({ redirect: '/' })
}
</script>

<template>
  <UApp>
    <div class="flex min-h-screen flex-col bg-surface text-slate-900 dark:text-white">
      <header class="border-b border-slate-200/50 bg-white/80 backdrop-blur-lg dark:border-slate-800/50 dark:bg-slate-900/80">
        <div class="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <button
            type="button"
            class="group flex items-center gap-2 text-left"
            @click="goHome"
          >
            <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary-400 to-primary-600 shadow-lg shadow-primary-500/25">
              <Icon
                name="lucide:house"
                aria-hidden="true"
                class="h-5 w-5 text-white"
              />
            </div>
            <span class="text-lg font-bold text-slate-900 transition-colors group-hover:text-primary-600 dark:text-white dark:group-hover:text-primary-400">
              Fox Ridge HOA
            </span>
          </button>
        </div>
      </header>

      <main class="flex flex-1 items-center justify-center px-4 py-16 sm:px-6 lg:px-8">
        <div class="w-full max-w-lg rounded-3xl border border-slate-200/80 bg-surface-elevated p-8 text-center shadow-soft dark:border-slate-800 dark:shadow-none sm:p-10">
          <p class="mb-2 text-sm font-semibold uppercase tracking-wider text-primary-700 dark:text-primary-400">
            Error {{ statusCode }}
          </p>
          <h1 class="mb-3 font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
            {{ heading }}
          </h1>
          <p class="mb-8 text-body-lg text-slate-600 dark:text-slate-400">
            {{ description }}
          </p>
          <div class="flex flex-wrap items-center justify-center gap-3">
            <M3Button
              variant="primary"
              size="md"
              icon="lucide:house"
              @click="goHome"
            >
              Back to home
            </M3Button>
            <M3Button
              v-if="!isNotFound"
              variant="secondary"
              size="md"
              icon="lucide:refresh-cw"
              @click="tryAgain"
            >
              Try again
            </M3Button>
          </div>
        </div>
      </main>
    </div>
  </UApp>
</template>
