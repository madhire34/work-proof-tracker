/**
 * A "work entry" is stored in the existing Upload table. The `hour` column is
 * repurposed as a per-day sequence number, and `notes` holds a small JSON
 * payload with the entry title, description and skills learned. Keeping the
 * table shape means existing deployments need no destructive migration.
 *
 * Proof files are stored in `filePath` as `db:<base64>` and served through
 * /api/file/[id]. Older Supabase paths remain readable when storage is set up.
 */
export interface EntryRow {
  id: string
  category: string
  fileName: string
  fileType: string
  notes: string | null
  uploadedAt: Date
  dailyLog: { date: string }
  filePath?: string
}

export interface WorkEntry {
  id: string
  date: string
  category: string
  title: string
  description: string
  skills: string[]
  filePath: string
  fileName: string
  fileType: string
  createdAt: string
}

interface NotesPayload {
  v: number
  title: string
  description: string
  skills: string[]
}

const isNotesPayload = (value: unknown): value is NotesPayload => {
  if (!value || typeof value !== 'object') return false
  const payload = value as Record<string, unknown>
  return payload.v === 2 && typeof payload.title === 'string'
}

export function parseNotes(raw: string | null): NotesPayload {
  if (!raw) return { v: 2, title: 'Untitled work', description: '', skills: [] }

  try {
    const parsed = JSON.parse(raw)
    if (isNotesPayload(parsed)) {
      return {
        v: 2,
        title: parsed.title.slice(0, 140),
        description: typeof parsed.description === 'string' ? parsed.description : '',
        skills: Array.isArray(parsed.skills)
          ? parsed.skills.filter((s): s is string => typeof s === 'string').slice(0, 20)
          : [],
      }
    }
  } catch {
    // Legacy plain-text notes fall through to the fallback below.
  }

  const [firstLine, ...rest] = raw.split('\n')
  return {
    v: 2,
    title: (firstLine || 'Untitled work').slice(0, 140),
    description: rest.join('\n').trim(),
    skills: [],
  }
}

export function encodeNotes(title: string, description: string, skills: string[]): string {
  const payload: NotesPayload = { v: 2, title, description, skills }
  return JSON.stringify(payload)
}

export function toEntry(row: EntryRow): WorkEntry {
  const notes = parseNotes(row.notes)
  return {
    id: row.id,
    date: row.dailyLog.date,
    category: row.category,
    title: notes.title,
    description: notes.description,
    skills: notes.skills,
    filePath: row.filePath ?? '',
    fileName: row.fileName,
    fileType: row.fileType,
    createdAt: row.uploadedAt.toISOString(),
  }
}

export function normalizeSkills(input: unknown): string[] {
  let list: unknown[] = []

  if (Array.isArray(input)) {
    list = input
  } else if (typeof input === 'string' && input.trim()) {
    try {
      const parsed = JSON.parse(input)
      list = Array.isArray(parsed) ? parsed : input.split(',')
    } catch {
      list = input.split(',')
    }
  }

  const seen = new Set<string>()
  const skills: string[] = []

  for (const item of list) {
    if (typeof item !== 'string') continue
    const skill = item.trim().replace(/\s+/g, ' ').slice(0, 40)
    if (!skill) continue
    const key = skill.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    skills.push(skill)
    if (skills.length >= 12) break
  }

  return skills
}

export function isDateKey(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const parsed = new Date(`${value}T00:00:00`)
  return !Number.isNaN(parsed.getTime())
}

export function uniqueSkillsFromNotes(notesRows: { notes: string | null }[]): string[] {
  const seen = new Map<string, string>()
  for (const row of notesRows) {
    for (const skill of parseNotes(row.notes).skills) {
      const key = skill.toLowerCase()
      if (!seen.has(key)) seen.set(key, skill)
    }
  }
  return Array.from(seen.values())
}
