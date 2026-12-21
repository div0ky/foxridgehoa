import type { MutationCtx } from './_generated/server'
import type { operatorRole } from './schema'
import type { Infer } from 'convex/values'

import { DEFAULT_MIN_PASSWORD_LENGTH } from '@convex-dev/auth/methods/username-password'
import { ConvexError } from 'convex/values'

import { operatorLogin } from '../shared/operatorLogin'
import { components } from './_generated/api'

// Bootstrap and invitations run in a single transaction, without creating a
// session for the recipient. Conflicts must never change an existing role.
export async function signUpAndInsertOperatorProfile(params: {
  ctx: MutationCtx
  email: string
  name: string
  password: string
  role: Infer<typeof operatorRole>
}) {
  const { ctx, password, role } = params
  const email = params.email.trim().toLowerCase()
  const name = params.name.trim()
  if (!name || name.length > 160 || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    throw new ConvexError('Provide a valid name and email address.')

  const userId = await ctx.db.insert('operatorProfiles', { email, name, role })
  const login = await ctx.runMutation(components.authUsername.public.setUsername, {
    userId,
    username: await operatorLogin(email)
  })
  if (!login.success)
    throw new ConvexError(login.userError.error === 'USERNAME_TAKEN' ? 'An account already exists for this email.' : 'Invalid email address.')

  const result = await ctx.runMutation(components.authPassword.public._internal_dangerous_setPassword, {
    minimumLength: DEFAULT_MIN_PASSWORD_LENGTH,
    password,
    userId
  })
  if (!result.success)
    throw new ConvexError(result.userError.error)

  await ctx.runMutation(components.auth.public.markUserIdCreated, { userId })
  return { data: { operatorProfileId: userId, userEmail: email }, ok: true as const }
}
