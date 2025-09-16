const AuthService = require('../src/services/authService');
const CryptoUtils = require('../src/utils/crypto');

describe('CryptoUtils', () => {
  test('should generate a 256-bit secret key', () => {
    const key = CryptoUtils.generateSecretKey();
    expect(key).toHaveLength(64); // 32 bytes = 64 hex characters
    expect(/^[0-9a-f]+$/i.test(key)).toBe(true);
  });

  test('should sign and verify JWT tokens', () => {
    const secret = 'test-secret';
    const payload = {
      userId: 'test-user',
      email: 'test@example.com',
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 3600,
    };

    const token = CryptoUtils.sign(payload, secret);
    expect(token).toBeTruthy();
    expect(token.split('.')).toHaveLength(3);

    const verified = CryptoUtils.verify(token, secret);
    expect(verified.userId).toBe(payload.userId);
    expect(verified.email).toBe(payload.email);
  });

  test('should fail verification with wrong secret', () => {
    const secret = 'test-secret';
    const wrongSecret = 'wrong-secret';
    const payload = {
      userId: 'test-user',
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 3600,
    };

    const token = CryptoUtils.sign(payload, secret);
    
    expect(() => {
      CryptoUtils.verify(token, wrongSecret);
    }).toThrow('Invalid signature');
  });

  test('should calculate string similarity correctly', () => {
    expect(CryptoUtils.calculateSimilarity('test', 'test')).toBe(1.0);
    expect(CryptoUtils.calculateSimilarity('test', 'best')).toBeGreaterThan(0.5);
    expect(CryptoUtils.calculateSimilarity('test', 'xyz')).toBeLessThan(0.5);
  });
});

describe('AuthService', () => {
  let authService;

  beforeEach(() => {
    authService = new AuthService();
  });

  test('should parse time strings correctly', () => {
    expect(authService.parseTimeString('15m')).toBe(900);
    expect(authService.parseTimeString('1h')).toBe(3600);
    expect(authService.parseTimeString('7d')).toBe(604800);
    expect(authService.parseTimeString('30s')).toBe(30);
  });

  test('should generate access token with user key', () => {
    const user = {
      id: 'test-user-id',
      email: 'test@example.com',
    };
    const secretKey = CryptoUtils.generateSecretKey();

    const token = authService.generateAccessToken(user, secretKey);
    expect(token).toBeTruthy();
    expect(token.split('.')).toHaveLength(3);

    // Verify token can be decoded
    const decoded = CryptoUtils.verify(token, secretKey);
    expect(decoded.userId).toBe(user.id);
    expect(decoded.email).toBe(user.email);
  });
});
