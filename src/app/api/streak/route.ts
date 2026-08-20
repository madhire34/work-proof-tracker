import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { getStreakData } from '@/lib/streak'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const user = await getSession()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const streak = await getStreakData(user.id)

  // Get total hours across all logs
  const logs = await prisma.dailyLog.findMany({
    where: { userId: user.id },
    select: { totalHours: true, isComplete: true },
  })
  const totalHours = logs.reduce((sum, l) => sum + l.totalHours, 0)
  const completeDays = logs.filter((l) => l.isComplete).length

  return NextResponse.json({ streak, totalHours, completeDays })
}
