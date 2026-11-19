'use client'

import { useRef, useState } from 'react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import { CalendarDays, FileText, Image as ImageIcon, Plus, Sparkles, Upload, X } from 'lucide-react'
import { CATEGORIES, SKILL_SUGGESTIONS } from '@/lib/constants'

interface EntryModalProps {
  onClose: () => void
  onSuccess: () => void
}

export default function EntryModal({ onClose, onSuccess }: EntryModalProps) {
  const today = format(new Date(), 'yyyy-MM-dd')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState<string>(CATEGORIES[0].value)
  const [skills, setSkills] = useState<string[]>([])
  const [skillInput, setSkillInput] = useState('')
  const [date, setDate] = useState(today)
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  function addSkill(raw: string) {
    const skill = raw.trim().replace(/\s+/g, ' ').slice(0, 40)
    if (!skill) return
    if (skills.some((existing) => existing.toLowerCase() === skill.toLowerCase())) {
      setSkillInput('')
      return
    }
    if (skills.length >= 12) {
      toast.error('Up to 12 skills per entry')
      return
    }
    setSkills((prev) => [...prev, skill])
    setSkillInput('')
  }

  function removeSkill(skill: string) {
    setSkills((prev) => prev.filter((item) => item !== skill))
  }

  function handleFile(selected: File) {
    setFile(selected)
    if (selected.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onload = (event) => setPreview(event.target?.result as string)
      reader.readAsDataURL(selected)
    } else {
      setPreview(null)
    }
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setError(null)

    if (title.trim().length < 2) {
      setError('Give the entry a short title.')
      return
    }

    const pendingSkill = skillInput.trim()
    const finalSkills = pendingSkill
      ? [...skills, pendingSkill].filter(
          (skill, index, all) =>
            all.findIndex((item) => item.toLowerCase() === skill.toLowerCase()) === index
        )
      : skills

    setLoading(true)
    try {
      const formData = new FormData()
      formData.append('title', title.trim())
      formData.append('description', description.trim())
      formData.append('category', category)
      formData.append('skills', JSON.stringify(finalSkills.slice(0, 12)))
      formData.append('date', date)
      if (file) formData.append('file', file)

      const res = await fetch('/api/entries', { method: 'POST', body: formData })
      const data = await res.json().catch(() => ({}))

      if (!res.ok) {
        setError(data.error || 'Could not save the entry.')
        return
      }

      const badge = Array.isArray(data.newMilestones) && data.newMilestones.length > 0
        ? ` · Badge earned: ${data.newMilestones[0]}`
        : ''
      toast.success(`Entry saved.${badge}`, { duration: 4000 })
      onSuccess()
      onClose()
    } catch {
      setError('Network hiccup — your entry is still here. Try once more.')
    } finally {
      setLoading(false)
    }
  }

  const remainingSuggestions = SKILL_SUGGESTIONS.filter(
    (suggestion) => !skills.some((skill) => skill.toLowerCase() === suggestion.toLowerCase())
  ).slice(0, 8)

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm sm:items-center"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="my-6 w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-800 px-6 py-5">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-lime-300/80">
              New entry
            </p>
            <h2 className="mt-1 text-xl font-semibold text-white">Log work &amp; skills</h2>
            <p className="mt-1 text-sm text-slate-400">
              One thing you shipped, plus what it taught you.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 px-6 py-6">
          <div>
            <label htmlFor="entry-title" className="mb-1.5 block text-sm font-medium text-slate-300">
              What did you work on?
            </label>
            <input
              id="entry-title"
              type="text"
              autoFocus
              maxLength={140}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#0b0f18] px-4 py-3 text-[15px] text-white outline-none transition-all placeholder:text-slate-600 focus:border-lime-300/60 focus:ring-1 focus:ring-lime-300/30"
              placeholder="Shipped the auth flow with refresh tokens"
            />
          </div>

          <div>
            <label htmlFor="entry-description" className="mb-1.5 block text-sm font-medium text-slate-300">
              What changed, and what did you learn? <span className="text-slate-500">(optional)</span>
            </label>
            <textarea
              id="entry-description"
              rows={3}
              maxLength={2000}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="w-full resize-none rounded-xl border border-white/10 bg-[#0b0f18] px-4 py-3 text-sm leading-relaxed text-white outline-none transition-all placeholder:text-slate-600 focus:border-lime-300/60 focus:ring-1 focus:ring-lime-300/30"
              placeholder="Built the token rotation, learned how cookie scoping works in Next.js…"
            />
          </div>

          <div>
            <label htmlFor="entry-skills" className="mb-1.5 block text-sm font-medium text-slate-300">
              Skills learned
            </label>
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-[#0b0f18] px-3 py-2.5 transition-all focus-within:border-lime-300/60 focus-within:ring-1 focus-within:ring-lime-300/30">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1 rounded-md border border-lime-300/25 bg-lime-300/10 px-2 py-1 font-mono text-[11px] text-lime-200"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => removeSkill(skill)}
                    className="text-lime-300/60 hover:text-lime-200"
                    aria-label={`Remove ${skill}`}
                  >
                    <X size={11} />
                  </button>
                </span>
              ))}
              <input
                id="entry-skills"
                type="text"
                value={skillInput}
                onChange={(event) => setSkillInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ',') {
                    event.preventDefault()
                    addSkill(skillInput)
                  } else if (event.key === 'Backspace' && !skillInput && skills.length > 0) {
                    removeSkill(skills[skills.length - 1])
                  }
                }}
                onBlur={() => addSkill(skillInput)}
                className="min-w-[9rem] flex-1 bg-transparent py-1 text-sm text-white outline-none placeholder:text-slate-600"
                placeholder={skills.length === 0 ? 'Type a skill, press Enter' : 'Add another…'}
              />
              {skillInput.trim() && (
                <button
                  type="button"
                  onClick={() => addSkill(skillInput)}
                  className="rounded-md p-1 text-lime-300 hover:bg-lime-300/10"
                  aria-label="Add skill"
                >
                  <Plus size={14} />
                </button>
              )}
            </div>

            {remainingSuggestions.length > 0 && (
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <Sparkles size={12} className="text-slate-600" />
                {remainingSuggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => addSkill(suggestion)}
                    className="rounded-md border border-slate-800 px-2 py-0.5 text-[11px] text-slate-500 transition-colors hover:border-lime-300/30 hover:text-lime-200"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <span className="mb-1.5 block text-sm font-medium text-slate-300">Area</span>
              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setCategory(option.value)}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-all ${
                      category === option.value
                        ? 'border-lime-300/50 bg-lime-300/10 text-lime-200'
                        : 'border-slate-800 bg-slate-800/40 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                    }`}
                  >
                    <span aria-hidden="true" className="mr-1">{option.emoji}</span>
                    {option.value}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="entry-date" className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-300">
                <CalendarDays size={14} className="text-slate-500" />
                Date
              </label>
              <input
                id="entry-date"
                type="date"
                max={today}
                value={date}
                onChange={(event) => setDate(event.target.value || today)}
                className="w-full rounded-xl border border-white/10 bg-[#0b0f18] px-3.5 py-2.5 text-sm text-white outline-none transition-all [color-scheme:dark] focus:border-lime-300/60 focus:ring-1 focus:ring-lime-300/30"
              />
            </div>
          </div>

          <div>
            <span className="mb-1.5 block text-sm font-medium text-slate-300">
              Proof <span className="text-slate-500">(optional — screenshot, photo or PDF)</span>
            </span>
            <div
              onDragOver={(event) => {
                event.preventDefault()
                setDragging(true)
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault()
                setDragging(false)
                const dropped = event.dataTransfer.files[0]
                if (dropped) handleFile(dropped)
              }}
              onClick={() => fileRef.current?.click()}
              className={`cursor-pointer rounded-xl border-2 border-dashed p-5 text-center transition-all ${
                dragging
                  ? 'border-lime-300/60 bg-lime-300/[0.06]'
                  : file
                  ? 'border-lime-300/30 bg-lime-300/[0.04]'
                  : 'border-slate-700 bg-[#0b0f18] hover:border-slate-500'
              }`}
            >
              <input
                ref={fileRef}
                type="file"
                accept="image/*,.pdf"
                className="hidden"
                onChange={(event) => {
                  const selected = event.target.files?.[0]
                  if (selected) handleFile(selected)
                }}
              />
              {preview ? (
                <img src={preview} alt="Preview" className="mx-auto max-h-32 rounded-lg object-contain" />
              ) : file ? (
                <div className="flex items-center justify-center gap-2 text-lime-300">
                  <FileText size={20} />
                  <span className="max-w-xs truncate text-sm font-medium">{file.name}</span>
                </div>
              ) : (
                <div className="text-slate-500">
                  <div className="mx-auto mb-2 flex w-fit items-center gap-2">
                    <Upload size={16} />
                    <ImageIcon size={16} />
                  </div>
                  <p className="text-sm font-medium text-slate-400">Drop a file here or click to browse</p>
                  <p className="mt-1 text-[11px] text-slate-600">PNG, JPG, WebP, GIF, PDF · max 4MB</p>
                </div>
              )}
            </div>
            {file && (
              <button
                type="button"
                onClick={() => {
                  setFile(null)
                  setPreview(null)
                  if (fileRef.current) fileRef.current.value = ''
                }}
                className="mt-1.5 text-[11px] text-slate-500 hover:text-rose-300"
              >
                Remove file
              </button>
            )}
          </div>

          {error && (
            <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-200" role="alert">
              {error}
            </p>
          )}

          <div className="flex gap-3 border-t border-slate-800 pt-5">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex flex-[1.4] items-center justify-center gap-2 rounded-xl bg-lime-300 px-4 py-2.5 text-sm font-semibold text-[#0b1200] transition-colors hover:bg-lime-200 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#0b1200]/30 border-t-[#0b1200]" />
                  Saving entry
                </>
              ) : (
                'Save entry'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
