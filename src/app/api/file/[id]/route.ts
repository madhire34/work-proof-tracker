import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { withSignedFilePaths } from '@/lib/supabase'

export const runtime = 'nodejs'

// GET /api/file/[id] — serves the signed-in user's proof file
export async function GET(_request: NextRequest, { params }: { params: { id: string } }) {
  const user = await getSession()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const entry = await prisma.upload.findUnique({
    where: { id: params.id },
    select: { userId: true, filePath: true, fileName: true, fileType: true },
  })

  if (!entry || entry.userId !== user.id || !entry.filePath) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  // Entries created before the journal redesign may still point at object storage.
  if (!entry.filePath.startsWith('db:')) {
    const [signed] = await withSignedFilePaths([{ ...entry, filePath: entry.filePath }])
    if (signed.filePath) return NextResponse.redirect(signed.filePath)
    return NextResponse.json({ error: 'Proof file unavailable' }, { status: 404 })
  }

  const bytes = Buffer.from(entry.filePath.slice(3), 'base64')
  const safeName = (entry.fileName || 'proof').replace(/[^a-zA-Z0-9._-]/g, '_')

  return new NextResponse(new Uint8Array(bytes), {
    headers: {
      'Content-Type': entry.fileType || 'application/octet-stream',
      'Content-Disposition': `inline; filename="${safeName}"`,
      'Content-Length': String(bytes.length),
      'Cache-Control': 'private, max-age=300',
    },
  })
}
