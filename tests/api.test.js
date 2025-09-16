const request = require('supertest');
const app = require('../app');

describe('API Endpoints', () => {
  describe('Health Check', () => {
    test('GET /health should return OK status', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body.status).toBe('OK');
      expect(response.body.timestamp).toBeTruthy();
    });
  });

  describe('Authentication Endpoints', () => {
    test('POST /auth/login should require email and password', async () => {
      const response = await request(app)
        .post('/auth/login')
        .send({})
        .expect(400);

      expect(response.body.error).toBeTruthy();
    });

    test('POST /auth/login should reject invalid credentials', async () => {
      const response = await request(app)
        .post('/auth/login')
        .send({
          email: 'nonexistent@test.com',
          password: 'wrongpassword'
        })
        .expect(401);

      expect(response.body.error).toBe('Authentication failed');
    });

    test('POST /auth/login should authenticate valid user', async () => {
      const response = await request(app)
        .post('/auth/login')
        .send({
          email: 'user1@test.com',
          password: 'password123'
        })
        .expect(200);

      expect(response.body.access_token).toBeTruthy();
      expect(response.body.refresh_token).toBeTruthy();
      expect(response.body.token_type).toBe('Bearer');
      expect(response.body.user).toBeTruthy();
      expect(response.body.user.email).toBe('user1@test.com');
    });

    test('POST /auth/refresh should require refresh token', async () => {
      const response = await request(app)
        .post('/auth/refresh')
        .send({})
        .expect(400);

      expect(response.body.error).toBeTruthy();
    });
  });

  describe('Protected Endpoints', () => {
    let accessToken;

    beforeAll(async () => {
      // Login to get access token
      const loginResponse = await request(app)
        .post('/auth/login')
        .send({
          email: 'user1@test.com',
          password: 'password123'
        });
      
      accessToken = loginResponse.body.access_token;
    });

    test('GET /me should require authentication', async () => {
      await request(app)
        .get('/me')
        .expect(401);
    });

    test('GET /me should return user profile with valid token', async () => {
      const response = await request(app)
        .get('/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.id).toBeTruthy();
      expect(response.body.email).toBe('user1@test.com');
      expect(response.body.status).toBe('ACTIVE');
    });

    test('GET /secure-demo should work with valid token', async () => {
      const response = await request(app)
        .get('/secure-demo')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.message).toBe('Welcome to the secure area!');
      expect(response.body.user).toBeTruthy();
      expect(response.body.security.adaptiveSecurityEnabled).toBe(true);
    });
  });

  describe('Admin Endpoints', () => {
    let adminToken;

    beforeAll(async () => {
      // Login as admin to get access token
      const loginResponse = await request(app)
        .post('/auth/login')
        .send({
          email: 'admin@test.com',
          password: 'password123'
        });
      
      adminToken = loginResponse.body.access_token;
    });

    test('GET /admin/users should require admin privileges', async () => {
      // First try with regular user token
      const loginResponse = await request(app)
        .post('/auth/login')
        .send({
          email: 'user1@test.com',
          password: 'password123'
        });

      await request(app)
        .get('/admin/users')
        .set('Authorization', `Bearer ${loginResponse.body.access_token}`)
        .expect(403);
    });

    test('GET /admin/users should work for admin', async () => {
      const response = await request(app)
        .get('/admin/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.users).toBeTruthy();
      expect(Array.isArray(response.body.users)).toBe(true);
      expect(response.body.pagination).toBeTruthy();
    });

    test('GET /admin/stats should return system statistics', async () => {
      const response = await request(app)
        .get('/admin/stats')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.users).toBeTruthy();
      expect(response.body.system).toBeTruthy();
      expect(response.body.timestamp).toBeTruthy();
    });
  });
});
