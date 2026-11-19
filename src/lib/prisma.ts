import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

/**
 * Serverless functions multiply quickly, and Supabase's session-mode pooler
 * only allows a handful of client connections. Runtime queries must go through
 * the pooled DATABASE_URL with one connection per instance; DIRECT_URL is for
 * migrations only.
 */
function runtimeDatabaseUrl() {
  const raw = process.env.DATABASE_URL || process.env.DIRECT_URL
  if (!raw) throw new Error('DATABASE_URL is not set')

  try {
    const url = new URL(raw)
    if (!url.searchParams.has('connection_limit')) url.searchParams.set('connection_limit', '1')
    if (!url.searchParams.has('pool_timeout')) url.searchParams.set('pool_timeout', '20')
    // Transaction-mode pooler (port 6543) needs pgbouncer mode in Prisma.
    if (url.port === '6543' && !url.searchParams.has('pgbouncer')) {
      url.searchParams.set('pgbouncer', 'true')
    }
    return url.toString()
  } catch {
    return raw
  }
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasources: { db: { url: runtimeDatabaseUrl() } },
    log: process.env.NODE_ENV === 'production' ? ['error'] : ['warn', 'error'],
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
