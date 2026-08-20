'use client'

import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import { Trophy, Lock } from 'lucide-react'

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
      .then((r) => r.json())
      .then((d) => {
        setMilestones(d.milestones || [])
        setLoading(false)
      })
  }, [])

  const earned = milestones.filter((m) => m.earned)
  const locked = milestones.filter((m) => !m.earned)

  function typeLabel(type: string, threshold: number) {
    switch (type) {
      case 'streak': return `${threshold}-day streak`
      case 'total_days': return `${threshold} complete days`
      case 'total_hours': return `${threshold} total hours`
      default: return `threshold: ${threshold}`
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-2 border-sky-500/30 border-t-sky-500 rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Trophy size={24} className="text-yellow-400" />
          Milestones
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          {earned.length} / {milestones.length} earned
        </p>
      </div>

      {/* Progress overview */}
      <div className="card">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-slate-300">Milestone Progress</span>
          <span className="text-sky-400 font-bold">{earned.length}/{milestones.length}</span>
        </div>
        <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-yellow-500 to-amber-400 rounded-full transition-all duration-700"
            style={{ width: `${milestones.length ? (earned.length / milestones.length) * 100 : 0}%` }}
          />
        </div>
        <div className="flex gap-1 mt-2">
          {milestones.map((m) => (
            <div
              key={m.id}
              className={`flex-1 h-1.5 rounded-sm ${m.earned ? 'bg-yellow-500' : 'bg-slate-700'}`}
            />
          ))}
        </div>
      </div>

      {/* Earned */}
      {earned.length > 0 && (
        <section>
          <h2 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
            ✨ Earned Badges
            <span className="bg-yellow-500/20 text-yellow-400 text-xs px-2 py-0.5 rounded-full font-semibold">
              {earned.length}
            </span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {earned.map((m) => (
              <div
                key={m.id}
                className="card border-yellow-500/30 bg-gradient-to-br from-yellow-500/10 to-amber-500/5 hover:border-yellow-400/50 transition-all"
              >
                <div className="flex items-start gap-3">
                  <div className="text-4xl">{m.icon}</div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-yellow-300 truncate">{m.name}</h3>
                    <p className="text-slate-400 text-xs mt-0.5">{m.description}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="badge bg-yellow-500/20 text-yellow-400">
                        {typeLabel(m.type, m.threshold)}
                      </span>
                    </div>
                    {m.earnedAt && (
                      <p className="text-slate-500 text-xs mt-1.5">
                        Earned {format(new Date(m.earnedAt), 'MMM d, yyyy')}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Locked */}
      {locked.length > 0 && (
        <section>
          <h2 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
            <Lock size={16} className="text-slate-500" />
            Locked Badges
            <span className="bg-slate-700 text-slate-400 text-xs px-2 py-0.5 rounded-full font-semibold">
              {locked.length}
            </span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {locked.map((m) => (
              <div
                key={m.id}
                className="card opacity-50 hover:opacity-70 transition-all"
              >
                <div className="flex items-start gap-3">
                  <div className="text-4xl grayscale">{m.icon}</div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-slate-400 truncate">{m.name}</h3>
                    <p className="text-slate-500 text-xs mt-0.5">{m.description}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="badge bg-slate-700 text-slate-500">
                        {typeLabel(m.type, m.threshold)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {milestones.length === 0 && (
        <div className="text-center py-12 text-slate-500">
          <Trophy size={40} className="mx-auto mb-3 opacity-30" />
          <p>No milestones yet. Complete your first day to start earning!</p>
        </div>
      )}
    </div>
  )
}
