# 🔐 Security Features Documentation

## 📋 Daftar Fitur Keamanan

1. [Per-User JWT Secrets](#per-user-jwt-secrets)
2. [Adaptive Security System](#adaptive-security-system)
3. [Multi-Tier Rate Limiting](#multi-tier-rate-limiting)
4. [Password Security](#password-security)
5. [Input Validation & Sanitization](#input-validation--sanitization)
6. [Security Headers](#security-headers)
7. [Anomaly Detection](#anomaly-detection)
8. [Session Management](#session-management)

---

## 🔑 Per-User JWT Secrets

### Konsep
Setiap user memiliki secret key unik untuk signing JWT token, bukan menggunakan satu global secret.

### Implementasi
```javascript
// File: src/services/authService.js
class AuthService {
  async generateUserKey(userId) {
    // Generate 256-bit random key untuk setiap user
    const secretKey = crypto.randomBytes(32).toString('hex');
    
    await UserKeyRepository.createOrUpdate(userId, {
      secretKey,
      algorithm: 'HS256',
      createdAt: new Date()
    });
    
    return secretKey;
  }
  
  async signToken(userId, payload) {
    const userKey = await UserKeyRepository.findByUserId(userId);
    return crypto.jwtSign(payload, userKey.secretKey);
  }
}
```

### Keunggulan
- **🛡️ Isolasi Keamanan**: Jika satu token bocor, tidak mempengaruhi user lain
- **🔄 Key Rotation**: Mudah untuk rotate key per user
- **📊 Granular Control**: Control keamanan per user level
- **🚫 Blast Radius Minimal**: Dampak security breach terbatas

### Use Case
```javascript
// User A login dengan secret key A
const tokenA = jwt.sign(payload, secretKeyA);

// User B login dengan secret key B  
const tokenB = jwt.sign(payload, secretKeyB);

// Jika secret key A bocor, token B tetap aman
```

---

## 🧠 Adaptive Security System

### Konsep
Sistem pembelajaran yang menganalisis pola behavior user dan menyesuaikan tingkat keamanan secara otomatis.

### Komponen Analisis

#### 1. **Login Context Tracking**
```javascript
// File: src/services/authService.js
async analyzeLoginContext(userId, request) {
  const context = {
    ipAddress: request.ip,
    userAgent: request.get('User-Agent'),
    timestamp: new Date(),
    geolocation: await this.getGeolocation(request.ip),
    deviceFingerprint: this.generateDeviceFingerprint(request)
  };
  
  await LoginContextRepository.create(userId, context);
  return context;
}
```

#### 2. **Pattern Recognition**
```javascript
async detectAnomalies(userId, currentContext) {
  const recentLogins = await LoginContextRepository.getRecentLogins(userId, 30);
  
  const patterns = {
    commonIPs: this.analyzeIPPatterns(recentLogins),
    timePatterns: this.analyzeTimePatterns(recentLogins),
    locationPatterns: this.analyzeLocationPatterns(recentLogins),
    devicePatterns: this.analyzeDevicePatterns(recentLogins)
  };
  
  return this.calculateAnomalyScore(currentContext, patterns);
}
```

#### 3. **Risk Scoring**
```javascript
calculateRiskScore(anomalies) {
  let riskScore = 0;
  
  // IP Address Analysis
  if (!anomalies.knownIP) riskScore += 30;
  if (anomalies.suspiciousIP) riskScore += 50;
  
  // Time Pattern Analysis  
  if (anomalies.unusualTime) riskScore += 20;
  
  // Location Analysis
  if (anomalies.newLocation) riskScore += 25;
  if (anomalies.distantLocation) riskScore += 40;
  
  // Device Analysis
  if (anomalies.newDevice) riskScore += 15;
  if (anomalies.suspiciousUserAgent) riskScore += 35;
  
  return Math.min(riskScore, 100);
}
```

### Response Actions
```javascript
async applyAdaptiveSecurity(riskScore, userId) {
  if (riskScore >= 70) {
    // High Risk - Require additional verification
    await this.requireMFA(userId);
    await this.shortenTokenExpiry(userId, '5m');
    await this.notifySecurityTeam(userId, riskScore);
  } else if (riskScore >= 40) {
    // Medium Risk - Enhanced monitoring
    await this.shortenTokenExpiry(userId, '10m');
    await this.increaseLogging(userId);
  } else {
    // Low Risk - Normal operation
    await this.normalTokenExpiry(userId, '15m');
  }
}
```

---

## 🚦 Multi-Tier Rate Limiting

### Tier 1: Global Rate Limiting
```javascript
// File: app.js
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP',
  standardHeaders: true,
  legacyHeaders: false,
});
```

### Tier 2: Endpoint-Specific Limiting
```javascript
// File: src/middleware/rateLimiter.js
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5, // limit login attempts
  skipSuccessfulRequests: true,
  keyGenerator: (req) => {
    return req.body.email || req.ip;
  }
});

const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // max 3 registrations per hour per IP
  message: 'Too many registration attempts'
});
```

### Tier 3: User-Specific Limiting
```javascript
class UserRateLimiter {
  constructor() {
    this.userAttempts = new Map();
  }
  
  async checkUserLimit(userId, action) {
    const key = `${userId}:${action}`;
    const attempts = this.userAttempts.get(key) || { count: 0, resetTime: Date.now() + 900000 };
    
    if (Date.now() > attempts.resetTime) {
      attempts.count = 0;
      attempts.resetTime = Date.now() + 900000; // 15 minutes
    }
    
    if (attempts.count >= this.getLimitForAction(action)) {
      throw new Error(`Rate limit exceeded for ${action}`);
    }
    
    attempts.count++;
    this.userAttempts.set(key, attempts);
  }
  
  getLimitForAction(action) {
    const limits = {
      login: 5,
      passwordChange: 3,
      tokenRefresh: 10
    };
    return limits[action] || 10;
  }
}
```

### Adaptive Rate Limiting
```javascript
async applyAdaptiveRateLimit(req, res, next) {
  const riskScore = await this.calculateRiskScore(req);
  
  let maxRequests;
  if (riskScore >= 70) {
    maxRequests = 2; // Very restrictive
  } else if (riskScore >= 40) {
    maxRequests = 5; // Moderate
  } else {
    maxRequests = 10; // Normal
  }
  
  return rateLimit({ max: maxRequests })(req, res, next);
}
```

---

## 🔐 Password Security

### Hashing Strategy
```javascript
// File: src/utils/password.js
class PasswordUtils {
  static async hashPassword(password) {
    const saltRounds = parseInt(process.env.BCRYPT_ROUNDS) || 12;
    
    // Generate unique salt for each password
    const salt = await bcrypt.genSalt(saltRounds);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    return {
      hash: hashedPassword,
      salt,
      algorithm: 'bcrypt',
      rounds: saltRounds
    };
  }
  
  static async verifyPassword(password, hashedPassword) {
    return await bcrypt.compare(password, hashedPassword);
  }
}
```

### Password Strength Validation
```javascript
// File: src/validators/passwordValidator.js
const passwordSchema = z.string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password must not exceed 128 characters')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number')
  .regex(/[^a-zA-Z0-9]/, 'Password must contain at least one special character')
  .refine((password) => {
    // Check against common passwords
    const commonPasswords = ['password', '123456', 'qwerty'];
    return !commonPasswords.includes(password.toLowerCase());
  }, 'Password is too common');
```

### Password History
```javascript
class PasswordHistoryService {
  async addToHistory(userId, hashedPassword) {
    await PasswordHistory.create({
      userId,
      hashedPassword,
      createdAt: new Date()
    });
    
    // Keep only last 5 passwords
    const oldPasswords = await PasswordHistory.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      skip: 5
    });
    
    if (oldPasswords.length > 0) {
      await PasswordHistory.deleteMany({
        where: { id: { in: oldPasswords.map(p => p.id) } }
      });
    }
  }
  
  async checkPasswordReuse(userId, newPassword) {
    const history = await PasswordHistory.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 5
    });
    
    for (const oldPassword of history) {
      if (await bcrypt.compare(newPassword, oldPassword.hashedPassword)) {
        throw new Error('Cannot reuse recent passwords');
      }
    }
  }
}
```

---

## 🛡️ Input Validation & Sanitization

### Schema Validation dengan Zod
```javascript
// File: src/validators/authValidator.js
const registerSchema = z.object({
  email: z.string()
    .email('Invalid email format')
    .max(255, 'Email too long')
    .transform(email => email.toLowerCase().trim()),
    
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password too long'),
    
  name: z.string()
    .min(1, 'Name is required')
    .max(100, 'Name too long')
    .regex(/^[a-zA-Z\s]+$/, 'Name can only contain letters and spaces')
    .transform(name => name.trim())
});

const loginSchema = z.object({
  email: z.string()
    .email('Invalid email format')
    .transform(email => email.toLowerCase().trim()),
    
  password: z.string()
    .min(1, 'Password is required')
});
```

### Sanitization Middleware
```javascript
// File: src/middleware/sanitizer.js
class InputSanitizer {
  static sanitizeString(input) {
    if (typeof input !== 'string') return input;
    
    return input
      .trim()
      .replace(/[<>]/g, '') // Remove potential HTML tags
      .replace(/javascript:/gi, '') // Remove javascript: protocol
      .replace(/on\w+=/gi, ''); // Remove event handlers
  }
  
  static sanitizeObject(obj) {
    if (typeof obj !== 'object' || obj === null) return obj;
    
    const sanitized = {};
    for (const [key, value] of Object.entries(obj)) {
      if (typeof value === 'string') {
        sanitized[key] = this.sanitizeString(value);
      } else if (typeof value === 'object') {
        sanitized[key] = this.sanitizeObject(value);
      } else {
        sanitized[key] = value;
      }
    }
    return sanitized;
  }
}

const sanitizeInput = (req, res, next) => {
  req.body = InputSanitizer.sanitizeObject(req.body);
  req.query = InputSanitizer.sanitizeObject(req.query);
  next();
};
```

---

## 🛡️ Security Headers

### Helmet.js Configuration
```javascript
// File: app.js
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://cdnjs.cloudflare.com"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'"],
      fontSrc: ["'self'", "https://cdnjs.cloudflare.com"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"],
    },
  },
  crossOriginEmbedderPolicy: false,
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
}));
```

### Custom Security Headers
```javascript
// File: src/middleware/securityHeaders.js
const securityHeaders = (req, res, next) => {
  // Prevent clickjacking
  res.setHeader('X-Frame-Options', 'DENY');
  
  // Prevent MIME type sniffing
  res.setHeader('X-Content-Type-Options', 'nosniff');
  
  // Enable XSS protection
  res.setHeader('X-XSS-Protection', '1; mode=block');
  
  // Referrer policy
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  
  // Permissions policy
  res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
  
  next();
};
```

---

## 🚨 Anomaly Detection

### Machine Learning Approach
```javascript
// File: src/services/anomalyDetection.js
class AnomalyDetectionService {
  constructor() {
    this.models = {
      ipModel: new IPPatternModel(),
      timeModel: new TimePatternModel(),
      deviceModel: new DevicePatternModel()
    };
  }
  
  async trainModels(userId) {
    const loginHistory = await LoginContextRepository.getUserHistory(userId, 90);
    
    // Train IP pattern model
    const ipPatterns = loginHistory.map(login => ({
      ip: login.ipAddress,
      success: login.success,
      timestamp: login.timestamp
    }));
    await this.models.ipModel.train(ipPatterns);
    
    // Train time pattern model
    const timePatterns = loginHistory.map(login => ({
      hour: new Date(login.timestamp).getHours(),
      dayOfWeek: new Date(login.timestamp).getDay(),
      success: login.success
    }));
    await this.models.timeModel.train(timePatterns);
  }
  
  async detectAnomalies(userId, currentLogin) {
    const scores = {
      ipAnomaly: await this.models.ipModel.predict(currentLogin.ipAddress),
      timeAnomaly: await this.models.timeModel.predict(currentLogin.timestamp),
      deviceAnomaly: await this.models.deviceModel.predict(currentLogin.userAgent)
    };
    
    return {
      overallScore: (scores.ipAnomaly + scores.timeAnomaly + scores.deviceAnomaly) / 3,
      details: scores
    };
  }
}
```

### Rule-Based Detection
```javascript
class RuleBasedDetection {
  static analyzeLoginRisk(currentLogin, userHistory) {
    const risks = [];
    
    // Geographic analysis
    if (this.isDistantLocation(currentLogin, userHistory)) {
      risks.push({ type: 'geographic', severity: 'high', score: 40 });
    }
    
    // Time analysis
    if (this.isUnusualTime(currentLogin, userHistory)) {
      risks.push({ type: 'temporal', severity: 'medium', score: 20 });
    }
    
    // Device analysis
    if (this.isNewDevice(currentLogin, userHistory)) {
      risks.push({ type: 'device', severity: 'medium', score: 25 });
    }
    
    // Velocity analysis
    if (this.isHighVelocity(currentLogin, userHistory)) {
      risks.push({ type: 'velocity', severity: 'high', score: 35 });
    }
    
    return {
      totalScore: risks.reduce((sum, risk) => sum + risk.score, 0),
      risks
    };
  }
  
  static isDistantLocation(currentLogin, history) {
    const recentLogins = history.slice(-5);
    const currentGeo = currentLogin.geolocation;
    
    return recentLogins.every(login => {
      const distance = this.calculateDistance(currentGeo, login.geolocation);
      return distance > 1000; // More than 1000km
    });
  }
  
  static isHighVelocity(currentLogin, history) {
    if (history.length === 0) return false;
    
    const lastLogin = history[history.length - 1];
    const timeDiff = currentLogin.timestamp - lastLogin.timestamp;
    const distance = this.calculateDistance(currentLogin.geolocation, lastLogin.geolocation);
    
    // Check if physically impossible travel speed
    const maxPossibleSpeed = 900; // km/h (commercial flight)
    const actualSpeed = distance / (timeDiff / 3600000); // km/h
    
    return actualSpeed > maxPossibleSpeed;
  }
}
```

---

## 🔄 Session Management

### Token Lifecycle Management
```javascript
// File: src/services/tokenService.js
class TokenService {
  async createTokenPair(userId) {
    const accessTokenPayload = {
      userId,
      type: 'access',
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + (15 * 60) // 15 minutes
    };
    
    const refreshTokenPayload = {
      userId,
      type: 'refresh',
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + (7 * 24 * 60 * 60) // 7 days
    };
    
    const userKey = await UserKeyRepository.findByUserId(userId);
    
    const accessToken = await this.signToken(accessTokenPayload, userKey.secretKey);
    const refreshToken = await this.signToken(refreshTokenPayload, userKey.secretKey);
    
    // Store refresh token hash
    await RefreshTokenRepository.create({
      userId,
      tokenHash: crypto.createHash('sha256').update(refreshToken).digest('hex'),
      expiresAt: new Date(refreshTokenPayload.exp * 1000)
    });
    
    return { accessToken, refreshToken };
  }
  
  async revokeAllTokens(userId) {
    // Generate new secret key (invalidates all existing tokens)
    await UserKeyRepository.rotateKey(userId);
    
    // Clean up refresh tokens
    await RefreshTokenRepository.deleteByUserId(userId);
  }
}
```

### Session Tracking
```javascript
class SessionTracker {
  async trackSession(userId, sessionData) {
    await ActiveSession.create({
      userId,
      sessionId: crypto.randomUUID(),
      ipAddress: sessionData.ip,
      userAgent: sessionData.userAgent,
      createdAt: new Date(),
      lastActivity: new Date()
    });
  }
  
  async updateLastActivity(sessionId) {
    await ActiveSession.update({
      where: { sessionId },
      data: { lastActivity: new Date() }
    });
  }
  
  async cleanupExpiredSessions() {
    const expiryTime = new Date(Date.now() - (24 * 60 * 60 * 1000)); // 24 hours
    
    await ActiveSession.deleteMany({
      where: {
        lastActivity: { lt: expiryTime }
      }
    });
  }
}
```

---

## 📊 Security Monitoring

### Real-time Alerts
```javascript
// File: src/services/securityMonitor.js
class SecurityMonitor {
  async checkSecurityEvents() {
    const alerts = [];
    
    // Check for brute force attempts
    const bruteForceAttempts = await this.detectBruteForce();
    if (bruteForceAttempts.length > 0) {
      alerts.push({
        type: 'brute_force',
        severity: 'high',
        details: bruteForceAttempts
      });
    }
    
    // Check for unusual login patterns
    const unusualLogins = await this.detectUnusualLogins();
    if (unusualLogins.length > 0) {
      alerts.push({
        type: 'unusual_login',
        severity: 'medium',
        details: unusualLogins
      });
    }
    
    // Check for token abuse
    const tokenAbuse = await this.detectTokenAbuse();
    if (tokenAbuse.length > 0) {
      alerts.push({
        type: 'token_abuse',
        severity: 'high',
        details: tokenAbuse
      });
    }
    
    if (alerts.length > 0) {
      await this.sendAlerts(alerts);
    }
  }
  
  async detectBruteForce() {
    const threshold = 10; // 10 failed attempts
    const timeWindow = 5 * 60 * 1000; // 5 minutes
    
    const failedAttempts = await LoginAttempt.findMany({
      where: {
        success: false,
        timestamp: {
          gte: new Date(Date.now() - timeWindow)
        }
      },
      groupBy: ['ipAddress'],
      having: {
        _count: { gte: threshold }
      }
    });
    
    return failedAttempts;
  }
}
```

### Audit Logging
```javascript
class AuditLogger {
  static async logSecurityEvent(event) {
    await SecurityAudit.create({
      eventType: event.type,
      userId: event.userId,
      ipAddress: event.ip,
      userAgent: event.userAgent,
      details: JSON.stringify(event.details),
      severity: event.severity,
      timestamp: new Date()
    });
    
    // Real-time notification for high severity events
    if (event.severity === 'high') {
      await this.sendImmediateAlert(event);
    }
  }
  
  static async generateSecurityReport(timeRange) {
    const events = await SecurityAudit.findMany({
      where: {
        timestamp: {
          gte: timeRange.start,
          lte: timeRange.end
        }
      },
      orderBy: { timestamp: 'desc' }
    });
    
    return {
      totalEvents: events.length,
      eventsByType: this.groupEventsByType(events),
      eventsBySeverity: this.groupEventsBySeverity(events),
      topRiskyIPs: this.getTopRiskyIPs(events),
      trends: this.analyzeTrends(events)
    };
  }
}
```

---

## 🎯 Best Practices Implementation

### 1. **Defense in Depth**
- Multiple layers of security controls
- Fail-safe defaults
- Principle of least privilege

### 2. **Zero Trust Architecture**
- Verify every request
- Never trust, always verify
- Minimal access permissions

### 3. **Continuous Monitoring**
- Real-time security monitoring
- Automated threat detection
- Incident response automation

### 4. **Security by Design**
- Security built into architecture
- Secure coding practices
- Regular security reviews

---

**🔒 Sistem keamanan yang komprehensif ini memberikan perlindungan enterprise-grade dengan deteksi ancaman real-time dan response otomatis!**
