const bcrypt = require('bcryptjs');
const CryptoUtils = require('../utils/crypto');
const UserRepository = require('../repositories/userRepository');
const KeyRepository = require('../repositories/keyRepository');
const ContextRepository = require('../repositories/contextRepository');
const logger = require('../utils/logger');

class AuthService {
  constructor() {
    this.userRepo = new UserRepository();
    this.keyRepo = new KeyRepository();
    this.contextRepo = new ContextRepository();
  }

  /**
   * Authenticate user and generate tokens
   */
  async login(email, password, ipAddress, userAgent) {
    try {
      // Find user by email
      const user = await this.userRepo.findByEmail(email);
      if (!user) {
        throw new Error('Invalid credentials');
      }

      // Check user status
      if (user.status !== 'ACTIVE') {
        throw new Error('Account is not active');
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.passwordHash);
      if (!isValidPassword) {
        throw new Error('Invalid credentials');
      }

      // Get or create user secret key
      let userKey = user.userKeys[0];
      if (!userKey) {
        userKey = await this.generateUserKey(user.id);
      }

      // Update login context
      await this.contextRepo.updateLoginContext(user.id, ipAddress, userAgent);

      // Generate tokens
      const accessToken = this.generateAccessToken(user, userKey.secretKey);
      const refreshToken = this.generateRefreshToken(user.id);

      logger.info({ userId: user.id, email: user.email }, 'User logged in successfully');

      return {
        access_token: accessToken,
        refresh_token: refreshToken,
        token_type: 'Bearer',
        expires_in: this.getTokenExpiration(),
        user: {
          id: user.id,
          email: user.email,
          status: user.status,
        },
      };
    } catch (error) {
      logger.error({ email, error: error.message }, 'Login failed');
      throw error;
    }
  }

  /**
   * Refresh access token
   */
  async refreshToken(refreshToken) {
    try {
      // Verify refresh token with server secret
      const payload = CryptoUtils.verify(refreshToken, process.env.JWT_SERVER_SECRET);
      
      // Find user and get active key
      const user = await this.userRepo.findById(payload.userId);
      if (!user || user.status !== 'ACTIVE') {
        throw new Error('Invalid refresh token');
      }

      const userKey = await this.keyRepo.getActiveKey(user.id);
      if (!userKey) {
        throw new Error('No active user key found');
      }

      // Generate new access token
      const accessToken = this.generateAccessToken(user, userKey.secretKey);

      logger.info({ userId: user.id }, 'Token refreshed successfully');

      return {
        access_token: accessToken,
        token_type: 'Bearer',
        expires_in: this.getTokenExpiration(),
      };
    } catch (error) {
      logger.error({ error: error.message }, 'Token refresh failed');
      throw new Error('Invalid refresh token');
    }
  }

  /**
   * Generate or rotate user-specific secret key
   */
  async generateUserKey(userId) {
    try {
      const secretKey = CryptoUtils.generateSecretKey();
      const userKey = await this.keyRepo.createKey(userId, secretKey);
      
      logger.info({ userId }, 'User key generated');
      return userKey;
    } catch (error) {
      logger.error({ userId, error: error.message }, 'Failed to generate user key');
      throw error;
    }
  }

  /**
   * Rotate user secret key (for security)
   */
  async rotateUserKey(userId) {
    try {
      const newSecretKey = CryptoUtils.generateSecretKey();
      const userKey = await this.keyRepo.rotateKey(userId, newSecretKey);
      
      logger.info({ userId }, 'User key rotated');
      return userKey;
    } catch (error) {
      logger.error({ userId, error: error.message }, 'Failed to rotate user key');
      throw error;
    }
  }

  /**
   * Verify access token with user-specific key
   */
  async verifyAccessToken(token, userId) {
    try {
      // Get user's active secret key
      const userKey = await this.keyRepo.getActiveKey(userId);
      if (!userKey) {
        throw new Error('No active user key found');
      }

      // Verify token with user's secret key
      const payload = CryptoUtils.verify(token, userKey.secretKey);
      
      // Verify token belongs to the user
      if (payload.userId !== userId) {
        throw new Error('Token user mismatch');
      }

      return payload;
    } catch (error) {
      logger.error({ userId, error: error.message }, 'Token verification failed');
      throw error;
    }
  }

  /**
   * Register new user
   */
  async register(email, password) {
    try {
      // Check if user already exists
      const existingUser = await this.userRepo.findByEmail(email);
      if (existingUser) {
        throw new Error('User already exists');
      }

      // Hash password
      const passwordHash = await bcrypt.hash(password, parseInt(process.env.BCRYPT_ROUNDS) || 12);

      // Create user
      const user = await this.userRepo.createUser({
        email,
        passwordHash,
        status: 'ACTIVE',
      });

      // Generate initial user key
      await this.generateUserKey(user.id);

      logger.info({ userId: user.id, email }, 'User registered successfully');

      return {
        id: user.id,
        email: user.email,
        status: user.status,
      };
    } catch (error) {
      logger.error({ email, error: error.message }, 'Registration failed');
      throw error;
    }
  }

  /**
   * Change user password
   */
  async changePassword(userId, currentPassword, newPassword) {
    try {
      const user = await this.userRepo.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      // Verify current password
      const isValidPassword = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!isValidPassword) {
        throw new Error('Current password is incorrect');
      }

      // Hash new password
      const newPasswordHash = await bcrypt.hash(newPassword, parseInt(process.env.BCRYPT_ROUNDS) || 12);

      // Update password
      await this.userRepo.updatePassword(userId, newPasswordHash);

      // Rotate user key for security
      await this.rotateUserKey(userId);

      logger.info({ userId }, 'Password changed successfully');
    } catch (error) {
      logger.error({ userId, error: error.message }, 'Password change failed');
      throw error;
    }
  }

  /**
   * Generate access token with user-specific secret
   */
  generateAccessToken(user, secretKey) {
    const now = Math.floor(Date.now() / 1000);
    const exp = now + this.getTokenExpiration();

    const payload = {
      userId: user.id,
      email: user.email,
      iat: now,
      exp: exp,
      jti: CryptoUtils.generateTokenId(),
    };

    return CryptoUtils.sign(payload, secretKey);
  }

  /**
   * Generate refresh token with server secret
   */
  generateRefreshToken(userId) {
    const now = Math.floor(Date.now() / 1000);
    const exp = now + this.getRefreshTokenExpiration();

    const payload = {
      userId,
      tokenId: CryptoUtils.generateTokenId(),
      iat: now,
      exp: exp,
    };

    return CryptoUtils.sign(payload, process.env.JWT_SERVER_SECRET);
  }

  /**
   * Get access token expiration in seconds
   */
  getTokenExpiration() {
    const defaultExp = process.env.JWT_DEFAULT_EXP || '15m';
    return this.parseTimeString(defaultExp);
  }

  /**
   * Get refresh token expiration in seconds
   */
  getRefreshTokenExpiration() {
    const refreshExp = process.env.REFRESH_TOKEN_EXP || '7d';
    return this.parseTimeString(refreshExp);
  }

  /**
   * Parse time string (e.g., '15m', '7d') to seconds
   */
  parseTimeString(timeStr) {
    const unit = timeStr.slice(-1);
    const value = parseInt(timeStr.slice(0, -1));

    switch (unit) {
      case 's': return value;
      case 'm': return value * 60;
      case 'h': return value * 60 * 60;
      case 'd': return value * 60 * 60 * 24;
      default: return 900; // 15 minutes default
    }
  }
}

module.exports = AuthService;
