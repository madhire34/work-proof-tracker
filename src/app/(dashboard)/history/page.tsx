'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  eachDayOfInterval,
  endOfMonth,
  format,
  isToday,
  parseISO,
  startOfMonth,
} from 'date-fns'
import { CalendarDays, ChevronLeft, ChevronRight, Search, X } from 'lucide-react'
import toast from 'react-hot-toast'
import EntryCard from '@/components/EntryCard'
import type { WorkEntry } from '@/lib/entries'

export default function HistoryPage() {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [entries, setEntries] = useState<WorkEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [query, setQuery] = useState('')

  const month = format(currentDate, 'yyyy-MM')

  const fetchEntries = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/entries?month=${month}&limit=200`)
      const data = await res.json()
      setEntries(data.entries ?? [])
    } catch {
      toast.error('Could not load this month')
    } finally {
      setLoading(false)
    }
  }, [month])

  useEffect(() => {
    setSelectedDate(null)
    fetchEntries()
  }, [fetchEntries])

  const countsByDate = useMemo(() => {
    const counts = new Map<string, number>()
    for (const entry of entries) {
      counts.set(entry.date, (counts.get(entry.date) ?? 0) + 1)
    }
    return counts
  }, [entries])

  const uniqueSkills = useMemo(() => {
    const skills = new Map<string, string>()
    for (const entry of entries) {
      for (const skill of entry.skills) {
        const key = skill.toLowerCase()
        if (!skills.has(key)) skills.set(key, skill)
      }
    }
    return Array.from(skills.values())
  }, [entries])

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return entries.filter((entry) => {
      if (selectedDate && entry.date !== selectedDate) return false
      if (!needle) return true
      const haystack = [entry.title, entry.description, entry.category, ...entry.skills]
        .join(' ')
        .toLowerCase()
      return haystack.includes(needle)
    })
  }, [entries, query, selectedDate])

  const monthStart = startOfMonth(currentDate)
  const days = eachDayOfInterval({ start: monthStart, end: endOfMonth(currentDate) })
  const emptyCells = Array.from({ length: monthStart.getDay() })

  function shiftMonth(delta: number) {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + delta, 1))
  }

  async function handleDelete(id: string) {
    if (!window.confirm('Delete this entry? This cannot be undone.')) return
    const res = await fetch(`/api/entries?id=${id}`, { method: 'DELETE' })
    if (!res.ok) {
      toast.error('Could not delete the entry')
      return
    }
    toast.success('Entry deleted')
    fetchEntries()
  }

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-lime-300/80">Archive</p>
          <h1 className="mt-1.5 flex items-center gap-2 text-2xl font-semibold tracking-tight text-white">
            <CalendarDays size={22} className="text-lime-300" />
            Work history
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            {entries.length} {entries.length === 1 ? 'entry' : 'entries'} · {uniqueSkills.length} skills in {format(currentDate, 'MMMM yyyy')}
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search titles, notes, skills…"
            className="w-full rounded-xl border border-slate-700 bg-slate-900 py-2.5 pl-9 pr-9 text-sm text-white outline-none transition-colors placeholder:text-slate-600 focus:border-lime-300/50"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Calendar */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 sm:p-5">
        <div className="mb-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
            aria-label="Previous month"
          >
            <ChevronLeft size={18} />
          </button>
          <h2 className="text-lg font-semibold text-white">{format(currentDate, 'MMMM yyyy')}</h2>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
            aria-label="Next month"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        <div className="mb-1 grid grid-cols-7">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
            <div key={day} className="py-1 text-center text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {emptyCells.map((_, index) => (
            <div key={`empty-${index}`} />
          ))}
          {days.map((day) => {
            const dateStr = format(day, 'yyyy-MM-dd')
            const count = countsByDate.get(dateStr) ?? 0
            const active = selectedDate === dateStr
            const today = isToday(day)

            return (
              <button
                key={dateStr}
                type="button"
                onClick={() => setSelectedDate(active ? null : count > 0 ? dateStr : null)}
                className={`relative flex aspect-square flex-col items-center justify-center rounded-lg border text-xs font-medium transition-all ${
                  active
                    ? 'border-lime-300/60 bg-lime-300/15 text-lime-200'
                    : count >= 3
                    ? 'border-lime-300/30 bg-lime-300/10 text-lime-200 hover:bg-lime-300/15'
                    : count > 0
                    ? 'border-lime-300/20 bg-lime-300/[0.05] text-lime-200/80 hover:bg-lime-300/10'
                    : today
                    ? 'border-slate-600 bg-slate-800/40 text-slate-200'
                    : 'border-transparent text-slate-500 hover:bg-slate-800/60'
                } ${count === 0 ? 'cursor-default' : ''}`}
                aria-label={`${format(day, 'MMMM d')}${count ? `, ${count} ${count === 1 ? 'entry' : 'entries'}` : ''}`}
              >
                <span>{format(day, 'd')}</span>
                {count > 0 && (
                  <span className="mt-0.5 font-mono text-[9px] text-lime-300/80">{count}</span>
                )}
                {today && <span className="absolute bottom-1 h-1 w-1 rounded-full bg-lime-300" />}
              </button>
            )
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-slate-800 pt-3 text-[11px] text-slate-500">
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded border border-lime-300/20 bg-lime-300/[0.05]" />
            Logged work
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded border border-slate-600 bg-slate-800/40" />
            No entries
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-1 w-1 rounded-full bg-lime-300" />
            Today
          </span>
        </div>
      </section>

      {/* Entry list */}
      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-white">
              {selectedDate ? format(parseISO(selectedDate), 'EEEE, MMMM d') : 'All entries this month'}
            </h2>
            <p className="text-xs text-slate-500">
              {filtered.length} {filtered.length === 1 ? 'entry' : 'entries'}
              {query ? ` matching “${query.trim()}”` : ''}
            </p>
          </div>
          {selectedDate && (
            <button
              type="button"
              onClick={() => setSelectedDate(null)}
              className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 transition-colors hover:bg-slate-800"
            >
              Show whole month
            </button>
          )}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="h-9 w-9 animate-spin rounded-full border-2 border-lime-300/20 border-t-lime-300" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 px-6 py-14 text-center">
            <CalendarDays size={32} className="mx-auto mb-3 text-slate-600" />
            <p className="text-sm text-slate-400">
              {entries.length === 0
                ? 'Nothing logged this month yet.'
                : 'No entries match this filter.'}
            </p>
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {filtered.map((entry) => (
              <EntryCard key={entry.id} entry={entry} onDelete={handleDelete} showImage={false} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
