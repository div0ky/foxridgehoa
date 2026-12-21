<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { api } from '~~/convex/_generated/api'

definePageMeta({
  layout: 'admin-dashboard',
  middleware: 'operator'
})

defineOptions({ name: 'AdminAccountPage' })

const toast = useToast()

const authState = await useConvexQuery(api.auth.getCurrentUser, {})

const loadingAuth = computed(() => authState.status.value === 'pending')
const convexUser = computed(() => authState.data.value?.user ?? null)
const profileState = await useConvexQuery(api.operatorProfiles.getMyOperatorProfile, {})
const operatorProfile = computed(() => profileState.data.value?.data.profile ?? null)
const client = useConvex()

const displayNameDraft = ref('')
const currentPassword = ref('')
const newPassword = ref('')
const confirmPassword = ref('')

watch(
  convexUser,
  (u) => {
    displayNameDraft.value = typeof u?.name === 'string' ? u.name : ''
  },
  { immediate: true }
)

const saving = ref(false)
const changingPassword = ref(false)

async function saveDisplayName() {
  const trimmed = displayNameDraft.value.trim()
  if (!trimmed) {
    toast.add({
      color: 'warning',
      description: 'Enter a display name.',
      title: 'Required'
    })
    return
  }

  saving.value = true
  try {
    await client.mutation(api.auth.updateDisplayName, { name: trimmed })
    toast.add({
      color: 'success',
      description: 'Your display name is saved.',
      title: 'Saved'
    })
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Could not save display name.'
    toast.add({
      color: 'error',
      description: msg,
      title: 'Error'
    })
  } finally {
    saving.value = false
  }
}

async function changeAccountPassword() {
  if (!currentPassword.value || !newPassword.value || !confirmPassword.value) {
    toast.add({
      color: 'warning',
      description: 'Enter your current password and the new password twice.',
      title: 'Required'
    })
    return
  }

  if ([...newPassword.value].length < 10) {
    toast.add({
      color: 'warning',
      description: 'Use at least 10 characters for the new password.',
      title: 'Password too short'
    })
    return
  }

  if (newPassword.value !== confirmPassword.value) {
    toast.add({
      color: 'warning',
      description: 'The new password fields do not match.',
      title: 'Check password'
    })
    return
  }

  changingPassword.value = true
  try {
    const result = await client.mutation(api.auth.changePassword, {
      currentPassword: currentPassword.value,
      newPassword: newPassword.value,
      signOutOtherSessions: true
    })
    if (!result.success) {
      const messages = {
        INVALID_CREDENTIALS: 'Your current password is incorrect.',
        NOT_LOGGED_IN: 'Please sign in again.',
        PASSWORD_HAS_SURROUNDING_WHITESPACE: 'Remove spaces at the beginning or end.',
        PASSWORD_TOO_COMMON: 'Choose a less common password.',
        PASSWORD_TOO_LONG: 'Use at most 100 characters.',
        PASSWORD_TOO_SHORT: 'Use at least 10 characters.',
        RATE_LIMITED: 'Wait a minute before trying again.'
      }
      toast.add({ color: 'error', description: messages[result.userError.error], title: 'Update failed' })
      return
    }

    currentPassword.value = ''
    newPassword.value = ''
    confirmPassword.value = ''
    toast.add({
      color: 'success',
      description: 'Your password is updated.',
      title: 'Password changed'
    })
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Could not update password.'
    toast.add({
      color: 'error',
      description: msg,
      title: 'Error'
    })
  } finally {
    changingPassword.value = false
  }
}
</script>

<template>
  <div class="mx-auto w-full min-w-0 max-w-2xl space-y-6">
    <UCard>
      <template #header>
        <div>
          <h1 class="font-semibold text-highlighted">
            Account
          </h1>
          <p class="mt-1 text-sm text-muted">
            Set how your name appears on community updates published from this site.
          </p>
        </div>
      </template>

      <div
        v-if="loadingAuth"
        aria-live="polite"
        class="text-sm text-muted"
        role="status"
      >
        Loading…
      </div>

      <div
        v-else-if="!convexUser"
        class="text-sm text-muted"
      >
        Sign in required.
      </div>

      <form
        v-else
        class="space-y-5"
        novalidate
        @submit.prevent="saveDisplayName"
      >
        <UFormField
          label="Display name"
          name="display-name"
          required
          hint="Shown as the author name on HOA updates."
        >
          <UInput
            id="display-name"
            v-model="displayNameDraft"
            autocomplete="name"
            class="w-full"
            maxlength="160"
            placeholder="e.g. Jamie Board Member"
          />
        </UFormField>

        <UAlert
          v-if="operatorProfile && operatorProfile.role !== 'boardMember'"
          color="warning"
          variant="soft"
          icon="i-lucide-info"
          title="Limited publishing access"
          description="Only the Board member role can publish HOA updates here. You can still save your display name for signed content."
        />

        <UButton
          color="primary"
          class="w-full sm:w-auto"
          :loading="saving"
          type="submit"
        >
          Save display name
        </UButton>
      </form>
    </UCard>

    <UCard v-if="convexUser">
      <template #header>
        <div>
          <h2 class="font-semibold text-highlighted">
            Password
          </h2>
          <p class="mt-1 text-sm text-muted">
            Change the password used for this admin account. Other active sessions will be signed out.
          </p>
        </div>
      </template>

      <form
        class="space-y-5"
        novalidate
        @submit.prevent="changeAccountPassword"
      >
        <UFormField
          label="Current password"
          name="current-password"
          required
        >
          <UInput
            id="current-password"
            v-model="currentPassword"
            autocomplete="current-password"
            class="w-full"
            type="password"
          />
        </UFormField>

        <UFormField
          label="New password"
          name="new-password"
          required
          hint="10–100 characters."
        >
          <UInput
            id="new-password"
            v-model="newPassword"
            autocomplete="new-password"
            class="w-full"
            type="password"
          />
        </UFormField>

        <UFormField
          label="Confirm new password"
          name="confirm-password"
          required
        >
          <UInput
            id="confirm-password"
            v-model="confirmPassword"
            autocomplete="new-password"
            class="w-full"
            type="password"
          />
        </UFormField>

        <UButton
          color="primary"
          icon="i-lucide-key-round"
          class="w-full sm:w-auto"
          :loading="changingPassword"
          type="submit"
        >
          Change password
        </UButton>
      </form>
    </UCard>

    <p
      v-if="convexUser?.email"
      class="mt-6 text-xs text-muted"
    >
      Signed in as {{ convexUser.email }}
    </p>
  </div>
</template>
