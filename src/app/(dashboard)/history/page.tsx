'use client'

import { useState, useEffect, useCallback } from 'react'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, parseISO, getDaysInMonth } from 'date-fns'
import { ChevronLeft, ChevronRight, Calendar, CheckCircle, XCircle } from 'lucide-react'
import { CATEGORIES } from '@/lib/constants'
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
  date: string
  totalHours: number
  isComplete: boolean
  uploads: Upload[]
}

export default function HistoryPage() {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [logs, setLogs] = useState<DailyLog[]>([])
  const [selectedLog, setSelectedLog] = useState<DailyLog | null>(null)
  const [loading, setLoading] = useState(true)

  const month = format(currentDate, 'yyyy-MM')

  const fetchLogs = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/history?month=${month}`)
      const data = await res.json()
      setLogs(data.logs || [])
    } finally {
      setLoading(false)
    }
  }, [month])

  useEffect(() => {
    fetchLogs()
  }, [fetchLogs])

  const logMap = new Map(logs.map((l) => [l.date, l]))

  const monthStart = startOfMonth(currentDate)
  const monthEnd = endOfMonth(currentDate)
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd })

  // Pad with empty days to start on correct weekday (0=Sun)
  const startPad = monthStart.getDay()
  const emptyCells = Array(startPad).fill(null)

  function getCategoryStats(log: DailyLog) {
    const counts: Record<string, number> = {}
    for (const u of log.uploads) {
      counts[u.category] = (counts[u.category] || 0) + 1
    }
    return Object.entries(counts).sort((a, b) => b[1] - a[1])
  }

  const totalComplete = logs.filter((l) => l.isComplete).length
  const totalHours = logs.reduce((s, l) => s + l.totalHours, 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Calendar size={24} className="text-sky-400" />
            Study History
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            {totalComplete} complete days · {totalHours} hours this month
          </p>
        </div>
        <Link
          href="/dashboard"
          className="btn-secondary text-sm hidden sm:flex items-center gap-2"
        >
          Back to Dashboard
        </Link>
      </div>

      {/* Month nav */}
      <div className="card !p-4">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1))}
            className="p-2 hover:bg-slate-700 rounded-lg transition-colors text-slate-400 hover:text-white"
          >
            <ChevronLeft size={18} />
          </button>
          <h2 className="text-lg font-bold text-white">{format(currentDate, 'MMMM yyyy')}</h2>
          <button
            onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1))}
            className="p-2 hover:bg-slate-700 rounded-lg transition-colors text-slate-400 hover:text-white"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        {/* Day headers */}
        <div className="grid grid-cols-7 mb-2">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
            <div key={d} className="text-center text-xs font-semibold text-slate-500 py-1">{d}</div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-1">
          {emptyCells.map((_, i) => <div key={`e-${i}`} />)}
          {days.map((day) => {
            const dateStr = format(day, 'yyyy-MM-dd')
            const log = logMap.get(dateStr)
            const isTodays = isToday(day)
            const hasLog = !!log

            return (
              <button
                key={dateStr}
                onClick={() => log && setSelectedLog(log === selectedLog ? null : log)}
                className={`relative aspect-square rounded-lg flex flex-col items-center justify-center text-sm font-medium transition-all duration-200 ${
                  log?.isComplete
                    ? 'bg-green-500/20 text-green-400 border border-green-500/40 hover:bg-green-500/30'
                    : hasLog
                    ? 'bg-sky-500/10 text-sky-400 border border-sky-500/30 hover:bg-sky-500/20'
                    : isTodays
                    ? 'bg-sky-500/5 text-sky-300 border border-sky-500/30'
                    : 'text-slate-500 hover:bg-slate-800 border border-transparent'
                } ${selectedLog?.date === dateStr ? 'ring-2 ring-sky-500' : ''}`}
              >
                <span className="text-xs">{format(day, 'd')}</span>
                {log && (
                  <div className={`text-[9px] font-bold mt-0.5 ${log.isComplete ? 'text-green-400' : 'text-sky-400'}`}>
                    {log.totalHours}/17
                  </div>
                )}
                {isTodays && (
                  <div className="absolute bottom-1 w-1 h-1 rounded-full bg-sky-400" />
                )}
              </button>
            )
          })}
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 mt-4 text-xs text-slate-500">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-green-500/30 border border-green-500/40 inline-block" />
            Complete (17/17)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-sky-500/20 border border-sky-500/30 inline-block" />
            Partial
          </span>
        </div>
      </div>

      {/* Selected day detail */}
      {selectedLog && (
        <div className="card border-sky-500/30 bg-sky-500/5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-white">
                {format(parseISO(selectedLog.date), 'EEEE, MMMM d yyyy')}
              </h3>
              <p className="text-slate-400 text-sm mt-0.5">
                {selectedLog.totalHours}/17 hours · {selectedLog.isComplete ? '✅ Complete' : '⏳ Partial'}
              </p>
            </div>
            {selectedLog.isComplete ? (
              <CheckCircle size={24} className="text-green-400" />
            ) : (
              <XCircle size={24} className="text-slate-500" />
            )}
          </div>

          {/* Category breakdown */}
          {selectedLog.uploads.length > 0 && (
            <div className="mb-4">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Categories</p>
              <div className="flex flex-wrap gap-2">
                {getCategoryStats(selectedLog).map(([cat, count]) => {
                  const catData = CATEGORIES.find((c) => c.value === cat)
                  return (
                    <span
                      key={cat}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium"
                      style={{ background: (catData?.color || '#64748b') + '22', color: catData?.color || '#64748b' }}
                    >
                      {catData?.emoji} {cat} <span className="opacity-70">×{count}</span>
                    </span>
                  )
                })}
              </div>
            </div>
          )}

          {/* Upload grid */}
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Uploaded Proofs</p>
            <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-9 gap-2">
              {Array.from({ length: 17 }).map((_, i) => {
                const upload = selectedLog.uploads.find((u) => u.hour === i)
                const isImg = upload?.fileName.match(/\.(jpg|jpeg|png|webp|gif)$/i)
                return (
                  <div
                    key={i}
                    className={`aspect-square rounded-lg border flex items-center justify-center text-xs font-bold overflow-hidden relative ${
                      upload
                        ? 'border-green-500/40 bg-green-500/10'
                        : 'border-slate-700 bg-slate-800'
                    }`}
                    title={upload ? `Hour ${i + 1}: ${upload.category}` : `Hour ${i + 1}: Not uploaded`}
                  >
                    {upload && isImg ? (
                      <img src={upload.filePath} alt="" className="w-full h-full object-cover" />
                    ) : upload ? (
                      <span className="text-green-400 text-lg">✓</span>
                    ) : (
                      <span className="text-slate-600">{i + 1}</span>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Recent logs list */}
      {logs.length === 0 && !loading && (
        <div className="text-center py-12 text-slate-500">
          <Calendar size={40} className="mx-auto mb-3 opacity-30" />
          <p>No study sessions this month.</p>
          <Link href="/dashboard" className="text-sky-400 hover:text-sky-300 text-sm mt-2 inline-block">
            Start today →
          </Link>
        </div>
      )}
    </div>
  )
}
