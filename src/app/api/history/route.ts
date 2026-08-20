import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { withSignedFilePaths } from '@/lib/supabase'

// GET /api/history?month=YYYY-MM
export async function GET(request: NextRequest) {
  const user = await getSession()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const month = searchParams.get('month') // e.g. "2024-01"

  const where: { userId: string; date?: { startsWith: string } } = { userId: user.id }
  if (month) {
    where.date = { startsWith: month }
  }

  const logs = await prisma.dailyLog.findMany({
    where,
    include: {
      uploads: {
        orderBy: { hour: 'asc' },
      },
    },
    orderBy: { date: 'desc' },
  })

  return NextResponse.json({
    logs: await Promise.all(logs.map(async (log) => ({
      ...log,
      uploads: await withSignedFilePaths(log.uploads),
    }))),
  })
}
