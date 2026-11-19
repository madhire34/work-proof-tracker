import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { getWorkStats } from '@/lib/streak'

export async function GET() {
  const user = await getSession()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const stats = await getWorkStats(user.id)
  return NextResponse.json(stats)
}
