'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { format, isToday, isYesterday, parseISO } from 'date-fns'
import toast from 'react-hot-toast'
import {
  Brain,
  Flame,
  Layers,
  Plus,
  RefreshCw,
  Sparkles,
  Trophy,
} from 'lucide-react'
import EntryCard from '@/components/EntryCard'
import EntryModal from '@/components/EntryModal'
import type { WorkEntry } from '@/lib/entries'

interface Stats {
  streak: {
    currentStreak: number
    longestStreak: number
    totalDays: number
  }
  totalEntries: number
  totalSkills: number
  weekEntries: number
}

export default function DashboardPage() {
  const [entries, setEntries] = useState<WorkEntry[]>([])
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)

  const fetchData = useCallback(async (showSpinner = false) => {
    if (showSpinner) setRefreshing(true)
    try {
      const [entriesRes, statsRes] = await Promise.all([
        fetch('/api/entries?limit=200'),
        fetch('/api/streak'),
      ])
      const entriesData = await entriesRes.json()
      const statsData = await statsRes.json()
      setEntries(entriesData.entries ?? [])
      setStats({
        streak: {
          currentStreak: statsData.streak?.currentStreak ?? 0,
          longestStreak: statsData.streak?.longestStreak ?? 0,
          totalDays: statsData.streak?.totalDays ?? 0,
        },
        totalEntries: statsData.totalEntries ?? 0,
        totalSkills: statsData.totalSkills ?? 0,
        weekEntries: statsData.weekEntries ?? 0,
      })
    } catch (error) {
      console.error(error)
      toast.error('Could not load your journal')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const skillMap = useMemo(() => {
    const counts = new Map<string, { label: string; count: number }>()
    for (const entry of entries) {
      for (const skill of entry.skills) {
        const key = skill.toLowerCase()
        const existing = counts.get(key)
        if (existing) existing.count += 1
        else counts.set(key, { label: skill, count: 1 })
      }
    }
    return Array.from(counts.values()).sort((a, b) => b.count - a.count)
  }, [entries])

  const grouped = useMemo(() => {
    const map = new Map<string, WorkEntry[]>()
    for (const entry of entries.slice(0, 60)) {
      const list = map.get(entry.date) ?? []
      list.push(entry)
      map.set(entry.date, list)
    }
    return (Array.from(map.entries()) as [string, WorkEntry[]][]).sort(([a], [b]) =>
      b.localeCompare(a)
    )
  }, [entries])

  async function handleDelete(id: string) {
    if (!window.confirm('Delete this entry? This cannot be undone.')) return
    const res = await fetch(`/api/entries?id=${id}`, { method: 'DELETE' })
    if (!res.ok) {
      toast.error('Could not delete the entry')
      return
    }
    toast.success('Entry deleted')
    fetchData()
  }

  const today = format(new Date(), 'EEEE, MMMM d, yyyy')
  const topSkillCount = skillMap[0]?.count ?? 1
  const todayCount = entries.filter((entry) => entry.date === format(new Date(), 'yyyy-MM-dd')).length

  function dayLabel(date: string) {
    const parsed = parseISO(date)
    if (isToday(parsed)) return 'Today'
    if (isYesterday(parsed)) return 'Yesterday'
    return format(parsed, 'EEEE, MMM d')
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-lime-300/20 border-t-lime-300" />
          <p className="text-sm text-slate-400">Opening your journal…</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-lime-300/80">
            Work ledger
          </p>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-white">Your work journal</h1>
          <p className="mt-1 text-sm text-slate-400">
            {today} · {todayCount > 0 ? `${todayCount} ${todayCount === 1 ? 'entry' : 'entries'} logged today` : 'nothing logged yet today'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/milestones"
            className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-300 transition-colors hover:border-lime-300/30 hover:text-lime-200"
          >
            <Trophy size={15} />
            <span className="hidden sm:inline">Badges</span>
          </Link>
          <button
            type="button"
            onClick={() => fetchData(true)}
            className="rounded-xl border border-slate-700 bg-slate-900 p-2 text-slate-400 transition-colors hover:text-white"
            title="Refresh"
          >
            <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
          </button>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-2 rounded-xl bg-lime-300 px-4 py-2 text-sm font-semibold text-[#0b1200] transition-colors hover:bg-lime-200"
          >
            <Plus size={16} />
            Log work
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          {
            icon: Flame,
            label: 'Day streak',
            value: stats?.streak.currentStreak ?? 0,
            hint: `${stats?.streak.totalDays ?? 0} active days`,
            color: 'text-orange-300',
            bg: 'bg-orange-400/10',
          },
          {
            icon: Layers,
            label: 'Entries',
            value: stats?.totalEntries ?? 0,
            hint: `${stats?.weekEntries ?? 0} logged this week`,
            color: 'text-sky-300',
            bg: 'bg-sky-400/10',
          },
          {
            icon: Brain,
            label: 'Skills named',
            value: stats?.totalSkills ?? 0,
            hint: 'unique across your journal',
            color: 'text-lime-300',
            bg: 'bg-lime-300/10',
          },
          {
            icon: Trophy,
            label: 'Longest streak',
            value: stats?.streak.longestStreak ?? 0,
            hint: 'personal best',
            color: 'text-amber-300',
            bg: 'bg-amber-300/10',
          },
        ].map(({ icon: Icon, label, value, hint, color, bg }) => (
          <div key={label} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
            <div className={`mb-3 flex h-9 w-9 items-center justify-center rounded-lg ${bg}`}>
              <Icon size={17} className={color} />
            </div>
            <p className="font-mono text-2xl tabular-nums text-white">{value}</p>
            <p className="mt-0.5 text-[12px] font-medium text-slate-300">{label}</p>
            <p className="mt-0.5 text-[11px] text-slate-500">{hint}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        {/* Feed */}
        <section className="min-w-0">
          <div className="mb-3 flex items-end justify-between">
            <div>
              <h2 className="text-lg font-semibold text-white">Recent work</h2>
              <p className="text-xs text-slate-500">Grouped by day · title, notes, skills and proof</p>
            </div>
            {entries.length > 0 && (
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-600">
                {entries.length} total
              </span>
            )}
          </div>

          {entries.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 px-6 py-14 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-lime-300/20 bg-lime-300/[0.07]">
                <Sparkles size={24} className="text-lime-300" />
              </div>
              <h3 className="text-lg font-semibold text-white">Your journal is blank</h3>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-slate-400">
                Log one piece of real work and the skills it taught you. That is the whole ritual.
              </p>
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-lime-300 px-4 py-2.5 text-sm font-semibold text-[#0b1200] transition-colors hover:bg-lime-200"
              >
                <Plus size={16} />
                Log your first entry
              </button>
            </div>
          ) : (
            <div className="space-y-7">
              {grouped.map(([date, dayEntries]) => (
                <div key={date}>
                  <div className="mb-2.5 flex items-center gap-3">
                    <h3 className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-500">
                      {dayLabel(date)}
                    </h3>
                    <div className="h-px flex-1 bg-slate-800" />
                    <span className="font-mono text-[10px] text-slate-600">
                      {dayEntries.length} {dayEntries.length === 1 ? 'entry' : 'entries'}
                    </span>
                  </div>
                  <div className="space-y-3">
                    {dayEntries.map((entry) => (
                      <EntryCard key={entry.id} entry={entry} onDelete={handleDelete} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Side panels */}
        <aside className="space-y-4">
          <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-white">Skill map</h2>
                <p className="text-[11px] text-slate-500">What your work keeps teaching you</p>
              </div>
              <Brain size={17} className="text-lime-300" />
            </div>

            {skillMap.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-800 px-4 py-6 text-center text-xs leading-relaxed text-slate-500">
                Skills appear here as soon as you name them on an entry.
              </p>
            ) : (
              <div className="space-y-3">
                {skillMap.slice(0, 10).map(({ label, count }) => (
                  <div key={label}>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="text-slate-300">{label}</span>
                      <span className="font-mono text-slate-500">×{count}</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-lime-400/80 to-cyan-300/70"
                        style={{ width: `${Math.max((count / topSkillCount) * 100, 8)}%` }}
                      />
                    </div>
                  </div>
                ))}
                {skillMap.length > 10 && (
                  <p className="pt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-slate-600">
                    +{skillMap.length - 10} more skills
                  </p>
                )}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <h2 className="text-base font-semibold text-white">This week</h2>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-slate-800/50 px-3 py-3">
                <p className="font-mono text-xl tabular-nums text-white">{stats?.weekEntries ?? 0}</p>
                <p className="mt-0.5 text-[11px] text-slate-500">entries logged</p>
              </div>
              <div className="rounded-xl bg-slate-800/50 px-3 py-3">
                <p className="font-mono text-xl tabular-nums text-white">{stats?.streak.currentStreak ?? 0}</p>
                <p className="mt-0.5 text-[11px] text-slate-500">day streak</p>
              </div>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-slate-500">
              {stats?.weekEntries
                ? 'Momentum is a paper trail. Keep it honest.'
                : 'One entry this week is enough to restart the trail.'}
            </p>
          </section>

          <section className="rounded-2xl border border-lime-300/15 bg-lime-300/[0.04] p-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-lime-300/80">
              How it works
            </p>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Add what you shipped, name the skills you used or learned, and attach proof if it exists.
              No hours to fill, no quotas to hit.
            </p>
          </section>
        </aside>
      </div>

      {modalOpen && (
        <EntryModal
          onClose={() => setModalOpen(false)}
          onSuccess={() => fetchData()}
        />
      )}
    </div>
  )
}
