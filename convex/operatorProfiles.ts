import type { QueryCtx } from './_generated/server'

import { getAuthUserId } from '@convex-dev/auth/server'

import { query } from './_generated/server'

export async function currentOperator(ctx: QueryCtx) {
  const id = await getAuthUserId<'operatorProfiles'>(ctx)
  return id ? await ctx.db.get('operatorProfiles', id) : null
}

export const getMyOperatorProfile = query({
  args: {},
  handler: async (ctx) => {
    const doc = await currentOperator(ctx)
    const profile = doc ? { operatorProfileId: doc._id, role: doc.role } : null
    return { data: { profile }, ok: true as const }
  }
})
