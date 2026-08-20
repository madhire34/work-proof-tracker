import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient({
  datasources: {
    db: { url: process.env.DIRECT_URL || process.env.DATABASE_URL },
  },
})

const MILESTONES = [
  { name: 'First Spark', description: 'Complete your first day', icon: '✨', type: 'total_days', threshold: 1 },
  { name: '3-Day Streak', description: 'Maintain a 3-day streak', icon: '🔥', type: 'streak', threshold: 3 },
  { name: 'Week Warrior', description: 'Maintain a 7-day streak', icon: '⚡', type: 'streak', threshold: 7 },
  { name: 'Fortnight Fighter', description: 'Maintain a 14-day streak', icon: '💪', type: 'streak', threshold: 14 },
  { name: 'Month Master', description: 'Maintain a 30-day streak', icon: '🏆', type: 'streak', threshold: 30 },
  { name: '100-Day Legend', description: 'Maintain a 100-day streak', icon: '👑', type: 'streak', threshold: 100 },
  { name: '10 Days Done', description: 'Complete 10 full days', icon: '🌟', type: 'total_days', threshold: 10 },
  { name: '30 Days Grind', description: 'Complete 30 full days', icon: '💎', type: 'total_days', threshold: 30 },
  { name: '100 Days Club', description: 'Complete 100 full days', icon: '🎯', type: 'total_days', threshold: 100 },
  { name: '100 Hours', description: 'Log 100 total hours', icon: '⏱️', type: 'total_hours', threshold: 100 },
  { name: '500 Hours', description: 'Log 500 total hours', icon: '🕐', type: 'total_hours', threshold: 500 },
  { name: '1000 Hours', description: '1000 hours of mastery', icon: '🌈', type: 'total_hours', threshold: 1000 },
]

async function main() {
  console.log('Seeding milestones...')
  for (const m of MILESTONES) {
    const id = m.name.replace(/\s+/g, '-').toLowerCase()
    await prisma.milestone.upsert({
      where: { id },
      create: { id, ...m, category: null },
      update: {},
    })
    console.log(`  ✓ ${m.name}`)
  }
  console.log('Done!')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
