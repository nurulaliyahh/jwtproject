const { PrismaClient } = require('@prisma/client');
const logger = require('../utils/logger');

let prisma;

function getPrismaClient() {
  if (!prisma) {
    prisma = new PrismaClient({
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
    if (process.env.NODE_ENV === 'development') {
      prisma.$on('query', (e) => {
        logger.debug({
          query: e.query,
          params: e.params,
          duration: e.duration,
        }, 'Database query');
      });
    }

    prisma.$on('error', (e) => {
      logger.error(e, 'Database error');
    });
  }

  return prisma;
}

async function connectDatabase() {
  try {
    const client = getPrismaClient();
    await client.$connect();
    logger.info('Database connection established');
    return client;
  } catch (error) {
    logger.error('Failed to connect to database:', error);
    throw error;
  }
}

async function disconnectDatabase() {
  if (prisma) {
    await prisma.$disconnect();
    logger.info('Database connection closed');
  }
}

module.exports = {
  getPrismaClient,
  connectDatabase,
  disconnectDatabase,
};
