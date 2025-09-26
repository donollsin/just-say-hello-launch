import { PrismaClient } from "../../generated/prisma";
import { logger } from "./logger";

// Create a single instance of PrismaClient
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient({
  log: [
    {
      emit: 'event',
      level: 'query',
    },
    {
      emit: 'event',
      level: 'error',
    },
    {
      emit: 'event',
      level: 'info',
    },
    {
      emit: 'event',
      level: 'warn',
    },
  ],
});

// Log database queries in development
if (process.env.NODE_ENV !== 'production') {
  prisma.$on('query', (e) => {
    logger.debug('Query: ' + e.query);
    logger.debug('Params: ' + e.params);
    logger.debug('Duration: ' + e.duration + 'ms');
  });
}

prisma.$on('error', (e) => {
  logger.error('Database error: ' + e.message);
});

prisma.$on('info', (e) => {
  logger.info('Database info: ' + e.message);
});

prisma.$on('warn', (e) => {
  logger.warn('Database warning: ' + e.message);
});

// Store the client in global scope to prevent multiple instances in development
if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

// Connection helper for testing
export async function testPrismaConnection() {
  try {
    await prisma.$connect();
    logger.info("✅ Prisma database connection successful");
    return true;
  } catch (error) {
    logger.error("❌ Prisma database connection failed:", error);
    return false;
  }
}

// Graceful shutdown
export async function disconnectPrisma() {
  try {
    await prisma.$disconnect();
    logger.info("✅ Prisma database disconnected");
  } catch (error) {
    logger.error("❌ Error disconnecting Prisma:", error);
  }
}

// Handle process termination
process.on('beforeExit', async () => {
  await disconnectPrisma();
});

process.on('SIGINT', async () => {
  await disconnectPrisma();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await disconnectPrisma();
  process.exit(0);
});

