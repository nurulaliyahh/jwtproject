const { getPrismaClient } = require('../config/database');

class UserRepository {
  constructor() {
    this.prisma = getPrismaClient();
  }

  async findByEmail(email) {
    return await this.prisma.user.findUnique({
      where: { email },
      include: {
        userKeys: {
          where: { active: true },
          orderBy: { rotatedAt: 'desc' },
          take: 1,
        },
      },
    });
  }

  async findById(id) {
    return await this.prisma.user.findUnique({
      where: { id },
      include: {
        userKeys: {
          where: { active: true },
          orderBy: { rotatedAt: 'desc' },
          take: 1,
        },
      },
    });
  }

  async createUser(userData) {
    return await this.prisma.user.create({
      data: userData,
      include: {
        userKeys: true,
      },
    });
  }

  async updateUser(id, userData) {
    return await this.prisma.user.update({
      where: { id },
      data: userData,
    });
  }

  async deleteUser(id) {
    return await this.prisma.user.delete({
      where: { id },
    });
  }

  async listUsers(skip = 0, take = 10) {
    return await this.prisma.user.findMany({
      skip,
      take,
      select: {
        id: true,
        email: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async countUsers() {
    return await this.prisma.user.count();
  }

  async updatePassword(id, passwordHash) {
    return await this.prisma.user.update({
      where: { id },
      data: { passwordHash },
    });
  }
}

module.exports = UserRepository;
