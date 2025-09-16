const logger = require('../utils/logger');

class SecureController {
  /**
   * Demo secure endpoint for testing authentication and adaptive security
   */
  async secureDemo(req, res) {
    try {
      const currentIp = req.ip || req.connection.remoteAddress;
      const currentUserAgent = req.get('User-Agent') || '';

      logger.info({
        userId: req.auth.userId,
        ip: currentIp,
        userAgent: currentUserAgent,
      }, 'Secure endpoint accessed');

      res.json({
        message: 'Welcome to the secure area!',
        user: {
          id: req.auth.userId,
          email: req.auth.email,
        },
        session: {
          tokenIssuedAt: new Date(req.auth.iat * 1000),
          tokenExpiresAt: new Date(req.auth.exp * 1000),
          tokenId: req.auth.jti,
        },
        request: {
          ip: currentIp,
          userAgent: currentUserAgent,
          timestamp: new Date(),
        },
        security: {
          adaptiveSecurityEnabled: true,
          message: 'This request passed adaptive security checks',
        },
      });
    } catch (error) {
      logger.error({
        error: error.message,
        userId: req.auth?.userId,
      }, 'Secure demo endpoint error');

      res.status(500).json({
        error: 'Secure endpoint error',
        message: 'Internal server error',
      });
    }
  }

  /**
   * High security demo endpoint (could require additional verification)
   */
  async highSecurityDemo(req, res) {
    try {
      // This endpoint could implement additional security measures
      // like requiring recent authentication, TOTP, etc.

      logger.info({
        userId: req.auth.userId,
        endpoint: 'high-security-demo',
      }, 'High security endpoint accessed');

      res.json({
        message: 'Access granted to high security area',
        user: {
          id: req.auth.userId,
          email: req.auth.email,
        },
        warning: 'This is a high security endpoint - all access is monitored',
        accessTime: new Date(),
        requirements: {
          validToken: true,
          adaptiveSecurityPassed: true,
          ipWhitelisting: false, // Could be enabled for production
          multiFactorAuth: false, // Could be enabled for production
        },
      });
    } catch (error) {
      logger.error({
        error: error.message,
        userId: req.auth?.userId,
      }, 'High security demo endpoint error');

      res.status(500).json({
        error: 'High security endpoint error',
        message: 'Internal server error',
      });
    }
  }

  /**
   * Security test endpoint - returns detailed security information
   */
  async securityTest(req, res) {
    try {
      const currentIp = req.ip || req.connection.remoteAddress;
      const currentUserAgent = req.get('User-Agent') || '';

      res.json({
        message: 'Security test endpoint',
        authentication: {
          userId: req.auth.userId,
          email: req.auth.email,
          tokenIssued: new Date(req.auth.iat * 1000),
          tokenExpires: new Date(req.auth.exp * 1000),
          tokenId: req.auth.jti,
          timeUntilExpiry: Math.max(0, req.auth.exp - Math.floor(Date.now() / 1000)),
        },
        context: {
          ip: currentIp,
          userAgent: currentUserAgent,
          headers: {
            authorization: req.get('Authorization') ? 'Bearer ***' : null,
            contentType: req.get('Content-Type'),
            acceptLanguage: req.get('Accept-Language'),
          },
        },
        security: {
          adaptiveSecurityEnabled: true,
          httpsOnly: req.secure || req.get('X-Forwarded-Proto') === 'https',
          corsEnabled: true,
          rateLimitingEnabled: true,
          helmetEnabled: true,
        },
        server: {
          timestamp: new Date(),
          environment: process.env.NODE_ENV,
          nodeVersion: process.version,
        },
      });
    } catch (error) {
      logger.error({
        error: error.message,
        userId: req.auth?.userId,
      }, 'Security test endpoint error');

      res.status(500).json({
        error: 'Security test error',
        message: 'Internal server error',
      });
    }
  }
}

module.exports = SecureController;
