import { defineSchema, defineTable } from 'convex/server'
import { v } from 'convex/values'

export const operatorRole = v.union(
  v.literal('homeOwner'),
  v.literal('boardMember'),
  v.literal('managementCompany')
)

const importantDocumentFileEntry = v.object({
  label: v.string(),
  storageId: v.id('_storage')
})

const communityUpdateImageEntry = v.object({
  storageId: v.id('_storage')
})

export default defineSchema({
  boardContactRouting: defineTable({
    recipients: v.array(
      v.object({
        displayName: v.string(),
        email: v.string()
      })
    ),
    updatedAt: v.number()
  }),

  boardContactSubmissions: defineTable({
    emailDeliveryStatus: v.union(
      v.literal('pending'),
      v.literal('sending'),
      v.literal('sent'),
      v.literal('failed'),
      v.literal('skipped_no_recipients')
    ),
    emailLastError: v.optional(v.string()),
    message: v.string(),
    resendEmailId: v.optional(v.string()),
    streetAddress: v.string(),
    submitterName: v.string()
  }),

  communityUpdates: defineTable({
    authorDisplayName: v.string(),
    bodyMarkdown: v.string(),
    createdAt: v.number(),
    images: v.array(communityUpdateImageEntry),
    postedAt: v.optional(v.number()),
    postedByAuthUserId: v.string(),
    updatedAt: v.number()
  })
    .index('by_createdAt', ['createdAt'])
    .index('by_postedAt', ['postedAt']),

  importantDocuments: defineTable({
    description: v.string(),
    files: v.array(importantDocumentFileEntry),
    icon: v.optional(v.string()),
    sortOrder: v.number(),
    title: v.string()
  }).index('by_sortOrder', ['sortOrder']),

  meetingSchedules: defineTable({
    annualMeeting: v.number(),
    boardMeetings: v.array(v.number()),
    updatedAt: v.number(),
    year: v.number()
  }).index('by_year', ['year']),

  operatorProfiles: defineTable({
    // Retain the original author key on migrated accounts for historical posts.
    authUserId: v.optional(v.string()),
    email: v.string(),
    name: v.string(),
    role: operatorRole
  }),

  siteBanner: defineTable({
    body: v.string(),
    showUntil: v.number(),
    updatedAt: v.number()
  })
})
