const { getPrismaClient } = require('../config/database');

class KeyRepository {
  constructor() {
    this.prisma = getPrismaClient();
  }

  async getActiveKey(userId) {
    return await this.prisma.userKey.findFirst({
      where: {
        userId,
        active: true,
      },
      orderBy: { rotatedAt: 'desc' },
    });
  }

  async createKey(userId, secretKey) {
    // Deactivate existing keys
    await this.prisma.userKey.updateMany({
      where: { userId },
      data: { active: false },
    });

    // Create new active key
    return await this.prisma.userKey.create({
      data: {
        userId,
        secretKey,
        active: true,
      },
    });
  }

  async rotateKey(userId, newSecretKey) {
    return await this.createKey(userId, newSecretKey);
  }

  async deactivateUserKeys(userId) {
    return await this.prisma.userKey.updateMany({
      where: { userId },
      data: { active: false },
    });
  }

  async getUserKeys(userId, includeInactive = false) {
    const where = { userId };
    if (!includeInactive) {
      where.active = true;
    }

    return await this.prisma.userKey.findMany({
      where,
      orderBy: { rotatedAt: 'desc' },
    });
  }

  async deleteUserKeys(userId) {
    return await this.prisma.userKey.deleteMany({
      where: { userId },
    });
  }

  async getKeyById(keyId) {
    return await this.prisma.userKey.findUnique({
      where: { id: keyId },
    });
  }
}

module.exports = KeyRepository;
