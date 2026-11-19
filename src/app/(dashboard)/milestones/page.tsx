'use client'

import { useEffect, useState } from 'react'
import { format } from 'date-fns'
import { Lock, Trophy } from 'lucide-react'

interface Milestone {
  id: string
  name: string
  description: string
  icon: string
  type: string
  threshold: number
  earned: boolean
  earnedAt: string | null
}

export default function MilestonesPage() {
  const [milestones, setMilestones] = useState<Milestone[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/milestones')
      .then((response) => response.json())
      .then((data) => {
        setMilestones(data.milestones || [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const earned = milestones.filter((milestone) => milestone.earned)
  const locked = milestones.filter((milestone) => !milestone.earned)

  function typeLabel(type: string, threshold: number) {
    switch (type) {
      case 'surface':
        return 'unused'
      case 'streak':
        return `${threshold}-day streak`
      case 'entry_count':
        return `${threshold} ${threshold === 1 ? 'entry' : 'entries'} logged`
      case 'skill_count':
        return `${threshold} ${threshold === 1 ? 'skill' : 'skills'} named`
      case 'active_days':
        return `${threshold} active ${threshold === 1 ? 'day' : 'days'}`
      default:
        return `${threshold} needed`
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-amber-300/20 border-t-amber-300" />
      </div>
    )
  }

  return (
    <div className="space-y-8 pb-10">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-amber-300/80">Proof of progress</p>
        <h1 className="mt-1.5 flex items-center gap-2 text-2xl font-semibold tracking-tight text-white">
          <Trophy size={22} className="text-amber-300" />
          Badges
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          {earned.length} of {milestones.length} earned · entries, skills, active days and streaks
        </p>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-sm font-medium text-slate-300">Overall progress</span>
          <span className="font-mono text-sm text-amber-300">
            {earned.length}/{milestones.length}
          </span>
        </div>
        <div className="h-2.5 overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-all duration-700"
            style={{ width: `${milestones.length ? (earned.length / milestones.length) * 100 : 0}%` }}
          />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            ['Entries', milestones.filter((m) => m.type === 'entry_count')],
            ['Skills', milestones.filter((m) => m.type === 'skill_count')],
            ['Streaks', milestones.filter((m) => m.type === 'streak')],
            ['Active days', milestones.filter((m) => m.type === 'active_days')],
          ].map(([label, group]) => {
            const items = group as Milestone[]
            return (
              <div key={label as string} className="rounded-xl bg-slate-800/40 px-3 py-2.5">
                <p className="font-mono text-sm text-white">
                  {items.filter((item) => item.earned).length}/{items.length}
                </p>
                <p className="text-[11px] text-slate-500">{label as string}</p>
              </div>
            )
          })}
        </div>
      </div>

      {earned.length > 0 && (
        <section>
          <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-white">
            Earned
            <span className="rounded-full bg-amber-400/15 px-2 py-0.5 text-xs font-semibold text-amber-300">
              {earned.length}
            </span>
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {earned.map((milestone) => (
              <div
                key={milestone.id}
                className="rounded-2xl border border-amber-300/25 bg-gradient-to-br from-amber-400/10 to-transparent p-4"
              >
                <div className="flex items-start gap-3">
                  <div className="text-3xl">{milestone.icon}</div>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-semibold text-amber-200">{milestone.name}</h3>
                    <p className="mt-0.5 text-xs text-slate-400">{milestone.description}</p>
                    <span className="mt-2 inline-block rounded-full bg-amber-400/15 px-2 py-0.5 text-[10px] font-medium text-amber-300">
                      {typeLabel(milestone.type, milestone.threshold)}
                    </span>
                    {milestone.earnedAt && (
                      <p className="mt-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                        earned {format(new Date(milestone.earnedAt), 'MMM d, yyyy')}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {locked.length > 0 && (
        <section>
          <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-white">
            <Lock size={16} className="text-slate-500" />
            Next up
            <span className="rounded-full bg-slate-800 px-2 py-0.5 text-xs font-semibold text-slate-400">
              {locked.length}
            </span>
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {locked.map((milestone) => (
              <div key={milestone.id} className="rounded-2xl border border-slate-800 bg-slate-900/50 p-4 opacity-60 transition-opacity hover:opacity-80">
                <div className="flex items-start gap-3">
                  <div className="text-3xl grayscale">{milestone.icon}</div>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-semibold text-slate-300">{milestone.name}</h3>
                    <p className="mt-0.5 text-xs text-slate-500">{milestone.description}</p>
                    <span className="mt-2 inline-block rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-medium text-slate-400">
                      {typeLabel(milestone.type, milestone.threshold)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {milestones.length === 0 && (
        <div className="py-12 text-center text-slate-500">
          <Trophy size={40} className="mx-auto mb-3 opacity-30" />
          <p>Badges appear after your first entry.</p>
        </div>
      )}
    </div>
  )
}
