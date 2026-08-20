export const CATEGORIES = [
  { value: 'DSA', label: 'Data Structures & Algorithms', color: '#6366f1', emoji: '🧮' },
  { value: 'Full Stack', label: 'Full Stack Development', color: '#22c55e', emoji: '💻' },
  { value: 'AI/ML', label: 'AI / Machine Learning', color: '#f59e0b', emoji: '🤖' },
  { value: 'System Design', label: 'System Design', color: '#3b82f6', emoji: '🏗️' },
  { value: 'DevOps', label: 'DevOps / Cloud', color: '#ef4444', emoji: '☁️' },
  { value: 'CS Fundamentals', label: 'CS Fundamentals', color: '#8b5cf6', emoji: '📚' },
  { value: 'Projects', label: 'Projects', color: '#ec4899', emoji: '🚀' },
  { value: 'Other', label: 'Other', color: '#64748b', emoji: '📝' },
]

export const TOTAL_HOURS_GOAL = 17

export const DAILY_CATEGORY_GOALS = [
  { category: 'DSA', label: 'DSA', target: 3, color: '#6366f1' },
  { category: 'Full Stack', label: 'Development', target: 4, color: '#22c55e' },
  { category: 'AI/ML', label: 'AI / ML', target: 10, color: '#f59e0b' },
] as const

export const MILESTONES = [
  // Streak milestones
  { name: 'First Spark', description: 'Complete your first day', icon: '✨', type: 'total_days', threshold: 1 },
  { name: '3-Day Streak', description: 'Maintain a 3-day streak', icon: '🔥', type: 'streak', threshold: 3 },
  { name: 'Week Warrior', description: 'Maintain a 7-day streak', icon: '⚡', type: 'streak', threshold: 7 },
  { name: 'Fortnight Fighter', description: 'Maintain a 14-day streak', icon: '💪', type: 'streak', threshold: 14 },
  { name: 'Month Master', description: 'Maintain a 30-day streak', icon: '🏆', type: 'streak', threshold: 30 },
  { name: '100-Day Legend', description: 'Maintain a 100-day streak', icon: '👑', type: 'streak', threshold: 100 },
  // Total days
  { name: '10 Days Done', description: 'Complete 10 full days', icon: '🌟', type: 'total_days', threshold: 10 },
  { name: '30 Days Grind', description: 'Complete 30 full days', icon: '💎', type: 'total_days', threshold: 30 },
  { name: '100 Days Club', description: 'Complete 100 full days', icon: '🎯', type: 'total_days', threshold: 100 },
  // Total hours
  { name: '100 Hours', description: 'Log 100 total hours', icon: '⏱️', type: 'total_hours', threshold: 100 },
  { name: '500 Hours', description: 'Log 500 total hours', icon: '🕐', type: 'total_hours', threshold: 500 },
  { name: '1000 Hours', description: '1000 hours of mastery', icon: '🌈', type: 'total_hours', threshold: 1000 },
]

export const HOUR_SLOTS = Array.from({ length: 17 }, (_, i) => i)

export type Category = typeof CATEGORIES[number]['value']
