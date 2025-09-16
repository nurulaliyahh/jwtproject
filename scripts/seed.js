const bcrypt = require('bcryptjs');
const { getPrismaClient } = require('../src/config/database');
const CryptoUtils = require('../src/utils/crypto');
const logger = require('../src/utils/logger');

async function seed() {
  const prisma = getPrismaClient();

  try {
    logger.info('Starting database seed...');

    // Clear existing data
    await prisma.loginContext.deleteMany({});
    await prisma.userKey.deleteMany({});
    await prisma.user.deleteMany({});

    logger.info('Cleared existing data');

    // Create demo users
    const users = [];
    const bcryptRounds = parseInt(process.env.BCRYPT_ROUNDS) || 12;

    // Create admin user
    const adminUser = await prisma.user.create({
      data: {
        email: 'admin@test.com',
        passwordHash: await bcrypt.hash('password123', bcryptRounds),
        status: 'ACTIVE',
      },
    });

    // Create admin's secret key
    await prisma.userKey.create({
      data: {
        userId: adminUser.id,
        secretKey: CryptoUtils.generateSecretKey(),
        active: true,
      },
    });

    users.push(adminUser);
    logger.info(`Created admin user: ${adminUser.email}`);

    // Create 10 demo users
    for (let i = 1; i <= 10; i++) {
      const user = await prisma.user.create({
        data: {
          email: `user${i}@test.com`,
          passwordHash: await bcrypt.hash('password123', bcryptRounds),
          status: 'ACTIVE',
        },
      });

      // Create user's secret key
      await prisma.userKey.create({
        data: {
          userId: user.id,
          secretKey: CryptoUtils.generateSecretKey(),
          active: true,
        },
      });

      // Create initial login context
      await prisma.loginContext.create({
        data: {
          userId: user.id,
          ipAddress: `192.168.1.${100 + i}`,
          userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        },
      });

      users.push(user);
      logger.info(`Created user: ${user.email}`);
    }

    // Create some additional login contexts for testing adaptive security
    const testContexts = [
      {
        userId: users[1].id, // user1@test.com
        ipAddress: '10.0.0.100',
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
      },
      {
        userId: users[1].id,
        ipAddress: '203.0.113.50',
        userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_7_1 like Mac OS X) AppleWebKit/605.1.15',
      },
      {
        userId: users[2].id, // user2@test.com
        ipAddress: '198.51.100.25',
        userAgent: 'Mozilla/5.0 (Linux; Android 11; SM-G991B) AppleWebKit/537.36',
      },
    ];

    for (const context of testContexts) {
      await prisma.loginContext.create({
        data: context,
      });
    }

    logger.info('Created additional login contexts for testing');

    // Log demo credentials
    logger.info('\n=== DEMO CREDENTIALS ===');
    logger.info('Admin User:');
    logger.info('  Email: admin@test.com');
    logger.info('  Password: password123');
    logger.info('\nDemo Users:');
    for (let i = 1; i <= 10; i++) {
      logger.info(`  Email: user${i}@test.com`);
      logger.info(`  Password: password123`);
    }
    logger.info('\nAll users have unique per-user JWT secret keys');
    logger.info('Login contexts have been pre-populated for adaptive security testing');
    logger.info('========================\n');

    logger.info('Database seed completed successfully!');
  } catch (error) {
    logger.error('Seed failed:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run seed if called directly
if (require.main === module) {
  seed()
    .catch((error) => {
      logger.error('Seed script failed:', error);
      process.exit(1);
    });
}

module.exports = seed;
