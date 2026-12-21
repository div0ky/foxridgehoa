import { defineSchema, defineTable } from 'convex/server'
import { v } from 'convex/values'

// @convex-dev/auth 2.1.0 components/password/schema.ts
export default defineSchema({
  passwords: defineTable({
    passwordHashPHC: v.string(),
    userId: v.string()
  }).index('by_userId', ['userId'])
})
