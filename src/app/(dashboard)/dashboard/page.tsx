'use client'

import { useState, useEffect, useCallback } from 'react'
import { format } from 'date-fns'
import ProgressBar from '@/components/ProgressBar'
import HourGrid from '@/components/HourGrid'
import StreakCard from '@/components/StreakCard'
import { DAILY_CATEGORY_GOALS } from '@/lib/constants'
import { RefreshCw, Award } from 'lucide-react'
import Link from 'next/link'

interface Upload {
  id: string
  hour: number
  category: string
  notes?: string | null
  filePath: string
  fileName: string
}

interface DailyLog {
  id: string
  totalHours: number
  isComplete: boolean
  uploads: Upload[]
}

interface StreakData {
  currentStreak: number
  longestStreak: number
  totalDays: number
  totalHours: number
}

export default function DashboardPage() {
  const today = format(new Date(), 'yyyy-MM-dd')
  const todayDisplay = format(new Date(), 'EEEE, MMMM d, yyyy')

  const [log, setLog] = useState<DailyLog | null>(null)
  const [streakData, setStreakData] = useState<StreakData | null>(null)
  const [loading, setLoading] = useState(true)
  const [newMilestones, setNewMilestones] = useState<string[]>([])

  const fetchData = useCallback(async () => {
    try {
      const [logRes, streakRes] = await Promise.all([
        fetch(`/api/daily-log?date=${today}`),
        fetch('/api/streak'),
      ])
      const logData = await logRes.json()
      const streakRaw = await streakRes.json()

      setLog(logData.log)
      setStreakData({
        currentStreak: streakRaw.streak?.currentStreak ?? 0,
        longestStreak: streakRaw.streak?.longestStreak ?? 0,
        totalDays: streakRaw.completeDays ?? 0,
        totalHours: streakRaw.totalHours ?? 0,
      })
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [today])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-2 border-sky-500/30 border-t-sky-500 rounded-full animate-spin" />
          <p className="text-slate-400 text-sm">Loading your progress...</p>
        </div>
      </div>
    )
  }

  const uploads = log?.uploads || []
  const totalHours = log?.totalHours || 0
  const isComplete = log?.isComplete || false

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Daily Dashboard</h1>
          <p className="text-slate-400 text-sm mt-1">{todayDisplay}</p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/milestones"
            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-800 text-slate-300 hover:text-yellow-400 hover:bg-yellow-500/10 transition-all text-sm border border-slate-700"
          >
            <Award size={15} />
            <span className="hidden sm:block">Milestones</span>
          </Link>
          <button
            onClick={fetchData}
            className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 border border-slate-700 transition-all"
            title="Refresh"
          >
            <RefreshCw size={16} />
          </button>
        </div>
      </div>

      {/* Completion banner */}
      {isComplete && (
        <div className="relative overflow-hidden rounded-2xl border border-green-500/30 bg-green-500/10 px-6 py-4">
          <div className="absolute inset-0 bg-gradient-to-r from-green-500/5 to-emerald-500/5" />
          <div className="relative flex items-center gap-3">
            <span className="text-3xl">🏆</span>
            <div>
              <p className="text-green-400 font-bold text-lg">Day Complete!</p>
              <p className="text-green-300/70 text-sm">You've logged all 17 hours today. Incredible work!</p>
            </div>
          </div>
        </div>
      )}

      {/* Motivational quote */}
      {!isComplete && totalHours === 0 && (
        <div className="rounded-2xl border border-sky-500/20 bg-sky-500/5 px-5 py-4">
          <p className="text-sky-300 text-sm font-medium">
            ⚡ Ready to grind? Upload your first hour of work proof to start today's session!
          </p>
        </div>
      )}

      {/* Progress */}
      <ProgressBar completed={totalHours} />

          {/* Category goals */}
          <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-bold text-white">Today&apos;s Domain Focus</h2>
                <p className="text-xs text-slate-500 mt-1">Build depth across your core skills</p>
              </div>
              <span className="text-xs text-slate-500">17 hours planned</span>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {DAILY_CATEGORY_GOALS.map((goal) => {
                const completed = uploads.filter((upload) => upload.category === goal.category).length
                const progress = Math.min((completed / goal.target) * 100, 100)

                return (
                  <div key={goal.category} className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-slate-200">{goal.label}</span>
                      <span className="text-slate-400">{completed}/{goal.target}h</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${progress}%`, backgroundColor: goal.color }}
                      />
                    </div>
                    <p className="text-xs text-slate-500">
                      {completed >= goal.target ? 'Target reached' : `${goal.target - completed}h remaining`}
                    </p>
                  </div>
                )
              })}
            </div>
          </section>

      {/* Streak stats */}
      {streakData && (
        <StreakCard
          currentStreak={streakData.currentStreak}
          longestStreak={streakData.longestStreak}
          totalDays={streakData.totalDays}
          totalHours={streakData.totalHours}
        />
      )}

      {/* Hour grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-white">
            Hourly Proof Grid
            <span className="text-slate-500 text-sm font-normal ml-2">
              {totalHours}/17 slots filled
            </span>
          </h2>
          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-green-500 inline-block" />
              Done
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-slate-700 inline-block" />
              Pending
            </span>
          </div>
        </div>
        <HourGrid uploads={uploads} date={today} onRefresh={fetchData} />
      </div>

      {/* Quick tip */}
      <p className="text-center text-slate-600 text-xs pb-4">
        Click any hour slot to upload your work proof screenshot
      </p>
    </div>
  )
}
