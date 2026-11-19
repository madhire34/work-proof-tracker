export const CATEGORIES = [
  { value: 'Development', label: 'Development', color: '#22c55e', emoji: '💻' },
  { value: 'AI/ML', label: 'AI / Machine Learning', color: '#f59e0b', emoji: '🤖' },
  { value: 'Data', label: 'Data & Analytics', color: '#38bdf8', emoji: '📊' },
  { value: 'DSA', label: 'DSA', color: '#6366f1', emoji: '🧮' },
  { value: 'System Design', label: 'System Design', color: '#3b82f6', emoji: '🏗️' },
  { value: 'DevOps', label: 'DevOps / Cloud', color: '#ef4444', emoji: '☁️' },
  { value: 'Design', label: 'Design', color: '#ec4899', emoji: '🎨' },
  { value: 'Research', label: 'Research', color: '#8b5cf6', emoji: '🔬' },
  { value: 'Other', label: 'Other', color: '#64748b', emoji: '📝' },
] as const

export type Category = (typeof CATEGORIES)[number]['value']

export function getCategory(value: string) {
  return CATEGORIES.find((c) => c.value === value) ?? { value, label: value, color: '#64748b', emoji: '📝' }
}

export const SKILL_SUGGESTIONS = [
  'React',
  'Next.js',
  'TypeScript',
  'Python',
  'SQL',
  'Node.js',
  'System Design',
  'Docker',
  'APIs',
  'Testing',
  'Git',
  'Figma',
  'Data Structures',
  'Machine Learning',
]

export const MILESTONES = [
  // Entries
  { name: 'First Proof', description: 'Log your first piece of work', icon: '🌱', type: 'entry_count', threshold: 1 },
  { name: 'Getting Consistent', description: 'Log 10 pieces of work', icon: '📗', type: 'entry_count', threshold: 10 },
  { name: 'Deep Work', description: 'Log 50 pieces of work', icon: '🧱', type: 'entry_count', threshold: 50 },
  { name: 'Prolific', description: 'Log 100 pieces of work', icon: '📚', type: 'entry_count', threshold: 100 },
  // Skills
  { name: 'Skill Scout', description: 'Name 5 different skills you learned', icon: '🧭', type: 'skill_count', threshold: 5 },
  { name: 'Skill Builder', description: 'Name 15 different skills', icon: '🧠', type: 'skill_count', threshold: 15 },
  { name: 'Skill Architect', description: 'Name 30 different skills', icon: '🏛️', type: 'skill_count', threshold: 30 },
  // Streak
  { name: '3-Day Rhythm', description: 'Log work 3 days in a row', icon: '⚡', type: 'streak', threshold: 3 },
  { name: 'Week Rhythm', description: 'Log work 7 days in a row', icon: '🔥', type: 'streak', threshold: 7 },
  { name: 'Month Rhythm', description: 'Log work 30 days in a row', icon: '🏆', type: 'streak', threshold: 30 },
  // Active days
  { name: '10 Active Days', description: 'Show up and log work on 10 days', icon: '🗓️', type: 'active_days', threshold: 10 },
  { name: '100 Active Days', description: 'Show up and log work on 100 days', icon: '💎', type: 'active_days', threshold: 100 },
]

export const MILESTONE_IDS = MILESTONES.map((m) =>
  m.name.replace(/[^a-z0-9]+/gi, '-').toLowerCase()
)
