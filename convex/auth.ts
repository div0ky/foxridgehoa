import { setupUsernamePassword } from '@convex-dev/auth/methods/username-password/server'
import { setupConvexAuth } from '@convex-dev/auth/server'
import { ConvexError, v } from 'convex/values'

import { components, internal } from './_generated/api'
import { internalMutation, mutation, query } from './_generated/server'
import { currentOperator } from './operatorProfiles'

const auth = setupConvexAuth({ component: components.auth, usersTable: 'operatorProfiles' })
export const { refreshSession, signOut } = auth

// Accounts are provisioned by the board. Never export the sign-up mutation.
export const rejectSignUp = internalMutation({
  args: { method: v.object({ name: v.literal('usernamePassword'), profile: v.object({}) }) },
  handler: async () => {
    throw new ConvexError('An invitation is required.')
  },
  returns: v.id('operatorProfiles')
})

export const { changePassword, signInWithUsernamePassword } = setupUsernamePassword(auth, {
  component: components.authPassword,
  usernameComponent: components.authUsername
}).attachUserCallbacks({ createUser: internal.auth.rejectSignUp })

export const getCurrentUser = query({
  args: {},
  handler: async (ctx) => {
    const profile = await currentOperator(ctx)
    const user = profile ? { email: profile.email, name: profile.name } : null
    return { ok: true as const, user }
  }
})

export const updateDisplayName = mutation({
  args: { name: v.string() },
  handler: async (ctx, args) => {
    const profile = await currentOperator(ctx)
    if (!profile)
      throw new ConvexError('Unauthenticated.')
    const name = args.name.trim()
    if (!name || name.length > 160)
      throw new ConvexError('Enter a display name of 1 to 160 characters.')
    await ctx.db.patch(profile._id, { name })
  }
})
