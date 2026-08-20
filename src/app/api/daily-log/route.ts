import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { format } from 'date-fns'
import { withSignedFilePaths } from '@/lib/supabase'

// GET /api/daily-log?date=YYYY-MM-DD
export async function GET(request: NextRequest) {
  const user = await getSession()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const date = searchParams.get('date') || format(new Date(), 'yyyy-MM-dd')

  let log = await prisma.dailyLog.findUnique({
    where: { userId_date: { userId: user.id, date } },
    include: {
      uploads: {
        orderBy: { hour: 'asc' },
      },
    },
  })

  if (!log) {
    // Auto-create for today
    if (date === format(new Date(), 'yyyy-MM-dd')) {
      log = await prisma.dailyLog.create({
        data: { userId: user.id, date },
        include: { uploads: true },
      })
    } else {
      return NextResponse.json({ log: null })
    }
  }

  return NextResponse.json({ log: { ...log, uploads: await withSignedFilePaths(log.uploads) } })
}
