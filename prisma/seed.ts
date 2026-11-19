import { PrismaClient } from '@prisma/client'
import { MILESTONES } from '../src/lib/constants'

const prisma = new PrismaClient({
  datasources: {
    db: { url: process.env.DIRECT_URL || process.env.DATABASE_URL },
  },
})

async function main() {
  console.log('Seeding milestone definitions...')
  for (const milestone of MILESTONES) {
    const id = milestone.name.replace(/[^a-z0-9]+/gi, '-').toLowerCase()
    await prisma.milestone.upsert({
      where: { id },
      create: { id, ...milestone, category: null },
      update: {
        name: milestone.name,
        description: milestone.description,
        icon: milestone.icon,
        type: milestone.type,
        threshold: milestone.threshold,
      },
    })
    console.log(`  ✓ ${milestone.name}`)
  }
  console.log('Done!')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
