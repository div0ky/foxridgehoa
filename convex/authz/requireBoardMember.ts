import type { QueryCtx } from '../_generated/server'

import { ConvexError } from 'convex/values'

import { currentOperator } from '../operatorProfiles'

export async function requireBoardMember(ctx: QueryCtx) {
  const profile = await currentOperator(ctx)
  if (!profile)
    throw new ConvexError('Unauthenticated.')
  if (profile.role !== 'boardMember')
    throw new ConvexError('Only board members can perform this action.')
  return profile
}
