import { NextRequest, NextResponse } from 'next/server'
import { format } from 'date-fns'
import { Prisma } from '@prisma/client'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { recomputeStreak } from '@/lib/streak'
import { PROOF_BUCKET, supabase } from '@/lib/supabase'
import { encodeNotes, isDateKey, normalizeSkills, toEntry, WorkEntry } from '@/lib/entries'
import { CATEGORIES } from '@/lib/constants'

export const runtime = 'nodejs'

const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/gif', 'application/pdf']
const MAX_SIZE = 4 * 1024 * 1024 // 4MB — stays under Vercel's request body limit

function withFileUrl(entry: WorkEntry): WorkEntry {
  return {
    ...entry,
    filePath: entry.fileName ? `/api/file/${entry.id}` : '',
  }
}

// GET /api/entries?month=YYYY-MM | ?date=YYYY-MM-DD | ?limit=100
export async function GET(request: NextRequest) {
  const user = await getSession()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const month = searchParams.get('month')
  const date = searchParams.get('date')
  const limit = Math.min(Math.max(parseInt(searchParams.get('limit') || '100', 10) || 100, 1), 200)

  const where: Prisma.UploadWhereInput = { userId: user.id }
  if (date && isDateKey(date)) where.dailyLog = { date }
  else if (month && /^\d{4}-\d{2}$/.test(month)) where.dailyLog = { date: { startsWith: month } }

  const rows = await prisma.upload.findMany({
    where,
    select: {
      id: true,
      category: true,
      fileName: true,
      fileType: true,
      notes: true,
      uploadedAt: true,
      dailyLog: { select: { date: true } },
    },
    orderBy: [{ dailyLog: { date: 'desc' } }, { uploadedAt: 'desc' }],
    take: limit,
  })

  const entries = rows.map((row) => withFileUrl(toEntry(row)))

  return NextResponse.json({ entries })
}

// POST /api/entries — multipart form: title, description, skills, category, date, file?
export async function POST(request: NextRequest) {
  const user = await getSession()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const formData = await request.formData()
    const title = String(formData.get('title') || '').trim()
    const description = String(formData.get('description') || '').trim()
    const rawCategory = String(formData.get('category') || 'Other')
    const skills = normalizeSkills(formData.get('skills'))
    const file = formData.get('file')
    const requestedDate = String(formData.get('date') || '')
    const today = format(new Date(), 'yyyy-MM-dd')
    const date = isDateKey(requestedDate) ? requestedDate : today

    if (title.length < 2) {
      return NextResponse.json({ error: 'Give the entry a short title' }, { status: 400 })
    }
    if (title.length > 140) {
      return NextResponse.json({ error: 'Title must be 140 characters or fewer' }, { status: 400 })
    }
    if (description.length > 2000) {
      return NextResponse.json({ error: 'Description must be 2000 characters or fewer' }, { status: 400 })
    }
    if (date > today) {
      return NextResponse.json({ error: 'Date cannot be in the future' }, { status: 400 })
    }

    const category = CATEGORIES.some((c) => c.value === rawCategory) ? rawCategory : 'Other'

    const upload = file instanceof File && file.size > 0 ? file : null
    if (upload) {
      if (!ALLOWED_TYPES.includes(upload.type)) {
        return NextResponse.json({ error: 'Invalid file type' }, { status: 400 })
      }
      if (upload.size > MAX_SIZE) {
        return NextResponse.json({ error: 'File too large (max 4MB)' }, { status: 400 })
      }
    }

    // Proof files live in the row as base64 and are served by /api/file/[id].
    // This keeps uploads working even when object storage is not configured.
    let storedProof = ''
    if (upload) {
      const bytes = Buffer.from(await upload.arrayBuffer())
      storedProof = `db:${bytes.toString('base64')}`
    }

    let dailyLog = await prisma.dailyLog.findUnique({
      where: { userId_date: { userId: user.id, date } },
    })
    if (!dailyLog) {
      dailyLog = await prisma.dailyLog.create({ data: { userId: user.id, date } })
    }

    // `hour` is an internal sequence number now — never shown as a clock slot.
    const aggregate = await prisma.upload.aggregate({
      where: { dailyLogId: dailyLog.id },
      _max: { hour: true },
    })
    const sequence = (aggregate._max.hour ?? -1) + 1

    const created = await prisma.upload.create({
      data: {
        userId: user.id,
        dailyLogId: dailyLog.id,
        hour: sequence,
        category,
        filePath: storedProof,
        fileName: upload?.name ?? '',
        fileType: upload?.type ?? '',
        fileSize: upload?.size ?? 0,
        notes: encodeNotes(title, description, skills),
      },
    })

    const total = await prisma.upload.count({ where: { dailyLogId: dailyLog.id } })
    await prisma.dailyLog.update({
      where: { id: dailyLog.id },
      data: { totalHours: total, isComplete: total > 0 },
    })

    // The entry is already saved; a streak refresh hiccup must not turn a
    // successful save into an error toast.
    let newMilestones: string[] = []
    try {
      ;({ newMilestones } = await recomputeStreak(user.id))
    } catch (error) {
      console.error('Streak refresh after save failed:', error)
    }

    const entry = withFileUrl(toEntry({ ...created, dailyLog: { date } }))

    return NextResponse.json({ entry, newMilestones }, { status: 201 })
  } catch (error) {
    console.error('Create entry error:', error)
    return NextResponse.json({ error: 'Could not save the entry' }, { status: 500 })
  }
}

// DELETE /api/entries?id=xxx
export async function DELETE(request: NextRequest) {
  const user = await getSession()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'Entry id required' }, { status: 400 })

  const entry = await prisma.upload.findUnique({ where: { id } })
  if (!entry || entry.userId !== user.id) {
    return NextResponse.json({ error: 'Entry not found' }, { status: 404 })
  }

  if (entry.filePath && !entry.filePath.startsWith('db:')) {
    try {
      await supabase.storage.from(PROOF_BUCKET).remove([entry.filePath])
    } catch (error) {
      console.error('Could not remove legacy proof file:', error)
    }
  }
  await prisma.upload.delete({ where: { id: entry.id } })

  // The entry is gone at this point; a hiccup while refreshing counts and
  // streak must not report a failed delete back to the journal.
  try {
    const total = await prisma.upload.count({ where: { dailyLogId: entry.dailyLogId } })
    await prisma.dailyLog.update({
      where: { id: entry.dailyLogId },
      data: { totalHours: total, isComplete: total > 0 },
    })
    await recomputeStreak(user.id)
  } catch (error) {
    console.error('Post-delete refresh error:', error)
  }

  return NextResponse.json({ success: true })
}
