const AuthService = require('../services/authService');
const UserRepository = require('../repositories/userRepository');
const KeyRepository = require('../repositories/keyRepository');
const { adminUserListSchema, userIdSchema } = require('../utils/schemas');
const logger = require('../utils/logger');

class AdminController {
  constructor() {
    this.authService = new AuthService();
    this.userRepo = new UserRepository();
    this.keyRepo = new KeyRepository();
  }

  /**
   * Get list of users (paginated)
   */
  async getUsers(req, res) {
    try {
      // Validate query parameters
      const validatedQuery = adminUserListSchema.parse(req.query);
      const { page, limit } = validatedQuery;

      const skip = (page - 1) * limit;

      // Get users and total count
      const [users, total] = await Promise.all([
        this.userRepo.listUsers(skip, limit),
        this.userRepo.countUsers(),
      ]);

      const totalPages = Math.ceil(total / limit);

      res.json({
        users,
        pagination: {
          page,
          limit,
          total,
          totalPages,
          hasNext: page < totalPages,
          hasPrev: page > 1,
        },
      });
    } catch (error) {
      logger.error({
        error: error.message,
        adminId: req.auth.userId,
      }, 'Failed to get users list');

      res.status(400).json({
        error: 'Users list retrieval failed',
        message: error.message,
      });
    }
  }

  /**
   * Get user details by ID
   */
  async getUserById(req, res) {
    try {
      // Validate user ID
      const validatedParams = userIdSchema.parse(req.params);
      const { id } = validatedParams;

      const user = await this.userRepo.findById(id);
      if (!user) {
        return res.status(404).json({
          error: 'User not found',
          message: 'User with the specified ID does not exist',
        });
      }

      // Get user's keys information
      const userKeys = await this.keyRepo.getUserKeys(id, true);

      res.json({
        user: {
          id: user.id,
          email: user.email,
          status: user.status,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        },
        keys: userKeys.map(key => ({
          id: key.id,
          active: key.active,
          rotatedAt: key.rotatedAt,
        })),
        stats: {
          totalKeys: userKeys.length,
          activeKeys: userKeys.filter(k => k.active).length,
        },
      });
    } catch (error) {
      logger.error({
        error: error.message,
        adminId: req.auth.userId,
        targetUserId: req.params.id,
      }, 'Failed to get user details');

      res.status(400).json({
        error: 'User details retrieval failed',
        message: error.message,
      });
    }
  }

  /**
   * Force rotate user's authentication key
   */
  async rotateUserKey(req, res) {
    try {
      // Validate user ID
      const validatedParams = userIdSchema.parse(req.params);
      const { id } = validatedParams;

      // Check if user exists
      const user = await this.userRepo.findById(id);
      if (!user) {
        return res.status(404).json({
          error: 'User not found',
          message: 'User with the specified ID does not exist',
        });
      }

      // Rotate user's key
      const newKey = await this.authService.rotateUserKey(id);

      logger.warn({
        adminId: req.auth.userId,
        targetUserId: id,
        targetEmail: user.email,
        newKeyId: newKey.id,
      }, 'User key rotated by admin');

      res.json({
        message: 'User key rotated successfully',
        info: 'User will need to re-authenticate with existing credentials',
        keyRotated: {
          keyId: newKey.id,
          rotatedAt: newKey.rotatedAt,
        },
      });
    } catch (error) {
      logger.error({
        error: error.message,
        adminId: req.auth.userId,
        targetUserId: req.params.id,
      }, 'Failed to rotate user key');

      res.status(500).json({
        error: 'Key rotation failed',
        message: 'Internal server error',
      });
    }
  }

  /**
   * Update user status (activate/deactivate/suspend)
   */
  async updateUserStatus(req, res) {
    try {
      // Validate user ID
      const validatedParams = userIdSchema.parse(req.params);
      const { id } = validatedParams;

      const { status } = req.body;
      
      if (!status || !['ACTIVE', 'INACTIVE', 'SUSPENDED'].includes(status)) {
        return res.status(400).json({
          error: 'Invalid status',
          message: 'Status must be one of: ACTIVE, INACTIVE, SUSPENDED',
        });
      }

      // Check if user exists
      const user = await this.userRepo.findById(id);
      if (!user) {
        return res.status(404).json({
          error: 'User not found',
          message: 'User with the specified ID does not exist',
        });
      }

      // Prevent admin from changing their own status
      if (id === req.auth.userId) {
        return res.status(400).json({
          error: 'Cannot change own status',
          message: 'Administrators cannot change their own account status',
        });
      }

      // Update user status
      const updatedUser = await this.userRepo.updateUser(id, { status });

      logger.warn({
        adminId: req.auth.userId,
        targetUserId: id,
        targetEmail: user.email,
        oldStatus: user.status,
        newStatus: status,
      }, 'User status changed by admin');

      res.json({
        message: 'User status updated successfully',
        user: {
          id: updatedUser.id,
          email: updatedUser.email,
          status: updatedUser.status,
          updatedAt: updatedUser.updatedAt,
        },
      });
    } catch (error) {
      logger.error({
        error: error.message,
        adminId: req.auth.userId,
        targetUserId: req.params.id,
      }, 'Failed to update user status');

      res.status(500).json({
        error: 'Status update failed',
        message: 'Internal server error',
      });
    }
  }

  /**
   * Get system statistics
   */
  async getSystemStats(req, res) {
    try {
      // Get user counts by status
      const totalUsers = await this.userRepo.countUsers();
      
      // This is a simplified version - in a real system you might want
      // to add more detailed statistics from the database
      const stats = {
        users: {
          total: totalUsers,
          // You could add more detailed breakdowns here
        },
        system: {
          uptime: process.uptime(),
          nodeVersion: process.version,
          environment: process.env.NODE_ENV,
        },
        timestamp: new Date().toISOString(),
      };

      res.json(stats);
    } catch (error) {
      logger.error({
        error: error.message,
        adminId: req.auth.userId,
      }, 'Failed to get system stats');

      res.status(500).json({
        error: 'System stats retrieval failed',
        message: 'Internal server error',
      });
    }
  }

  /**
   * Delete user account (admin action)
   */
  async deleteUser(req, res) {
    try {
      // Validate user ID
      const validatedParams = userIdSchema.parse(req.params);
      const { id } = validatedParams;

      // Check if user exists
      const user = await this.userRepo.findById(id);
      if (!user) {
        return res.status(404).json({
          error: 'User not found',
          message: 'User with the specified ID does not exist',
        });
      }

      // Prevent admin from deleting their own account
      if (id === req.auth.userId) {
        return res.status(400).json({
          error: 'Cannot delete own account',
          message: 'Administrators cannot delete their own account',
        });
      }

      // Delete user
      await this.userRepo.deleteUser(id);

      logger.warn({
        adminId: req.auth.userId,
        deletedUserId: id,
        deletedUserEmail: user.email,
      }, 'User deleted by admin');

      res.json({
        message: 'User deleted successfully',
        deletedUser: {
          id: user.id,
          email: user.email,
        },
      });
    } catch (error) {
      logger.error({
        error: error.message,
        adminId: req.auth.userId,
        targetUserId: req.params.id,
      }, 'Failed to delete user');

      res.status(500).json({
        error: 'User deletion failed',
        message: 'Internal server error',
      });
    }
  }
}

module.exports = AdminController;
