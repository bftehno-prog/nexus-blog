import { PrismaClient } from '@prisma/client'

// Force new PrismaClient to pick up new models
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

// Create new client to ensure all models are loaded
const createPrismaClient = () => {
  return new PrismaClient({
    log: ['query'],
  })
}

export const db = createPrismaClient()

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = db
}