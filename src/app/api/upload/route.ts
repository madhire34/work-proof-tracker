import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { updateStreak } from '@/lib/streak'
import { PROOF_BUCKET, supabase } from '@/lib/supabase'
import { format } from 'date-fns'
import { v4 as uuidv4 } from 'uuid'

const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/gif', 'application/pdf']
const MAX_SIZE = 10 * 1024 * 1024 // 10MB

export async function POST(request: NextRequest) {
  const user = await getSession()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const formData = await request.formData()
    const file = formData.get('file') as File | null
    const hour = parseInt(formData.get('hour') as string)
    const category = formData.get('category') as string
    const notes = formData.get('notes') as string | null
    const date = (formData.get('date') as string) || format(new Date(), 'yyyy-MM-dd')

    if (!file) return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    if (isNaN(hour) || hour < 0 || hour > 16) return NextResponse.json({ error: 'Invalid hour slot' }, { status: 400 })
    if (!category) return NextResponse.json({ error: 'Category required' }, { status: 400 })
    if (!ALLOWED_TYPES.includes(file.type)) return NextResponse.json({ error: 'Invalid file type' }, { status: 400 })
    if (file.size > MAX_SIZE) return NextResponse.json({ error: 'File too large (max 10MB)' }, { status: 400 })

    // Get or create daily log
    let dailyLog = await prisma.dailyLog.findUnique({
      where: { userId_date: { userId: user.id, date } },
    })
    if (!dailyLog) {
      dailyLog = await prisma.dailyLog.create({
        data: { userId: user.id, date },
      })
    }

    // Save file
    const ext = file.name.split('.').pop() || 'png'
    const fileName = `${uuidv4()}.${ext}`
    const bytes = await file.arrayBuffer()
    const storagePath = `${user.id}/${date}/${fileName}`
    const { error: storageError } = await supabase.storage
      .from(PROOF_BUCKET)
      .upload(storagePath, Buffer.from(bytes), { contentType: file.type, upsert: false })
    if (storageError) throw storageError

    // Upsert upload (replace if already uploaded for this hour)
    const existing = await prisma.upload.findUnique({
      where: { dailyLogId_hour: { dailyLogId: dailyLog.id, hour } },
    })

    let upload
    if (existing) {
      upload = await prisma.upload.update({
        where: { id: existing.id },
        data: { category, filePath: storagePath, fileName: file.name, fileType: file.type, fileSize: file.size, notes: notes || null },
      })
    } else {
      upload = await prisma.upload.create({
        data: {
          userId: user.id,
          dailyLogId: dailyLog.id,
          hour,
          category,
          filePath: storagePath,
          fileName: file.name,
          fileType: file.type,
          fileSize: file.size,
          notes: notes || null,
        },
      })
    }

    // Recount hours
    const totalUploads = await prisma.upload.count({ where: { dailyLogId: dailyLog.id } })
    const isComplete = totalUploads >= 17

    await prisma.dailyLog.update({
      where: { id: dailyLog.id },
      data: { totalHours: totalUploads, isComplete },
    })

    // Update streak if day is complete
    if (isComplete) {
      await updateStreak(user.id)
    }

    return NextResponse.json({ upload, totalHours: totalUploads, isComplete })
  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 })
  }
}

// DELETE /api/upload?uploadId=xxx
export async function DELETE(request: NextRequest) {
  const user = await getSession()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const uploadId = searchParams.get('uploadId')
  if (!uploadId) return NextResponse.json({ error: 'uploadId required' }, { status: 400 })

  const upload = await prisma.upload.findUnique({ where: { id: uploadId } })
  if (!upload || upload.userId !== user.id) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  await supabase.storage.from(PROOF_BUCKET).remove([upload.filePath])

  await prisma.upload.delete({ where: { id: uploadId } })

  // Recount
  const totalUploads = await prisma.upload.count({ where: { dailyLogId: upload.dailyLogId } })
  await prisma.dailyLog.update({
    where: { id: upload.dailyLogId },
    data: { totalHours: totalUploads, isComplete: totalUploads >= 17 },
  })

  return NextResponse.json({ success: true })
}
