import { Flame, Trophy, Calendar, Clock } from 'lucide-react'

interface StreakCardProps {
  currentStreak: number
  longestStreak: number
  totalDays: number
  totalHours: number
}

export default function StreakCard({ currentStreak, longestStreak, totalDays, totalHours }: StreakCardProps) {
  const stats = [
    {
      icon: Flame,
      label: 'Current Streak',
      value: currentStreak,
      unit: currentStreak === 1 ? 'day' : 'days',
      color: 'text-orange-400',
      bg: 'bg-orange-500/10 border-orange-500/20',
      glow: currentStreak > 0,
    },
    {
      icon: Trophy,
      label: 'Longest Streak',
      value: longestStreak,
      unit: longestStreak === 1 ? 'day' : 'days',
      color: 'text-yellow-400',
      bg: 'bg-yellow-500/10 border-yellow-500/20',
      glow: false,
    },
    {
      icon: Calendar,
      label: 'Total Days',
      value: totalDays,
      unit: totalDays === 1 ? 'day' : 'days',
      color: 'text-sky-400',
      bg: 'bg-sky-500/10 border-sky-500/20',
      glow: false,
    },
    {
      icon: Clock,
      label: 'Total Hours',
      value: totalHours,
      unit: 'hrs',
      color: 'text-purple-400',
      bg: 'bg-purple-500/10 border-purple-500/20',
      glow: false,
    },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {stats.map(({ icon: Icon, label, value, unit, color, bg, glow }) => (
        <div
          key={label}
          className={`relative card !p-4 border ${bg} overflow-hidden ${
            glow ? 'shadow-lg shadow-orange-500/10' : ''
          }`}
        >
          {glow && value > 0 && (
            <div className="absolute top-0 right-0 w-16 h-16 bg-orange-500/10 rounded-full -translate-y-4 translate-x-4 blur-xl" />
          )}
          <Icon size={20} className={`${color} mb-2`} />
          <div className={`text-2xl font-bold ${color}`}>
            {value}
            {glow && value > 2 && <span className="text-base ml-1">🔥</span>}
          </div>
          <div className="text-xs text-slate-400 mt-0.5">{label}</div>
          <div className="text-xs text-slate-600">{unit}</div>
        </div>
      ))}
    </div>
  )
}
