// Copied into the staging Convex directory by prepare.sh. Runs in one
// transaction. No emails, credentials, or session tokens leave the deployment.
import { v } from 'convex/values'

import { operatorLogin } from '../shared/operatorLogin'
import { components } from './_generated/api'
import { internalMutation } from './_generated/server'

export const migrate = internalMutation({
  args: { expectedCount: v.number() },
  handler: async (ctx, { expectedCount }) => {
    const profiles = await ctx.db.query('operatorProfiles').take(101)
    if (profiles.length !== expectedCount || !expectedCount || expectedCount > 100)
      throw new Error('Unexpected operator count. Check the target deployment.')
    const ids = new Set<string>()
    for (const profile of profiles) {
      const legacy = profile.authUserId
      if (!legacy || ids.has(legacy))
        throw new Error('Missing or duplicate operator link.')
      ids.add(legacy)
      const user = await ctx.runQuery(components.betterAuth.adapter.findOne, {
        model: 'user',
        where: [{ field: '_id', value: legacy }]
      })
      const account = await ctx.runQuery(components.betterAuth.adapter.findOne, {
        model: 'account',
        where: [{ field: 'userId', value: legacy }, { field: 'providerId', value: 'credential' }]
      })
      if (user?._id !== legacy || !user?.email || account?.userId !== legacy || !account?.password)
        throw new Error('Expected a linked password account.')
      const userId = profile._id
      const email = user.email.trim().toLowerCase()
      const username = await operatorLogin(email)
      const previous = await ctx.runQuery(components.authUsername.public.getUsername, { userId })
      if (previous !== null && previous !== username)
        throw new Error('Refusing to change an existing login.')
      const result = await ctx.runMutation(components.authUsername.public.setUsername, { userId, username })
      if (!result.success)
        throw new Error('Duplicate or invalid email.')
      await ctx.runMutation(components.authPassword.import.importCredential, {
        credential: account.password,
        userId
      })
      await ctx.runMutation(components.auth.public.markUserIdCreated, { userId })
      if (!profile.email)
        await ctx.db.patch(userId, { email, name: user.name })
    }
    return { migrated: profiles.length }
  }
})
