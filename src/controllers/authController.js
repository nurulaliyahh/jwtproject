const AuthService = require('../services/authService');
const { 
  loginSchema, 
  registerSchema, 
  refreshTokenSchema 
} = require('../utils/schemas');
const logger = require('../utils/logger');

class AuthController {
  constructor() {
    this.authService = new AuthService();
  }

  /**
   * User login endpoint
   */
  async login(req, res) {
    try {
      // Validate input
      const validatedData = loginSchema.parse(req.body);
      const { email, password } = validatedData;

      // Get client info
      const ipAddress = req.ip || req.connection.remoteAddress;
      const userAgent = req.get('User-Agent') || '';

      // Authenticate user
      const authResult = await this.authService.login(
        email,
        password,
        ipAddress,
        userAgent
      );

      res.json(authResult);
    } catch (error) {
      logger.error({
        error: error.message,
        email: req.body.email,
        ip: req.ip,
      }, 'Login failed');

      if (error.message === 'Invalid credentials' || 
          error.message === 'Account is not active') {
        return res.status(401).json({
          error: 'Authentication failed',
          message: error.message,
        });
      }

      res.status(400).json({
        error: 'Login failed',
        message: error.message,
      });
    }
  }

  /**
   * Refresh access token endpoint
   */
  async refresh(req, res) {
    try {
      // Validate input
      const validatedData = refreshTokenSchema.parse(req.body);
      const { refreshToken } = validatedData;

      // Refresh token
      const authResult = await this.authService.refreshToken(refreshToken);

      res.json(authResult);
    } catch (error) {
      logger.error({
        error: error.message,
        ip: req.ip,
      }, 'Token refresh failed');

      res.status(401).json({
        error: 'Token refresh failed',
        message: 'Invalid or expired refresh token',
      });
    }
  }

  /**
   * User registration endpoint
   */
  async register(req, res) {
    try {
      // Validate input
      const validatedData = registerSchema.parse(req.body);
      const { email, password } = validatedData;

      // Register user
      const user = await this.authService.register(email, password);

      res.status(201).json({
        message: 'User registered successfully',
        user,
      });
    } catch (error) {
      logger.error({
        error: error.message,
        email: req.body.email,
        ip: req.ip,
      }, 'Registration failed');

      if (error.message === 'User already exists') {
        return res.status(409).json({
          error: 'Registration failed',
          message: error.message,
        });
      }

      res.status(400).json({
        error: 'Registration failed',
        message: error.message,
      });
    }
  }

  /**
   * Logout endpoint (stateless)
   */
  async logout(req, res) {
    try {
      // In a stateless JWT system, logout is handled on the client side
      // by removing the tokens from storage
      
      logger.info({
        userId: req.auth?.userId,
        ip: req.ip,
      }, 'User logged out');

      res.json({
        message: 'Logged out successfully',
        instruction: 'Please remove tokens from client storage',
      });
    } catch (error) {
      logger.error({
        error: error.message,
        userId: req.auth?.userId,
        ip: req.ip,
      }, 'Logout error');

      res.status(500).json({
        error: 'Logout failed',
        message: 'Internal server error',
      });
    }
  }

  /**
   * Get authentication status
   */
  async status(req, res) {
    try {
      if (!req.auth) {
        return res.status(401).json({
          authenticated: false,
          message: 'Not authenticated',
        });
      }

      res.json({
        authenticated: true,
        user: {
          id: req.auth.userId,
          email: req.auth.email,
        },
        token: {
          iat: req.auth.iat,
          exp: req.auth.exp,
          jti: req.auth.jti,
        },
      });
    } catch (error) {
      logger.error({
        error: error.message,
        userId: req.auth?.userId,
      }, 'Status check failed');

      res.status(500).json({
        error: 'Status check failed',
        message: 'Internal server error',
      });
    }
  }
}

module.exports = AuthController;
