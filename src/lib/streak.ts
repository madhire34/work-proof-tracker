import { prisma } from './prisma'
import { format, parseISO, startOfWeek, subDays, differenceInCalendarDays } from 'date-fns'
import { MILESTONES, MILESTONE_IDS } from './constants'
import { uniqueSkillsFromNotes } from './entries'

export interface StreakSummary {
  currentStreak: number
  longestStreak: number
  totalDays: number
  lastActiveDate: string | null
}

export async function seedMilestones() {
  for (const milestone of MILESTONES) {
    const id = milestone.name.replace(/[^a-z0-9]+/gi, '-').toLowerCase()
    await prisma.milestone.upsert({
      where: { id },
      create: { id, ...milestone, category: null },
      update: {
        name: milestone.name,
        description: milestone.description,
        icon: milestone.icon,
        type: milestone.type,
        threshold: milestone.threshold,
      },
    })
  }
}

async function ensureMilestones() {
  const existing = await prisma.milestone.count({ where: { id: { in: MILESTONE_IDS } } })
  if (existing < MILESTONE_IDS.length) await seedMilestones()
}

/**
 * Rebuilds the streak from the days that actually contain work entries.
 * Safe to call after every create/delete, so edits can never skew it.
 */
export async function recomputeStreak(userId: string): Promise<{
  streak: StreakSummary
  newMilestones: string[]
}> {
  const logs = await prisma.dailyLog.findMany({
    where: { userId, uploads: { some: {} } },
    select: { date: true },
    distinct: ['date'],
    orderBy: { date: 'asc' },
  })

  const dates = logs.map((log) => log.date)
  const dateSet = new Set(dates)

  // Longest consecutive run of active days.
  let longestStreak = 0
  let run = 0
  let previous: string | null = null
  for (const date of dates) {
    if (previous && differenceInCalendarDays(parseISO(date), parseISO(previous)) === 1) {
      run += 1
    } else {
      run = 1
    }
    longestStreak = Math.max(longestStreak, run)
    previous = date
  }

  // Current run ending today (or yesterday, so a streak survives until midnight).
  const today = format(new Date(), 'yyyy-MM-dd')
  const yesterday = format(subDays(new Date(), 1), 'yyyy-MM-dd')
  let cursor = dateSet.has(today) ? today : dateSet.has(yesterday) ? yesterday : null
  let currentStreak = 0
  while (cursor) {
    currentStreak += 1
    const before = format(subDays(parseISO(cursor), 1), 'yyyy-MM-dd')
    cursor = dateSet.has(before) ? before : null
  }

  const lastActiveDate = dates.length > 0 ? dates[dates.length - 1] : null

  const streak = await prisma.streak.upsert({
    where: { userId },
    create: {
      userId,
      currentStreak,
      longestStreak,
      totalDays: dates.length,
      lastActiveDate,
    },
    update: {
      currentStreak,
      longestStreak,
      totalDays: dates.length,
      lastActiveDate,
    },
  })

  const newMilestones = await checkAndAwardMilestones(userId, currentStreak, dates.length)

  return {
    streak: {
      currentStreak: streak.currentStreak,
      longestStreak: streak.longestStreak,
      totalDays: streak.totalDays,
      lastActiveDate: streak.lastActiveDate,
    },
    newMilestones,
  }
}

export async function checkAndAwardMilestones(
  userId: string,
  currentStreak: number,
  activeDays: number
): Promise<string[]> {
  await ensureMilestones()

  const [notesRows, earned, definitions] = await Promise.all([
    prisma.upload.findMany({ where: { userId }, select: { notes: true } }),
    prisma.userMilestone.findMany({ where: { userId }, select: { milestoneId: true } }),
    prisma.milestone.findMany({ where: { id: { in: MILESTONE_IDS } } }),
  ])

  const totalEntries = notesRows.length
  const totalSkills = uniqueSkillsFromNotes(notesRows).length
  const earnedIds = new Set(earned.map((row) => row.milestoneId))

  const toAward = definitions.filter((milestone) => {
    if (earnedIds.has(milestone.id)) return false
    switch (milestone.type) {
      case 'entry_count':
        return totalEntries >= milestone.threshold
      case 'skill_count':
        return totalSkills >= milestone.threshold
      case 'active_days':
        return activeDays >= milestone.threshold
      case 'streak':
        return currentStreak >= milestone.threshold
      default:
        return false
    }
  })

  if (toAward.length > 0) {
    await prisma.userMilestone.createMany({
      data: toAward.map((milestone) => ({ userId, milestoneId: milestone.id })),
      skipDuplicates: true,
    })
  }

  return toAward.map((milestone) => milestone.name)
}

export async function getStreakData(userId: string): Promise<StreakSummary> {
  const streak = await prisma.streak.findUnique({ where: { userId } })
  return {
    currentStreak: streak?.currentStreak ?? 0,
    longestStreak: streak?.longestStreak ?? 0,
    totalDays: streak?.totalDays ?? 0,
    lastActiveDate: streak?.lastActiveDate ?? null,
  }
}

export async function getWorkStats(userId: string) {
  const [streak, notesRows, weekEntries] = await Promise.all([
    getStreakData(userId),
    prisma.upload.findMany({ where: { userId }, select: { notes: true } }),
    prisma.upload.count({
      where: {
        userId,
        uploadedAt: { gte: startOfWeek(new Date(), { weekStartsOn: 1 }) },
      },
    }),
  ])

  return {
    streak,
    totalEntries: notesRows.length,
    totalSkills: uniqueSkillsFromNotes(notesRows).length,
    weekEntries,
  }
}
