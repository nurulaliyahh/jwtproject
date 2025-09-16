const CryptoUtils = require('../utils/crypto');
const KeyRepository = require('../repositories/keyRepository');
const logger = require('../utils/logger');

class VerifyAccessToken {
  constructor() {
    this.keyRepo = new KeyRepository();
  }

  async middleware(req, res, next) {
    try {
      // Extract token from Authorization header
      const authHeader = req.headers.authorization;
      if (!authHeader) {
        return res.status(401).json({
          error: 'Authorization header missing',
          message: 'Please provide a valid access token',
        });
      }

      const parts = authHeader.split(' ');
      if (parts.length !== 2 || parts[0] !== 'Bearer') {
        return res.status(401).json({
          error: 'Invalid authorization format',
          message: 'Use Bearer token format',
        });
      }

      const token = parts[1];

      // Decode token to extract userId (without verification)
      let tokenPayload;
      try {
        const parts = token.split('.');
        if (parts.length !== 3) {
          throw new Error('Invalid token format');
        }
        
        const payload = JSON.parse(CryptoUtils.base64UrlDecode(parts[1]));
        tokenPayload = payload;
      } catch (error) {
        return res.status(401).json({
          error: 'Invalid token format',
          message: 'Token could not be decoded',
        });
      }

      if (!tokenPayload.userId) {
        return res.status(401).json({
          error: 'Invalid token payload',
          message: 'Token missing user information',
        });
      }

      // Get user's secret key
      const userKey = await this.keyRepo.getActiveKey(tokenPayload.userId);
      if (!userKey) {
        return res.status(401).json({
          error: 'No active user key',
          message: 'User authentication key not found',
        });
      }

      // Verify token with user's secret key
      let verifiedPayload;
      try {
        verifiedPayload = CryptoUtils.verify(token, userKey.secretKey);
      } catch (error) {
        logger.warn({
          userId: tokenPayload.userId,
          error: error.message,
          ip: req.ip,
        }, 'Token verification failed');

        return res.status(401).json({
          error: 'Invalid token',
          message: error.message,
        });
      }

      // Attach auth info to request
      req.auth = {
        userId: verifiedPayload.userId,
        email: verifiedPayload.email,
        iat: verifiedPayload.iat,
        exp: verifiedPayload.exp,
        jti: verifiedPayload.jti,
      };

      // Log successful authentication
      logger.debug({
        userId: req.auth.userId,
        email: req.auth.email,
        ip: req.ip,
      }, 'Token verified successfully');

      next();
    } catch (error) {
      logger.error({
        error: error.message,
        ip: req.ip,
        userAgent: req.get('User-Agent'),
      }, 'Authentication middleware error');

      res.status(500).json({
        error: 'Authentication error',
        message: 'Internal server error during authentication',
      });
    }
  }
}

// Create singleton instance
const verifyAccessToken = new VerifyAccessToken();

module.exports = (req, res, next) => {
  return verifyAccessToken.middleware(req, res, next);
};
