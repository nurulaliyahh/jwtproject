const AuthService = require('../services/authService');
const UserRepository = require('../repositories/userRepository');
const ContextRepository = require('../repositories/contextRepository');
const { 
  updateProfileSchema, 
  changePasswordSchema 
} = require('../utils/schemas');
const logger = require('../utils/logger');

class UserController {
  constructor() {
    this.authService = new AuthService();
    this.userRepo = new UserRepository();
    this.contextRepo = new ContextRepository();
  }

  /**
   * Get current user profile
   */
  async getProfile(req, res) {
    try {
      const user = await this.userRepo.findById(req.auth.userId);
      if (!user) {
        return res.status(404).json({
          error: 'User not found',
          message: 'User profile could not be retrieved',
        });
      }

      // Return user profile without sensitive data
      res.json({
        id: user.id,
        email: user.email,
        status: user.status,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      });
    } catch (error) {
      logger.error({
        error: error.message,
        userId: req.auth.userId,
      }, 'Failed to get user profile');

      res.status(500).json({
        error: 'Profile retrieval failed',
        message: 'Internal server error',
      });
    }
  }

  /**
   * Update user profile
   */
  async updateProfile(req, res) {
    try {
      // Validate input
      const validatedData = updateProfileSchema.parse(req.body);

      // Check if email is being changed and if it's already taken
      if (validatedData.email) {
        const existingUser = await this.userRepo.findByEmail(validatedData.email);
        if (existingUser && existingUser.id !== req.auth.userId) {
          return res.status(409).json({
            error: 'Email already in use',
            message: 'This email is already associated with another account',
          });
        }
      }

      // Update user
      const updatedUser = await this.userRepo.updateUser(req.auth.userId, validatedData);

      logger.info({
        userId: req.auth.userId,
        changes: Object.keys(validatedData),
      }, 'User profile updated');

      res.json({
        message: 'Profile updated successfully',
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
        userId: req.auth.userId,
      }, 'Failed to update user profile');

      res.status(400).json({
        error: 'Profile update failed',
        message: error.message,
      });
    }
  }

  /**
   * Change user password
   */
  async changePassword(req, res) {
    try {
      // Validate input
      const validatedData = changePasswordSchema.parse(req.body);
      const { currentPassword, newPassword } = validatedData;

      // Change password (this will also rotate the user's key)
      await this.authService.changePassword(
        req.auth.userId,
        currentPassword,
        newPassword
      );

      logger.info({
        userId: req.auth.userId,
      }, 'Password changed successfully');

      res.json({
        message: 'Password changed successfully',
        info: 'Your authentication key has been rotated for security',
      });
    } catch (error) {
      logger.error({
        error: error.message,
        userId: req.auth.userId,
      }, 'Password change failed');

      if (error.message === 'Current password is incorrect') {
        return res.status(400).json({
          error: 'Password change failed',
          message: error.message,
        });
      }

      res.status(500).json({
        error: 'Password change failed',
        message: 'Internal server error',
      });
    }
  }

  /**
   * Get user's login history
   */
  async getLoginHistory(req, res) {
    try {
      const limit = parseInt(req.query.limit) || 10;
      const contexts = await this.contextRepo.getUserContexts(req.auth.userId, limit);

      const history = contexts.map(context => ({
        id: context.id,
        ipAddress: context.ipAddress,
        userAgent: context.userAgent,
        lastLogin: context.lastLogin,
        createdAt: context.createdAt,
      }));

      res.json({
        history,
        total: history.length,
      });
    } catch (error) {
      logger.error({
        error: error.message,
        userId: req.auth.userId,
      }, 'Failed to get login history');

      res.status(500).json({
        error: 'Login history retrieval failed',
        message: 'Internal server error',
      });
    }
  }

  /**
   * Get current session info
   */
  async getSessionInfo(req, res) {
    try {
      const currentIp = req.ip || req.connection.remoteAddress;
      const currentUserAgent = req.get('User-Agent') || '';

      // Get latest context
      const latestContext = await this.contextRepo.getLatestContext(req.auth.userId);

      res.json({
        current: {
          ipAddress: currentIp,
          userAgent: currentUserAgent,
          tokenIssued: new Date(req.auth.iat * 1000),
          tokenExpires: new Date(req.auth.exp * 1000),
        },
        latest: latestContext ? {
          ipAddress: latestContext.ipAddress,
          userAgent: latestContext.userAgent,
          lastLogin: latestContext.lastLogin,
        } : null,
      });
    } catch (error) {
      logger.error({
        error: error.message,
        userId: req.auth.userId,
      }, 'Failed to get session info');

      res.status(500).json({
        error: 'Session info retrieval failed',
        message: 'Internal server error',
      });
    }
  }

  /**
   * Delete user account
   */
  async deleteAccount(req, res) {
    try {
      const { password } = req.body;

      if (!password) {
        return res.status(400).json({
          error: 'Password required',
          message: 'Please provide your password to delete the account',
        });
      }

      // Verify password before deletion
      const user = await this.userRepo.findById(req.auth.userId);
      if (!user) {
        return res.status(404).json({
          error: 'User not found',
        });
      }

      const bcrypt = require('bcryptjs');
      const isValidPassword = await bcrypt.compare(password, user.passwordHash);
      if (!isValidPassword) {
        return res.status(400).json({
          error: 'Invalid password',
          message: 'Password is incorrect',
        });
      }

      // Delete user (cascade will handle related records)
      await this.userRepo.deleteUser(req.auth.userId);

      logger.info({
        userId: req.auth.userId,
        email: user.email,
      }, 'User account deleted');

      res.json({
        message: 'Account deleted successfully',
      });
    } catch (error) {
      logger.error({
        error: error.message,
        userId: req.auth.userId,
      }, 'Account deletion failed');

      res.status(500).json({
        error: 'Account deletion failed',
        message: 'Internal server error',
      });
    }
  }
}

module.exports = UserController;
