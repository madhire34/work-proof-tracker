'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { format, isToday, isYesterday, parseISO } from 'date-fns'
import { Brain, Flame, Layers, Plus, Sparkles, Trophy } from 'lucide-react'
import EntryCard from '@/components/EntryCard'
import { buildDemoJournal } from '@/lib/demoJournal'

type Journal = ReturnType<typeof buildDemoJournal>

/**
 * The sample dates are relative to "today", so they are built in the browser.
 * Rendering them on the server would anchor the feed to the deploy region's
 * clock and show a reviewer in another timezone the wrong weekday.
 */
export default function DemoJournal() {
  const [journal, setJournal] = useState<Journal | null>(null)

  useEffect(() => {
    setJournal(buildDemoJournal())
  }, [])

  return (
    <div className="min-h-screen bg-slate-950">
      <div className="mx-auto max-w-6xl px-4 py-6">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2 font-semibold text-white">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-lime-300/30 bg-lime-300/10 text-sm">
              ⚡
            </span>
            WorkProof
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-300 transition-colors hover:border-lime-300/30 hover:text-lime-200"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="flex items-center gap-2 rounded-xl bg-lime-300 px-4 py-2 text-sm font-semibold text-[#0b1200] transition-colors hover:bg-lime-200"
            >
              <Plus size={16} />
              Start your journal
            </Link>
          </div>
        </header>

        <div className="mb-6 rounded-2xl border border-cyan-300/25 bg-cyan-300/[0.06] px-5 py-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-cyan-200/80">
            Demo journal
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
            This is sample data, not a real account — the entries, skills and streaks below show how
            the journal reads after two weeks of logging. Create an account to start your own ledger.
          </p>
        </div>

        {journal ? <JournalBody journal={journal} /> : <JournalSkeleton />}
      </div>
    </div>
  )
}

function JournalBody({ journal }: { journal: Journal }) {
  const { entries, skillMap, stats, todayCount } = journal

  const grouped = new Map<string, typeof entries>()
  for (const entry of entries) {
    const list = grouped.get(entry.date) ?? []
    list.push(entry)
    grouped.set(entry.date, list)
  }
  const days = Array.from(grouped.entries()).sort(([a], [b]) => b.localeCompare(a))

  const today = format(new Date(), 'EEEE, MMMM d, yyyy')
  const topSkillCount = skillMap[0]?.count ?? 1

  function dayLabel(date: string) {
    const parsed = parseISO(date)
    if (isToday(parsed)) return 'Today'
    if (isYesterday(parsed)) return 'Yesterday'
    return format(parsed, 'EEEE, MMM d')
  }

  return (
    <div className="space-y-6 pb-10">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-lime-300/80">
          Work ledger
        </p>
        <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-white">
          Your work journal
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          {today} ·{' '}
          {todayCount > 0
            ? `${todayCount} ${todayCount === 1 ? 'entry' : 'entries'} logged today`
            : 'nothing logged yet today'}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          {
            icon: Flame,
            label: 'Day streak',
            value: stats.currentStreak,
            hint: `${stats.totalDays} active days`,
            color: 'text-orange-300',
            bg: 'bg-orange-400/10',
          },
          {
            icon: Layers,
            label: 'Entries',
            value: stats.totalEntries,
            hint: `${stats.weekEntries} logged this week`,
            color: 'text-sky-300',
            bg: 'bg-sky-400/10',
          },
          {
            icon: Brain,
            label: 'Skills named',
            value: stats.totalSkills,
            hint: 'unique across the journal',
            color: 'text-lime-300',
            bg: 'bg-lime-300/10',
          },
          {
            icon: Trophy,
            label: 'Longest streak',
            value: stats.longestStreak,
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
        <section className="min-w-0">
          <div className="mb-3 flex items-end justify-between">
            <div>
              <h2 className="text-lg font-semibold text-white">Recent work</h2>
              <p className="text-xs text-slate-500">Grouped by day · title, notes and skills</p>
            </div>
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-600">
              {entries.length} total
            </span>
          </div>

          <div className="space-y-7">
            {days.map(([date, dayEntries]) => (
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
                    <EntryCard key={entry.id} entry={entry} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <aside className="space-y-4">
          <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-white">Skill map</h2>
                <p className="text-[11px] text-slate-500">What the work keeps teaching</p>
              </div>
              <Brain size={17} className="text-lime-300" />
            </div>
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
            </div>
          </section>

          <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <h2 className="text-base font-semibold text-white">This week</h2>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-slate-800/50 px-3 py-3">
                <p className="font-mono text-xl tabular-nums text-white">{stats.weekEntries}</p>
                <p className="mt-0.5 text-[11px] text-slate-500">entries logged</p>
              </div>
              <div className="rounded-xl bg-slate-800/50 px-3 py-3">
                <p className="font-mono text-xl tabular-nums text-white">{stats.currentStreak}</p>
                <p className="mt-0.5 text-[11px] text-slate-500">day streak</p>
              </div>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-slate-500">
              Momentum is a paper trail. Keep it honest.
            </p>
          </section>

          <section className="rounded-2xl border border-lime-300/15 bg-lime-300/[0.04] p-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-lime-300/80">
              How it works
            </p>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Add what you shipped, name the skills you used or learned, and attach proof if it
              exists. No hours to fill, no quotas to hit.
            </p>
            <Link
              href="/register"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-lime-300 px-4 py-2 text-sm font-semibold text-[#0b1200] transition-colors hover:bg-lime-200"
            >
              <Sparkles size={15} />
              Start your journal
            </Link>
          </section>
        </aside>
      </div>
    </div>
  )
}

function JournalSkeleton() {
  return (
    <div className="space-y-6 pb-10" aria-hidden="true">
      <div className="space-y-2">
        <div className="h-3 w-24 animate-pulse rounded bg-slate-800" />
        <div className="h-7 w-56 animate-pulse rounded bg-slate-800" />
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-32 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/60" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-40 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/60" />
          ))}
        </div>
        <div className="space-y-4">
          <div className="h-64 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/60" />
          <div className="h-40 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/60" />
        </div>
      </div>
    </div>
  )
}
