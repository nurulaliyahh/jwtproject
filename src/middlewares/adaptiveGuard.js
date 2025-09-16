const ContextRepository = require('../repositories/contextRepository');
const CryptoUtils = require('../utils/crypto');
const logger = require('../utils/logger');

class AdaptiveGuard {
  constructor() {
    this.contextRepo = new ContextRepository();
    this.threshold = parseFloat(process.env.ADAPTIVE_THRESHOLD) || 0.7;
    this.trustedRoutes = [
      '/health',
      '/auth/refresh',
    ];
  }

  async middleware(req, res, next) {
    try {
      // Skip adaptive checking for trusted routes
      if (this.isTrustedRoute(req.path)) {
        return next();
      }

      // Only check for authenticated requests
      if (!req.auth || !req.auth.userId) {
        return next();
      }

      const userId = req.auth.userId;
      const currentIp = req.ip || req.connection.remoteAddress;
      const currentUserAgent = req.get('User-Agent') || '';

      // Get user's login history
      const loginHistory = await this.contextRepo.getAllContextsForAnalysis(userId);
      
      // If no history, allow and create first context
      if (loginHistory.length === 0) {
        await this.contextRepo.updateLoginContext(userId, currentIp, currentUserAgent);
        logger.info({
          userId,
          ip: currentIp,
          userAgent: currentUserAgent,
        }, 'First login context created');
        return next();
      }

      // Calculate anomaly score
      const anomalyScore = this.calculateAnomalyScore(
        currentIp,
        currentUserAgent,
        loginHistory
      );

      // Log the analysis
      logger.debug({
        userId,
        currentIp,
        anomalyScore,
        threshold: this.threshold,
      }, 'Adaptive security analysis');

      // Check if request is anomalous
      if (anomalyScore < this.threshold) {
        logger.warn({
          userId,
          ip: currentIp,
          userAgent: currentUserAgent,
          anomalyScore,
          threshold: this.threshold,
        }, 'Anomalous login attempt detected');

        return res.status(403).json({
          error: 'Anomalous request detected',
          message: 'This request appears to be from an unusual location or device. Please try again or contact support.',
          anomalyScore,
          recommendation: 'Consider using a known device or network',
        });
      }

      // Update context on successful verification
      await this.contextRepo.updateLoginContext(userId, currentIp, currentUserAgent);

      next();
    } catch (error) {
      logger.error({
        error: error.message,
        userId: req.auth?.userId,
        ip: req.ip,
      }, 'Adaptive guard error');

      // On error, allow request to proceed but log the incident
      next();
    }
  }

  /**
   * Calculate anomaly score based on IP and User Agent similarity
   */
  calculateAnomalyScore(currentIp, currentUserAgent, loginHistory) {
    if (loginHistory.length === 0) {
      return 1.0; // No history, assume legitimate
    }

    let maxIpScore = 0;
    let maxUaScore = 0;

    // Find best matches in history
    for (const context of loginHistory) {
      // IP similarity (exact match or subnet match)
      const ipScore = this.calculateIpSimilarity(currentIp, context.ipAddress);
      maxIpScore = Math.max(maxIpScore, ipScore);

      // User Agent similarity
      const uaScore = CryptoUtils.calculateSimilarity(currentUserAgent, context.userAgent);
      maxUaScore = Math.max(maxUaScore, uaScore);
    }

    // Weighted average (IP has higher weight for security)
    const ipWeight = 0.6;
    const uaWeight = 0.4;
    
    return (maxIpScore * ipWeight) + (maxUaScore * uaWeight);
  }

  /**
   * Calculate IP address similarity
   */
  calculateIpSimilarity(ip1, ip2) {
    if (ip1 === ip2) {
      return 1.0;
    }

    // Check if both are IPv4
    if (this.isIPv4(ip1) && this.isIPv4(ip2)) {
      return this.calculateIPv4Similarity(ip1, ip2);
    }

    // For IPv6 or mixed, use string similarity
    return CryptoUtils.calculateSimilarity(ip1, ip2);
  }

  /**
   * Calculate IPv4 subnet similarity
   */
  calculateIPv4Similarity(ip1, ip2) {
    const octets1 = ip1.split('.').map(Number);
    const octets2 = ip2.split('.').map(Number);

    let matchingOctets = 0;
    for (let i = 0; i < 4; i++) {
      if (octets1[i] === octets2[i]) {
        matchingOctets++;
      } else {
        break; // Stop at first non-matching octet
      }
    }

    // Score based on matching octets (subnet similarity)
    switch (matchingOctets) {
      case 4: return 1.0;   // Exact match
      case 3: return 0.8;   // Same /24 subnet
      case 2: return 0.6;   // Same /16 subnet
      case 1: return 0.4;   // Same /8 subnet
      default: return 0.0;  // Different networks
    }
  }

  /**
   * Check if string is IPv4 address
   */
  isIPv4(ip) {
    const ipv4Regex = /^(\d{1,3}\.){3}\d{1,3}$/;
    return ipv4Regex.test(ip);
  }

  /**
   * Check if route is trusted (bypasses adaptive checking)
   */
  isTrustedRoute(path) {
    return this.trustedRoutes.some(route => path.startsWith(route));
  }

  /**
   * Update adaptive threshold (for admin control)
   */
  updateThreshold(newThreshold) {
    if (newThreshold >= 0 && newThreshold <= 1) {
      this.threshold = newThreshold;
      logger.info({ newThreshold }, 'Adaptive threshold updated');
    }
  }

  /**
   * Get current configuration
   */
  getConfig() {
    return {
      threshold: this.threshold,
      trustedRoutes: this.trustedRoutes,
    };
  }
}

// Create singleton instance
const adaptiveGuard = new AdaptiveGuard();

module.exports = (req, res, next) => {
  return adaptiveGuard.middleware(req, res, next);
};
