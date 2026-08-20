import { prisma } from './prisma'
import { format, subDays } from 'date-fns'
import { MILESTONES } from './constants'

export async function updateStreak(userId: string) {
  const today = format(new Date(), 'yyyy-MM-dd')
  const yesterday = format(subDays(new Date(), 1), 'yyyy-MM-dd')

  let streak = await prisma.streak.findUnique({ where: { userId } })

  if (!streak) {
    streak = await prisma.streak.create({
      data: { userId, currentStreak: 0, longestStreak: 0, totalDays: 0 },
    })
  }

  // Already counted today
  if (streak.lastActiveDate === today) return streak

  let newCurrent = 1
  if (streak.lastActiveDate === yesterday) {
    newCurrent = streak.currentStreak + 1
  }

  const newLongest = Math.max(newCurrent, streak.longestStreak)
  const newTotal = streak.totalDays + 1

  const updated = await prisma.streak.update({
    where: { userId },
    data: {
      currentStreak: newCurrent,
      longestStreak: newLongest,
      lastActiveDate: today,
      totalDays: newTotal,
    },
  })

  // Check milestones after updating streak
  await checkAndAwardMilestones(userId, updated.currentStreak, newTotal)

  return updated
}

export async function checkAndAwardMilestones(
  userId: string,
  currentStreak: number,
  totalDays: number
) {
  // Get total hours
  const logs = await prisma.dailyLog.findMany({
    where: { userId, isComplete: true },
    select: { totalHours: true },
  })
  const totalHours = logs.reduce((sum, l) => sum + l.totalHours, 0)

  // Get all milestone definitions (from DB or seed)
  const allMilestones = await prisma.milestone.findMany()
  const earned = await prisma.userMilestone.findMany({
    where: { userId },
    select: { milestoneId: true },
  })
  const earnedIds = new Set(earned.map((e) => e.milestoneId))

  const toAward: string[] = []

  for (const m of allMilestones) {
    if (earnedIds.has(m.id)) continue

    let qualifies = false
    if (m.type === 'streak' && currentStreak >= m.threshold) qualifies = true
    if (m.type === 'total_days' && totalDays >= m.threshold) qualifies = true
    if (m.type === 'total_hours' && totalHours >= m.threshold) qualifies = true

    if (qualifies) toAward.push(m.id)
  }

  if (toAward.length > 0) {
    await prisma.userMilestone.createMany({
      data: toAward.map((milestoneId) => ({ userId, milestoneId })),
    })
  }

  return toAward
}

export async function seedMilestones() {
  for (const m of MILESTONES) {
    await prisma.milestone.upsert({
      where: { id: m.name.replace(/\s+/g, '-').toLowerCase() },
      create: {
        id: m.name.replace(/\s+/g, '-').toLowerCase(),
        ...m,
        category: null,
      },
      update: {},
    })
  }
}

export async function getStreakData(userId: string) {
  const streak = await prisma.streak.findUnique({ where: { userId } })
  return streak ?? { currentStreak: 0, longestStreak: 0, totalDays: 0, lastActiveDate: null }
}
