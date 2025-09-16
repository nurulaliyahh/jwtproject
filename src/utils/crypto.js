const crypto = require('crypto');

class CryptoUtils {
  /**
   * Generate a random 256-bit key as hex string
   */
  static generateSecretKey() {
    return crypto.randomBytes(32).toString('hex');
  }

  /**
   * Manual HS256 implementation for JWT signing
   */
  static sign(payload, secret) {
    const header = {
      alg: 'HS256',
      typ: 'JWT'
    };

    const encodedHeader = this.base64UrlEncode(JSON.stringify(header));
    const encodedPayload = this.base64UrlEncode(JSON.stringify(payload));
    
    const data = `${encodedHeader}.${encodedPayload}`;
    const signature = this.createSignature(data, secret);
    
    return `${data}.${signature}`;
  }

  /**
   * Manual HS256 implementation for JWT verification
   */
  static verify(token, secret) {
    const parts = token.split('.');
    if (parts.length !== 3) {
      throw new Error('Invalid token format');
    }

    const [encodedHeader, encodedPayload, signature] = parts;
    
    // Verify signature
    const data = `${encodedHeader}.${encodedPayload}`;
    const expectedSignature = this.createSignature(data, secret);
    
    if (signature !== expectedSignature) {
      throw new Error('Invalid signature');
    }

    // Decode payload
    const payload = JSON.parse(this.base64UrlDecode(encodedPayload));
    
    // Check expiration
    if (payload.exp && Date.now() >= payload.exp * 1000) {
      throw new Error('Token expired');
    }

    return payload;
  }

  /**
   * Create HMAC-SHA256 signature
   */
  static createSignature(data, secret) {
    const hmac = crypto.createHmac('sha256', secret);
    hmac.update(data);
    return this.base64UrlEncode(hmac.digest());
  }

  /**
   * Base64 URL encode (JWT safe)
   */
  static base64UrlEncode(data) {
    let encoded;
    if (Buffer.isBuffer(data)) {
      encoded = data.toString('base64');
    } else {
      encoded = Buffer.from(data).toString('base64');
    }
    
    return encoded
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=/g, '');
  }

  /**
   * Base64 URL decode
   */
  static base64UrlDecode(str) {
    // Add padding
    str += '='.repeat((4 - str.length % 4) % 4);
    
    // Replace URL-safe characters
    str = str.replace(/-/g, '+').replace(/_/g, '/');
    
    return Buffer.from(str, 'base64').toString();
  }

  /**
   * Generate random string for token IDs
   */
  static generateTokenId() {
    return crypto.randomBytes(16).toString('hex');
  }

  /**
   * Hash password using bcrypt-like approach with crypto
   */
  static hashPassword(password, salt = null) {
    if (!salt) {
      salt = crypto.randomBytes(16).toString('hex');
    }
    
    const hash = crypto.pbkdf2Sync(password, salt, 10000, 64, 'sha512');
    return `${salt}:${hash.toString('hex')}`;
  }

  /**
   * Verify password hash
   */
  static verifyPassword(password, hash) {
    const [salt, originalHash] = hash.split(':');
    const testHash = crypto.pbkdf2Sync(password, salt, 10000, 64, 'sha512');
    return originalHash === testHash.toString('hex');
  }

  /**
   * Calculate similarity between two strings (for adaptive security)
   */
  static calculateSimilarity(str1, str2) {
    if (str1 === str2) return 1.0;
    
    const longer = str1.length > str2.length ? str1 : str2;
    const shorter = str1.length > str2.length ? str2 : str1;
    
    if (longer.length === 0) return 1.0;
    
    const editDistance = this.levenshteinDistance(longer, shorter);
    return (longer.length - editDistance) / longer.length;
  }

  /**
   * Calculate Levenshtein distance
   */
  static levenshteinDistance(str1, str2) {
    const matrix = [];
    
    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i];
    }
    
    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j;
    }
    
    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }
    
    return matrix[str2.length][str1.length];
  }
}

module.exports = CryptoUtils;
