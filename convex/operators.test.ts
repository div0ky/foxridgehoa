/// <reference types="vite/client" />

import { registerPassword } from '@convex-dev/auth/components/password/test'
import { registerUsername } from '@convex-dev/auth/components/username/test'
import { registerCore, sessionIdentity } from '@convex-dev/auth/test'
import { convexTest } from 'convex-test'
import { afterEach, expect, test, vi } from 'vitest'

import { operatorLogin } from '../shared/operatorLogin'
import { api, internal } from './_generated/api'
import schema from './schema'

const modules = import.meta.glob(['./**/*.ts', '!./**/*.test.ts'])
const board = {
  bootstrapSecret: 'local-test-only',
  email: 'board@example.org',
  name: 'Test Board Member',
  password: 'only for this temporary fixture'
}

function setup() {
  const t = convexTest(schema, modules)
  vi.stubEnv('CONVEX_CLOUD_URL', 'https://test.convex.cloud')
  registerCore(t)
  registerUsername(t)
  registerPassword(t)
  vi.stubEnv('OPERATOR_BOOTSTRAP_SECRET', board.bootstrapSecret)
  vi.stubEnv('RESEND_API_KEY', 'local-test-only')
  vi.stubEnv('RESEND_FROM', 'test@example.org')
  vi.stubEnv('SITE_URL', 'https://example.org')
  return t
}

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

async function login(t: ReturnType<typeof setup>, email: string, password: string) {
  const result = await t.mutation(api.auth.signInWithUsernamePassword, {
    password,
    username: await operatorLogin(email)
  })
  if (result.status !== 'complete')
    throw new Error(result.userError.error)
  return { client: t.withIdentity(sessionIdentity(result.tokens)) }
}

test('invitation requires an authenticated board member', async () => {
  const t = setup()
  await expect(t.action(api.operators.inviteOperator, {
    email: 'new@example.com',
    name: 'New Operator',
    role: 'managementCompany'
  })).rejects.toThrow(/unauthenticated/i)
})

test('a duplicate invitation cannot elevate an existing account or create an orphan profile', async () => {
  const t = setup()
  await t.mutation(internal.bootstrapFirst.bootstrapFirstOperator, board)
  const { client } = await login(t, board.email.toUpperCase(), board.password)
  const invite = {
    email: 'management@example.org',
    name: 'Test Manager',
    password: 'a second temporary fixture',
    role: 'managementCompany' as const
  }
  await client.mutation(internal.operators.provisionOperatorInternal, invite)
  await expect(client.mutation(internal.operators.provisionOperatorInternal, {
    ...invite, email: invite.email.toUpperCase(), role: 'boardMember'
  })).rejects.toThrow(/already exists/i)
  const manager = await login(t, invite.email, invite.password)
  await expect(manager.client.query(api.operatorProfiles.getMyOperatorProfile, {}))
    .resolves.toMatchObject({ data: { profile: { role: 'managementCompany' } } })
  await expect(manager.client.action(api.operators.inviteOperator, { email: board.email, name: board.name, role: 'boardMember' }))
    .rejects.toThrow(/only board members/i)
  expect(await t.run(ctx => ctx.db.query('operatorProfiles').take(3))).toHaveLength(2)
})

test('password changes revoke other sessions, including a still-valid access token', async () => {
  const t = setup()
  await t.mutation(internal.bootstrapFirst.bootstrapFirstOperator, board)
  const first = await login(t, board.email, board.password)
  const second = await login(t, board.email, board.password)
  await first.client.mutation(api.auth.updateDisplayName, { name: ' Updated Name ' })
  const newPassword = 'replacement for this fixture'
  await expect(first.client.mutation(api.auth.changePassword, {
    currentPassword: board.password, newPassword, signOutOtherSessions: true
  })).resolves.toEqual({ success: true })
  await expect(second.client.query(api.auth.getCurrentUser, {})).resolves.toMatchObject({ user: null })
  await expect(second.client.mutation(api.auth.updateDisplayName, { name: 'Revoked' })).rejects.toThrow(/unauthenticated/i)
  await expect(first.client.query(api.auth.getCurrentUser, {})).resolves.toMatchObject({ user: { name: 'Updated Name' } })
  await expect(login(t, board.email, board.password)).rejects.toThrow(/INVALID_CREDENTIALS/)
  await login(t, board.email, newPassword)
})

test('board invitations work without public sign-up and support long addresses', async () => {
  const t = setup()
  const send = vi.fn(async () => new Response('{}'))
  vi.stubGlobal('fetch', send)
  await t.mutation(internal.bootstrapFirst.bootstrapFirstOperator, board)
  await expect(t.mutation(internal.admin.bootstrap.bootstrapFirstOperator, board)).rejects.toThrow(/already completed/i)
  const { client } = await login(t, board.email, board.password)
  const email = 'a'.repeat(60) + '@' + 'b'.repeat(50) + '.org'
  const result = await client.action(api.operators.inviteOperator, {
    email,
    name: 'Test Owner',
    role: 'homeOwner'
  })
  expect(send).toHaveBeenCalledOnce()
  expect(result.data.inviteEmailSent).toBe(true)
  const owner = await login(t, email, result.data.temporaryPassword)
  await expect(owner.client.query(api.operatorProfiles.getMyOperatorProfile, {}))
    .resolves.toMatchObject({ data: { profile: { operatorProfileId: result.data.operatorProfileId, role: 'homeOwner' } } })
  await expect(owner.client.mutation(api.siteBanner.clearSiteBanner, {})).rejects.toThrow(/only board members/i)
})
