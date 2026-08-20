import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const user = await getSession()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const allMilestones = await prisma.milestone.findMany({
    include: {
      userMilestones: {
        where: { userId: user.id },
      },
    },
    orderBy: { threshold: 'asc' },
  })

  const milestones = allMilestones.map((m) => ({
    ...m,
    earned: m.userMilestones.length > 0,
    earnedAt: m.userMilestones[0]?.earnedAt ?? null,
    userMilestones: undefined,
  }))

  return NextResponse.json({ milestones })
}
