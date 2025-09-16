const rateLimit = require('express-rate-limit');
const logger = require('../utils/logger');

// General rate limiter (already applied in app.js)
const generalLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW) * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX),
  message: {
    error: 'Too many requests',
    message: 'Please try again later',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Strict rate limiter for authentication endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // limit each IP to 10 requests per windowMs for auth endpoints
  message: {
    error: 'Too many authentication attempts',
    message: 'Please wait 15 minutes before trying again',
  },
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    // Skip rate limiting for successful authentications (status 200)
    return false;
  },
  onLimitReached: (req, res, options) => {
    logger.warn({
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      url: req.url,
    }, 'Auth rate limit exceeded');
  },
});

// Very strict rate limiter for password change
const passwordLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // limit each IP to 3 password change attempts per hour
  message: {
    error: 'Too many password change attempts',
    message: 'Please wait 1 hour before trying again',
  },
  standardHeaders: true,
  legacyHeaders: false,
  onLimitReached: (req, res, options) => {
    logger.warn({
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      userId: req.auth?.userId,
    }, 'Password change rate limit exceeded');
  },
});

// Admin endpoint rate limiter
const adminLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 20, // limit each IP to 20 requests per 5 minutes for admin endpoints
  message: {
    error: 'Too many admin requests',
    message: 'Please slow down your requests',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Input sanitization middleware
const sanitizeInput = (req, res, next) => {
  // Basic XSS prevention - escape HTML characters
  const escapeHtml = (unsafe) => {
    if (typeof unsafe !== 'string') return unsafe;
    return unsafe
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  };

  // Recursively sanitize object
  const sanitizeObject = (obj) => {
    if (obj === null || typeof obj !== 'object') {
      return escapeHtml(obj);
    }

    if (Array.isArray(obj)) {
      return obj.map(sanitizeObject);
    }

    const sanitized = {};
    for (const [key, value] of Object.entries(obj)) {
      sanitized[key] = sanitizeObject(value);
    }
    return sanitized;
  };

  // Sanitize request body
  if (req.body) {
    req.body = sanitizeObject(req.body);
  }

  // Sanitize query parameters
  if (req.query) {
    req.query = sanitizeObject(req.query);
  }

  next();
};

// Request size limiter
const requestSizeLimiter = (maxSize = '10mb') => {
  return (req, res, next) => {
    const contentLength = parseInt(req.get('Content-Length')) || 0;
    const maxBytes = typeof maxSize === 'string' ? 
      parseInt(maxSize) * 1024 * 1024 : maxSize;

    if (contentLength > maxBytes) {
      logger.warn({
        ip: req.ip,
        contentLength,
        maxBytes,
      }, 'Request size limit exceeded');

      return res.status(413).json({
        error: 'Request too large',
        message: `Request size exceeds ${maxSize} limit`,
      });
    }

    next();
  };
};

// Security headers middleware (additional to helmet)
const securityHeaders = (req, res, next) => {
  // Prevent clickjacking
  res.setHeader('X-Frame-Options', 'DENY');
  
  // Prevent MIME type sniffing
  res.setHeader('X-Content-Type-Options', 'nosniff');
  
  // Enable XSS protection
  res.setHeader('X-XSS-Protection', '1; mode=block');
  
  // Referrer policy
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  
  // Feature policy
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

  next();
};

module.exports = {
  generalLimiter,
  authLimiter,
  passwordLimiter,
  adminLimiter,
  sanitizeInput,
  requestSizeLimiter,
  securityHeaders,
};
