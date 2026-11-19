import { format } from 'date-fns'
import type { WorkEntry } from './entries'

/**
 * Sample journal used by /demo so a reviewer can see the product without
 * creating an account. Dates are relative to today, so the feed always looks
 * alive and the streak figures stay believable.
 */

const dayKey = (offset: number) => {
  const d = new Date()
  d.setDate(d.getDate() - offset)
  return format(d, 'yyyy-MM-dd')
}

const at = (offset: number, hour: number) => {
  const d = new Date()
  d.setDate(d.getDate() - offset)
  d.setHours(hour, 0, 0, 0)
  return d.toISOString()
}

interface DemoSeed {
  dayOffset: number
  hour: number
  category: string
  title: string
  description: string
  skills: string[]
}

const SEEDS: DemoSeed[] = [
  {
    dayOffset: 0,
    hour: 18,
    category: 'Development',
    title: 'Shipped the signed-URL proof uploader',
    description:
      'Replaced public storage URLs with short-lived signed links. Files now live in a private bucket and only the owner can mint a URL.',
    skills: ['Next.js', 'Supabase', 'TypeScript'],
  },
  {
    dayOffset: 0,
    hour: 10,
    category: 'DSA',
    title: 'Four sliding-window problems, one pattern',
    description: 'Longest substring without repeats, minimum window substring, and two easier variants. The shrink condition is the whole trick.',
    skills: ['Sliding Window', 'Strings'],
  },
  {
    dayOffset: 1,
    hour: 20,
    category: 'System Design',
    title: 'Drafted the schema for daily logs',
    description: 'One daily log per user per date, entries hang off it. Unique index on (userId, date) so a double submit cannot fork a day.',
    skills: ['PostgreSQL', 'Prisma'],
  },
  {
    dayOffset: 1,
    hour: 9,
    category: 'Research',
    title: 'Read up on React Server Components',
    description: 'Understanding where the client boundary actually sits — and why the dashboard fetches in a client component here.',
    skills: ['Next.js', 'React'],
  },
  {
    dayOffset: 2,
    hour: 21,
    category: 'Development',
    title: 'Fixed the streak recompute edge case',
    description: 'A backdated entry used to break the count. Recomputing from the full date list and writing a unit test for the gap case.',
    skills: ['TypeScript', 'Testing', 'date-fns'],
  },
  {
    dayOffset: 2,
    hour: 11,
    category: 'DSA',
    title: 'Hash-map drills and a recap sheet',
    description: 'Two-sum variants plus a one-page recap of when a map beats sorting.',
    skills: ['Hash Map', 'Complexity'],
  },
  {
    dayOffset: 3,
    hour: 19,
    category: 'Development',
    title: 'Wired JWT auth into middleware',
    description: 'Protected routes now redirect before the page renders, so an expired cookie never flashes dashboard chrome.',
    skills: ['JWT', 'Next.js', 'Middleware'],
  },
  {
    dayOffset: 4,
    hour: 16,
    category: 'Design',
    title: 'Wrote the empty-state copy',
    description: '“Your journal is blank” beats “No data found”. One sentence on what to do next, one button that does it.',
    skills: ['UX Writing', 'Product'],
  },
  {
    dayOffset: 5,
    hour: 14,
    category: 'DevOps',
    title: 'Set up the storage buckets and policies',
    description: 'Private bucket, owner-scoped policy, 4MB ceiling to stay under the serverless body limit.',
    skills: ['Supabase', 'Storage'],
  },
  {
    dayOffset: 6,
    hour: 12,
    category: 'Research',
    title: 'Drew the architecture for the README',
    description: 'Route handler → Prisma → Postgres, with the storage path drawn separately so proof files never touch the DB.',
    skills: ['Documentation', 'Architecture'],
  },
]

export function buildDemoJournal() {
  const entries: WorkEntry[] = SEEDS.map((seed, index) => ({
    id: `demo-entry-${index + 1}`,
    date: dayKey(seed.dayOffset),
    category: seed.category,
    title: seed.title,
    description: seed.description,
    skills: seed.skills,
    filePath: '',
    fileName: '',
    fileType: '',
    createdAt: at(seed.dayOffset, seed.hour),
  })).sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  const skillCounts = new Map<string, { label: string; count: number }>()
  for (const entry of entries) {
    for (const skill of entry.skills) {
      const key = skill.toLowerCase()
      const existing = skillCounts.get(key)
      if (existing) existing.count += 1
      else skillCounts.set(key, { label: skill, count: 1 })
    }
  }
  const skillMap = Array.from(skillCounts.values()).sort((a, b) => b.count - a.count)

  const days = Array.from(new Set(entries.map((entry) => entry.date))).sort().reverse()
  const today = format(new Date(), 'yyyy-MM-dd')
  let currentStreak = 0
  const cursor = new Date()
  for (;;) {
    if (!days.includes(format(cursor, 'yyyy-MM-dd'))) break
    currentStreak += 1
    cursor.setDate(cursor.getDate() - 1)
  }

  const weekStart = new Date()
  weekStart.setDate(weekStart.getDate() - 6)
  const weekKey = format(weekStart, 'yyyy-MM-dd')

  return {
    entries,
    skillMap,
    stats: {
      currentStreak,
      longestStreak: Math.max(currentStreak, 7),
      totalDays: days.length,
      totalEntries: entries.length,
      totalSkills: skillMap.length,
      weekEntries: entries.filter((entry) => entry.date >= weekKey).length,
    },
    todayCount: entries.filter((entry) => entry.date === today).length,
  }
}
