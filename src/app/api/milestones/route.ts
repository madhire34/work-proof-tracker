import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { seedMilestones } from '@/lib/streak'
import { MILESTONE_IDS } from '@/lib/constants'

export async function GET() {
  const user = await getSession()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  await seedMilestones()

  const [definitions, earned] = await Promise.all([
    prisma.milestone.findMany({ where: { id: { in: MILESTONE_IDS } } }),
    prisma.userMilestone.findMany({
      where: { userId: user.id },
      select: { milestoneId: true, earnedAt: true },
    }),
  ])

  const earnedMap = new Map(earned.map((row) => [row.milestoneId, row.earnedAt]))
  const byId = new Map(definitions.map((definition) => [definition.id, definition]))

  const milestones = MILESTONE_IDS.map((id) => {
    const definition = byId.get(id)
    if (!definition) return null
    const earnedAt = earnedMap.get(id)
    return {
      id: definition.id,
      name: definition.name,
      description: definition.description,
      icon: definition.icon,
      type: definition.type,
      threshold: definition.threshold,
      earned: Boolean(earnedAt),
      earnedAt: earnedAt ? earnedAt.toISOString() : null,
    }
  }).filter(Boolean)

  return NextResponse.json({ milestones })
}
