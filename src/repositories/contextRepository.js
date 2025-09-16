const { getPrismaClient } = require('../config/database');

class ContextRepository {
  constructor() {
    this.prisma = getPrismaClient();
  }

  async updateLoginContext(userId, ipAddress, userAgent) {
    // Check if context already exists
    const existingContext = await this.prisma.loginContext.findFirst({
      where: {
        userId,
        ipAddress,
        userAgent,
      },
    });

    if (existingContext) {
      // Update existing context
      return await this.prisma.loginContext.update({
        where: { id: existingContext.id },
        data: { lastLogin: new Date() },
      });
    } else {
      // Create new context
      return await this.prisma.loginContext.create({
        data: {
          userId,
          ipAddress,
          userAgent,
        },
      });
    }
  }

  async getLatestContext(userId) {
    return await this.prisma.loginContext.findFirst({
      where: { userId },
      orderBy: { lastLogin: 'desc' },
    });
  }

  async getUserContexts(userId, limit = 10) {
    return await this.prisma.loginContext.findMany({
      where: { userId },
      orderBy: { lastLogin: 'desc' },
      take: limit,
    });
  }

  async getContextByDetails(userId, ipAddress, userAgent) {
    return await this.prisma.loginContext.findFirst({
      where: {
        userId,
        ipAddress,
        userAgent,
      },
    });
  }

  async deleteOldContexts(userId, keepRecent = 50) {
    // Get contexts to keep
    const contextsToKeep = await this.prisma.loginContext.findMany({
      where: { userId },
      orderBy: { lastLogin: 'desc' },
      take: keepRecent,
      select: { id: true },
    });

    const idsToKeep = contextsToKeep.map(ctx => ctx.id);

    // Delete old contexts
    return await this.prisma.loginContext.deleteMany({
      where: {
        userId,
        id: {
          notIn: idsToKeep,
        },
      },
    });
  }

  async deleteUserContexts(userId) {
    return await this.prisma.loginContext.deleteMany({
      where: { userId },
    });
  }

  async getAllContextsForAnalysis(userId) {
    return await this.prisma.loginContext.findMany({
      where: { userId },
      orderBy: { lastLogin: 'desc' },
      select: {
        ipAddress: true,
        userAgent: true,
        lastLogin: true,
      },
    });
  }
}

module.exports = ContextRepository;
