'use client'

import { CheckCircle, Target } from 'lucide-react'
import { TOTAL_HOURS_GOAL } from '@/lib/constants'

interface ProgressBarProps {
  completed: number
  total?: number
}

export default function ProgressBar({ completed, total = TOTAL_HOURS_GOAL }: ProgressBarProps) {
  const pct = Math.min(100, Math.round((completed / total) * 100))
  const isDone = completed >= total

  function getBarColor() {
    if (isDone) return 'from-green-500 to-emerald-400'
    if (pct >= 75) return 'from-sky-500 to-blue-400'
    if (pct >= 50) return 'from-sky-500 to-cyan-400'
    if (pct >= 25) return 'from-yellow-500 to-amber-400'
    return 'from-slate-500 to-slate-400'
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            {isDone ? (
              <>
                <CheckCircle size={20} className="text-green-400" />
                Day Complete! 🎉
              </>
            ) : (
              <>
                <Target size={20} className="text-sky-400" />
                Today&apos;s Progress
              </>
            )}
          </h2>
          <p className="text-slate-400 text-sm mt-0.5">
            {completed} / {total} hours logged
          </p>
        </div>
        <div className="text-right">
          <div className={`text-3xl font-bold ${isDone ? 'text-green-400' : 'text-white'}`}>
            {pct}%
          </div>
          <div className="text-xs text-slate-500">{total - completed > 0 ? `${total - completed} remaining` : 'Done!'}</div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="relative">
        <div className="h-4 bg-slate-800 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full bg-gradient-to-r ${getBarColor()} transition-all duration-700 ease-out`}
            style={{ width: `${pct}%` }}
          />
        </div>
        {/* Hour markers */}
        <div className="flex mt-1">
          {Array.from({ length: total + 1 }).map((_, i) => (
            <div
              key={i}
              className="flex-1 flex justify-center"
            >
              {i % 4 === 0 && (
                <span className="text-[10px] text-slate-600">{i}</span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Hour pills row */}
      <div className="flex gap-1 mt-3 flex-wrap">
        {Array.from({ length: total }).map((_, i) => (
          <div
            key={i}
            className={`flex-1 min-w-[14px] h-2 rounded-sm transition-all duration-300 ${
              i < completed
                ? isDone
                  ? 'bg-green-500'
                  : 'bg-sky-500'
                : 'bg-slate-700'
            }`}
          />
        ))}
      </div>
    </div>
  )
}
