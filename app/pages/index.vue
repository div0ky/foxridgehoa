<script setup lang="ts">
import { computed } from 'vue'

import { hoaDuesNotice } from '~/config/hoa-dues'
import { normalizeImportantDocumentIcon } from '~/config/important-document-icons'
import {
  communityUpdateHeadline,
  formatCommunityUpdateIsoDateTime,
  getCommunityUpdatePostedAtLabel
} from '~/utils/communityUpdateExcerpt'
import { getHoaCurrentMonth } from '~/utils/hoaMeetingDisplay'

const runtimeConfig = useRuntimeConfig()
const canonicalHomeUrl = `${runtimeConfig.public.siteUrl.replace(/\/+$/, '')}/`

useSeoMeta({
  description: 'Official community information, updates, meetings, and resident resources for Fox Ridge HOA in Wentzville, Missouri.',
  ogDescription: 'Official community information, updates, meetings, and resident resources for Fox Ridge HOA in Wentzville, Missouri.',
  ogTitle: 'Fox Ridge HOA · Wentzville, Missouri',
  ogType: 'website',
  ogUrl: canonicalHomeUrl,
  title: 'Fox Ridge HOA · Wentzville, Missouri'
})

useHead({
  link: [
    {
      href: canonicalHomeUrl,
      rel: 'canonical'
    }
  ]
})

const [
  { documents, isPending: importantDocumentsPending },
  {
    displayYear: hoaMeetingsDisplayYear,
    isPending: hoaMeetingsPending,
    meetingRows: hoaMeetingRows,
    schedule: hoaMeetingSchedule
  },
  { isPending: communityUpdatesPending, updates: recentCommunityUpdates }
] = await Promise.all([
  useImportantDocuments(),
  usePublicMeetingSchedule(),
  usePublicCommunityUpdates(3)
])

const showImportantDocuments = computed(
  () => !importantDocumentsPending.value && documents.value.length > 0
)

const showCommunityUpdatesTeaser = computed(
  () => !communityUpdatesPending.value && recentCommunityUpdates.value.length > 0
)

const communityUpdateTeasers = computed(() =>
  recentCommunityUpdates.value.map(update => ({
    authorDisplayName: update.authorDisplayName,
    headline: communityUpdateHeadline(update.bodyMarkdown),
    id: update.id,
    imageUrls: update.imageUrls,
    postedAt: update.postedAt,
    postedAtIso: formatCommunityUpdateIsoDateTime(update.postedAt),
    postedAtLabel: getCommunityUpdatePostedAtLabel({ postedAt: update.postedAt })
  }))
)

const currentMonth = getHoaCurrentMonth()
const showWinterDuesNotice = [0, 1, 11].includes(currentMonth)

type BoardMemberCard = {
  imageSrc?: string
  name: string
  role: string
  termYear: number
}

const boardMembers: BoardMemberCard[] = [
  {
    name: 'Tim Soberg',
    role: 'President',
    termYear: 2026
  },
  {
    name: 'Andrew Martin',
    role: 'Board Member',
    termYear: 2027
  },
  {
    imageSrc: '/images/board/aaron-spurlock.webp',
    name: 'Aaron Spurlock',
    role: 'Board Member',
    termYear: 2028
  }
]

const amenities = [
  {
    description: 'Well-maintained properties in a family-friendly neighborhood',
    icon: 'lucide:house',
    title: 'Beautiful Homes'
  },
  {
    description: 'Scenic paths throughout the neighborhood for walking and jogging',
    icon: 'lucide:map',
    title: 'Walking Paths'
  },
  {
    description: 'Safe outdoor play areas for children and families',
    icon: 'lucide:puzzle',
    title: 'Playgrounds'
  },
  {
    description: 'Primarily in the highly-rated Wentzville School District, with parts in the Fort Zumwalt District.',
    icon: 'lucide:graduation-cap',
    title: 'Excellent Schools'
  }
]

const helpfulLinks = [
  {
    description: hoaDuesNotice.description,
    icon: 'lucide:info',
    linkLabel: hoaDuesNotice.linkLabel,
    title: hoaDuesNotice.title,
    to: hoaDuesNotice.to
  },
  {
    description: 'Request resale and closing documents through GS Phillips.',
    href: 'https://www.gsphillips.com/resale-documents',
    icon: 'lucide:copy',
    linkLabel: 'Request Documents',
    title: 'Closing / Resale Documents'
  }
]

function iconForImportantDoc(icon?: string) {
  return normalizeImportantDocumentIcon(icon?.trim())
}
</script>

<template>
  <div>
    <!-- Hero Section: M3 Expressive with mesh gradient and decorative elements -->
    <M3Section
      id="hero"
      background="mesh"
      padding="xl"
    >
      <!-- Decorative circles -->
      <template #background>
        <div class="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-primary-400/10 blur-3xl" />
        <div class="pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-primary-500/10 blur-3xl" />
      </template>

      <div class="mx-auto max-w-4xl text-center">
        <M3Badge
          variant="soft"
          size="md"
          class="mb-6 inline-flex"
        >
          <Icon
            name="lucide:map-pin"
            class="mr-1.5 h-4 w-4"
          />
          Wentzville, Missouri
        </M3Badge>
        <h1 class="mb-6 font-display text-display-lg tracking-tight text-slate-900 dark:text-white">
          Welcome to
          <span class="text-primary-600 dark:text-primary-400">Fox Ridge</span>
        </h1>
        <p class="mb-10 text-xl leading-relaxed text-slate-600 dark:text-slate-400">
          A beautiful community where neighbors become friends.<br class="hidden sm:block">
          Your home for community updates, board information, and resources.
        </p>
        <div class="flex flex-col justify-center gap-4 sm:flex-row">
          <M3Button
            variant="primary"
            size="lg"
            to="/updates"
            icon="lucide:newspaper"
            class="w-full sm:w-auto"
          >
            Community Updates
          </M3Button>
          <M3Button
            variant="secondary"
            size="lg"
            href="#about"
            icon="lucide:arrow-down"
            icon-position="right"
            class="w-full sm:w-auto"
          >
            Learn More
          </M3Button>
        </div>

        <M3Card
          v-if="showWinterDuesNotice"
          variant="elevated"
          class="mx-auto mt-10 max-w-3xl border border-primary-200/80 bg-white/90 text-left shadow-xl shadow-primary-500/10 dark:border-primary-800 dark:bg-slate-900/90"
        >
          <div class="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <div class="mb-3 inline-flex items-center gap-2 rounded-full bg-primary-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-primary-700 dark:bg-primary-950/60 dark:text-primary-300">
                <Icon
                  name="lucide:megaphone"
                  class="h-4 w-4"
                />
                Board update
              </div>
              <h2 class="text-2xl font-semibold text-slate-900 dark:text-white">
                {{ hoaDuesNotice.title }}
              </h2>
              <p class="mt-2 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-400">
                {{ hoaDuesNotice.description }}
              </p>
            </div>
            <M3Button
              variant="primary"
              size="lg"
              :to="hoaDuesNotice.to"
              icon="lucide:arrow-right"
              icon-position="right"
              class="w-full md:w-auto md:shrink-0"
            >
              {{ hoaDuesNotice.linkLabel }}
            </M3Button>
          </div>
        </M3Card>
      </div>
    </M3Section>

    <!-- About Section -->
    <M3Section
      id="about"
      background="dim"
      padding="lg"
    >
      <div class="grid items-center gap-10 lg:gap-16 lg:grid-cols-2">
        <div>
          <M3Badge
            variant="soft"
            size="md"
            class="mb-4"
          >
            About Our Community
          </M3Badge>
          <h2 class="mb-6 font-display text-display-sm text-slate-900 dark:text-white">
            A neighborhood built on community values
          </h2>
          <p class="mb-6 text-body-lg leading-relaxed text-slate-600 dark:text-slate-400">
            The Fox Ridge subdivision was established on January 19, 2005. Today it is a family-oriented community dedicated to maintaining high standards of living and fostering a strong sense of community among residents.
          </p>
          <p class="text-body-lg leading-relaxed text-slate-600 dark:text-slate-400">
            Located in the heart of Wentzville, we offer convenient access to excellent schools, shopping centers, parks, and major employment centers while maintaining a peaceful residential atmosphere.
          </p>
        </div>
        <div class="relative">
          <M3Card
            variant="filled"
            class="relative z-10"
          >
            <div class="flex items-start gap-4">
              <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary-500 shadow-lg shadow-primary-500/25">
                <Icon
                  name="lucide:house"
                  class="h-6 w-6 text-white"
                />
              </div>
              <div>
                <h3 class="mb-2 text-lg font-semibold text-slate-900 dark:text-white">
                  Community Focused
                </h3>
                <p class="text-sm text-slate-600 dark:text-slate-400">
                  A neighborhood centered on shared standards, thoughtful stewardship, and resident involvement.
                </p>
              </div>
            </div>
          </M3Card>
          <!-- Decorative offset card -->
          <div class="absolute -bottom-4 -right-4 -z-10 h-full w-full rounded-3xl bg-gradient-to-br from-primary-200 to-primary-300 dark:from-primary-900/40 dark:to-primary-800/40" />
        </div>
      </div>
    </M3Section>

    <!-- Board of Directors Section -->
    <M3Section
      id="board"
      background="default"
      padding="lg"
    >
      <M3SectionHeader
        label="Leadership"
        title="Board of Directors"
        description="Meet the dedicated volunteers who serve our community."
        size="md"
      />
      <div class="mt-12 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
        <M3Card
          v-for="member in boardMembers"
          :key="member.name"
          variant="elevated"
          as="article"
        >
          <div class="mb-4 flex items-start justify-between">
            <div
              class="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-800"
            >
              <img
                v-if="member.imageSrc"
                :src="member.imageSrc"
                :alt="`${member.name}, ${member.role}`"
                width="56"
                height="56"
                class="h-full w-full object-cover object-center"
                decoding="async"
                loading="lazy"
              >
              <Icon
                v-else
                name="lucide:user"
                aria-hidden="true"
                class="h-7 w-7 text-slate-500 dark:text-slate-400"
              />
            </div>
            <span class="rounded-full bg-primary-50 px-3 py-1 text-xs font-medium text-primary-700 dark:bg-primary-950 dark:text-primary-300">
              Until {{ member.termYear }}
            </span>
          </div>
          <h3 class="mb-1 text-lg font-semibold text-slate-900 dark:text-white">
            {{ member.name }}
          </h3>
          <p class="text-sm font-medium text-primary-600 dark:text-primary-400">
            {{ member.role }}
          </p>
        </M3Card>
      </div>
    </M3Section>

    <M3Section
      id="helpful-links"
      background="gradient"
      padding="lg"
    >
      <M3SectionHeader
        label="Resident Resources"
        title="Helpful Links"
        description="Quick access to the resident services people ask for most."
        size="md"
      />
      <div class="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-x-10 md:gap-y-8">
        <M3Card
          v-for="link in helpfulLinks"
          :key="link.title"
          variant="elevated"
          hoverable
          as="article"
          class="group"
        >
          <div class="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-100 transition-colors group-hover:bg-primary-500 dark:bg-primary-900/50 dark:group-hover:bg-primary-600">
            <Icon
              :name="link.icon"
              class="h-6 w-6 text-primary-600 transition-colors group-hover:text-white dark:text-primary-400 dark:group-hover:text-white"
            />
          </div>
          <h3 class="mb-2 break-words text-xl font-semibold text-slate-900 dark:text-white">
            {{ link.title }}
          </h3>
          <p class="mb-5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {{ link.description }}
          </p>
          <M3Button
            variant="ghost"
            size="sm"
            :href="link.href"
            :to="link.to"
            :icon="link.to ? 'lucide:arrow-right' : 'lucide:external-link'"
            icon-position="right"
            class="w-full sm:w-auto"
          >
            {{ link.linkLabel }}
          </M3Button>
        </M3Card>
      </div>
    </M3Section>

    <!-- Amenities Section -->
    <M3Section
      id="amenities"
      background="mesh"
      padding="lg"
    >
      <M3SectionHeader
        label="Community Features"
        title="What Makes Fox Ridge Special"
        description="Discover the amenities and benefits that make our community a great place to call home."
        size="md"
      />
      <div class="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 xl:mt-14 xl:grid-cols-[repeat(auto-fit,minmax(220px,1fr))] xl:gap-7">
        <M3Card
          v-for="amenity in amenities"
          :key="amenity.title"
          variant="elevated"
          as="article"
          class="group"
        >
          <div class="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-100 transition-colors group-hover:bg-primary-500 dark:bg-primary-900/50 dark:group-hover:bg-primary-600">
            <Icon
              :name="amenity.icon"
              class="h-7 w-7 text-primary-600 transition-colors group-hover:text-white dark:text-primary-400 dark:group-hover:text-white"
            />
          </div>
          <h3 class="mb-2 text-lg font-semibold text-slate-900 dark:text-white">
            {{ amenity.title }}
          </h3>
          <p class="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {{ amenity.description }}
          </p>
        </M3Card>
      </div>
    </M3Section>

    <!-- Documents Section (Convex — board uploads) -->
    <M3Section
      v-if="showImportantDocuments"
      id="documents"
      background="dim"
      padding="lg"
    >
      <M3SectionHeader
        label="Resources"
        title="Important Documents"
        description="Access community guidelines, bylaws, and important forms."
        size="md"
      />
      <div class="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-7">
        <M3Card
          v-for="doc in documents"
          :key="doc.id"
          variant="elevated"
          hoverable
          as="article"
          class="group"
        >
          <div class="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 transition-colors group-hover:bg-primary-100 dark:bg-slate-800 dark:group-hover:bg-primary-900/50">
            <Icon
              :name="iconForImportantDoc(doc.icon)"
              class="h-6 w-6 text-slate-500 transition-colors group-hover:text-primary-600 dark:text-slate-400 dark:group-hover:text-primary-400"
            />
          </div>
          <h3 class="mb-2 break-words text-lg font-semibold text-slate-900 dark:text-white">
            {{ doc.title }}
          </h3>
          <p class="mb-4 break-words text-sm text-slate-600 dark:text-slate-400">
            {{ doc.description }}
          </p>
          <div class="flex flex-col gap-2">
            <template
              v-for="(file, fileIndex) in doc.files"
              :key="`${doc.id}-${fileIndex}`"
            >
              <M3Button
                v-if="file.downloadUrl"
                variant="ghost"
                size="sm"
                :href="file.downloadUrl"
                icon="lucide:download"
                icon-position="right"
                class="w-full"
              >
                {{ doc.files.length > 1 ? file.label : 'Download PDF' }}
              </M3Button>
            </template>
          </div>
        </M3Card>
      </div>
    </M3Section>

    <!-- Recent updates preview -->
    <M3Section
      v-if="showCommunityUpdatesTeaser"
      id="updates"
      background="default"
      padding="lg"
    >
      <M3SectionHeader
        label="Stay Informed"
        title="Recent Posts"
        description="Updates and reminders from the board."
        size="md"
      />
      <div class="mt-12 grid grid-cols-1 gap-7 md:grid-cols-3">
        <M3Card
          v-for="update in communityUpdateTeasers"
          :key="update.id"
          variant="elevated"
          hoverable
          as="article"
        >
          <div
            v-if="update.imageUrls[0]"
            class="relative -mx-5 -mt-5 mb-4 overflow-hidden rounded-t-[var(--radius-2xl,1rem)] sm:-mx-6 sm:-mt-6"
          >
            <img
              :src="update.imageUrls[0]"
              alt=""
              class="h-36 w-full object-cover"
              decoding="async"
              loading="lazy"
            >
          </div>
          <h3 class="mb-4 line-clamp-4 break-words text-xl font-semibold leading-snug text-slate-900 dark:text-white">
            <NuxtLink
              :to="`/updates/${update.id}`"
              class="rounded transition-colors hover:text-primary-700 focus-ring dark:hover:text-primary-400"
            >
              {{ update.headline }}
            </NuxtLink>
          </h3>
          <div class="mb-4 flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
            <Icon
              name="lucide:circle-user-round"
              aria-hidden="true"
              class="h-4 w-4 shrink-0"
            />
            <span class="min-w-0 break-words">{{ update.authorDisplayName }}</span>
            <span
              aria-hidden="true"
              class="text-slate-300 dark:text-slate-600"
            >•</span>
            <time :datetime="update.postedAtIso">
              {{ update.postedAtLabel }}
            </time>
          </div>
          <M3Button
            variant="ghost"
            size="sm"
            :to="`/updates/${update.id}`"
            icon="lucide:arrow-right"
            icon-position="right"
            class="w-full sm:w-auto"
          >
            Read more
          </M3Button>
        </M3Card>
      </div>
      <div class="mt-12 text-center md:mt-14">
        <M3Button
          variant="secondary"
          size="md"
          to="/updates"
          icon="lucide:newspaper"
        >
          View all updates
        </M3Button>
      </div>
    </M3Section>

    <!-- Contact Section -->
    <M3Section
      id="contact"
      background="mesh"
      padding="lg"
    >
      <div class="grid items-start gap-10 lg:grid-cols-2 lg:gap-14">
        <div>
          <M3Badge
            variant="soft"
            size="md"
            class="mb-4"
          >
            Get in Touch
          </M3Badge>
          <h2 class="mb-6 font-display text-display-sm text-slate-900 dark:text-white">
            We're here to help
          </h2>
          <p class="mb-8 text-body-lg leading-relaxed text-slate-600 dark:text-slate-400">
            Have questions or concerns? Our board members are always happy to hear from community members. Reach out and we'll get back to you as soon as possible.
          </p>

          <div class="space-y-3 sm:space-y-4">
            <NuxtLink
              to="/contact-the-board"
              class="flex items-center gap-4 rounded-2xl bg-surface-elevated p-4 shadow-soft transition-shadow duration-300 hover:shadow-soft-lg focus-ring sm:p-5 dark:bg-slate-800"
            >
              <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-100 dark:bg-primary-900/50">
                <Icon
                  name="lucide:mail"
                  class="h-6 w-6 text-primary-600 dark:text-primary-400"
                />
              </div>
              <div class="min-w-0">
                <p class="text-sm text-slate-500 dark:text-slate-400">
                  Contact the Board
                </p>
                <p class="break-words font-medium text-slate-900 dark:text-white">
                  Send a message
                </p>
              </div>
            </NuxtLink>
            <div class="flex items-center gap-4 rounded-2xl bg-surface-elevated p-4 shadow-soft sm:p-5 dark:bg-slate-800">
              <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-100 dark:bg-primary-900/50">
                <Icon
                  name="lucide:map-pin"
                  class="h-6 w-6 text-primary-600 dark:text-primary-400"
                />
              </div>
              <div class="min-w-0">
                <p class="text-sm text-slate-500 dark:text-slate-400">
                  Location
                </p>
                <p class="break-words font-medium text-slate-900 dark:text-white">
                  Wentzville, MO 63385
                </p>
              </div>
            </div>
          </div>
        </div>

        <M3Card
          variant="elevated"
          class="lg:mt-12"
        >
          <div class="flex items-center gap-4 border-b border-slate-100 pb-6 dark:border-slate-700">
            <div class="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-500 shadow-lg shadow-primary-500/25">
              <Icon
                name="lucide:calendar"
                class="h-6 w-6 text-white"
              />
            </div>
            <div>
              <h3 class="font-semibold text-slate-900 dark:text-white">
                {{ hoaMeetingsDisplayYear }} HOA Meetings
              </h3>
              <p class="text-sm text-slate-600 dark:text-slate-400">
                Board meetings are closed to residents
              </p>
            </div>
          </div>
          <div class="pt-6">
            <div
              v-if="hoaMeetingsPending"
              class="text-sm text-slate-500 dark:text-slate-400"
              role="status"
            >
              Loading…
            </div>
            <p
              v-else-if="!hoaMeetingSchedule"
              class="text-sm text-slate-600 dark:text-slate-400"
            >
              New meeting dates for this year are to be determined.
            </p>
            <div
              v-else
              class="space-y-3 text-sm text-slate-600 dark:text-slate-400"
            >
              <div
                v-for="(row, index) in hoaMeetingRows"
                :key="`${row.kind}-${row.atMs}-${index}`"
                class="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                :class="[
                  row.kind === 'annual' && 'border-t border-slate-100 pt-3 dark:border-slate-700',
                  row.isPast && 'opacity-80'
                ]"
              >
                <span
                  class="shrink-0"
                  :class="row.isPast && 'line-through'"
                >{{ row.displayTime }}</span>
                <span
                  class="break-words font-medium text-slate-900 dark:text-white sm:text-right"
                  :class="row.isPast && 'line-through'"
                >{{ row.label }}</span>
              </div>
            </div>
          </div>
        </M3Card>
      </div>
    </M3Section>
  </div>
</template>
