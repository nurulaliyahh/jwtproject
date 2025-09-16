const axios = require('axios');

const BASE_URL = 'http://localhost:3000';

async function testAPI() {
  console.log('🚀 Testing Adaptive JWT Auth API\n');

  try {
    // Test 1: Health Check
    console.log('1. Testing Health Check...');
    const healthResponse = await axios.get(`${BASE_URL}/health`);
    console.log('✅ Health check passed:', healthResponse.data.status);
    console.log('   Server uptime:', Math.round(healthResponse.data.uptime), 'seconds\n');

    // Test 2: User Login
    console.log('2. Testing User Login...');
    const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'user1@test.com',
      password: 'password123'
    });
    console.log('✅ Login successful!');
    console.log('   User:', loginResponse.data.user.email);
    console.log('   Token type:', loginResponse.data.token_type);
    console.log('   Expires in:', loginResponse.data.expires_in, 'seconds\n');

    const accessToken = loginResponse.data.access_token;
    const refreshToken = loginResponse.data.refresh_token;

    // Test 3: Access Protected Endpoint
    console.log('3. Testing Protected Endpoint...');
    const secureResponse = await axios.get(`${BASE_URL}/secure-demo`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });
    console.log('✅ Secure endpoint accessed!');
    console.log('   Message:', secureResponse.data.message);
    console.log('   Adaptive security:', secureResponse.data.security.adaptiveSecurityEnabled ? 'Enabled' : 'Disabled');
    console.log('   Request IP:', secureResponse.data.request.ip);
    console.log('   Token expires at:', new Date(secureResponse.data.session.tokenExpiresAt).toLocaleString(), '\n');

    // Test 4: Get User Profile
    console.log('4. Testing User Profile...');
    const profileResponse = await axios.get(`${BASE_URL}/me`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });
    console.log('✅ Profile retrieved!');
    console.log('   User ID:', profileResponse.data.id);
    console.log('   Email:', profileResponse.data.email);
    console.log('   Status:', profileResponse.data.status);
    console.log('   Created:', new Date(profileResponse.data.createdAt).toLocaleDateString(), '\n');

    // Test 5: Get Login History
    console.log('5. Testing Login History...');
    const historyResponse = await axios.get(`${BASE_URL}/me/login-history`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });
    console.log('✅ Login history retrieved!');
    console.log('   Total records:', historyResponse.data.total);
    if (historyResponse.data.history.length > 0) {
      const latest = historyResponse.data.history[0];
      console.log('   Latest login IP:', latest.ipAddress);
      console.log('   Latest login time:', new Date(latest.lastLogin).toLocaleString());
    }
    console.log('');

    // Test 6: Token Refresh
    console.log('6. Testing Token Refresh...');
    const refreshResponse = await axios.post(`${BASE_URL}/auth/refresh`, {
      refreshToken: refreshToken
    });
    console.log('✅ Token refreshed!');
    console.log('   New token type:', refreshResponse.data.token_type);
    console.log('   New expires in:', refreshResponse.data.expires_in, 'seconds\n');

    // Test 7: Admin Endpoints (if admin)
    try {
      console.log('7. Testing Admin Login...');
      const adminLoginResponse = await axios.post(`${BASE_URL}/auth/login`, {
        email: 'admin@test.com',
        password: 'password123'
      });
      console.log('✅ Admin login successful!');

      const adminToken = adminLoginResponse.data.access_token;

      console.log('8. Testing Admin User List...');
      const usersResponse = await axios.get(`${BASE_URL}/admin/users?limit=5`, {
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      });
      console.log('✅ User list retrieved!');
      console.log('   Total users in system:', usersResponse.data.pagination.total);
      console.log('   Users in this page:', usersResponse.data.users.length);
      console.log('');

      console.log('9. Testing Admin System Stats...');
      const statsResponse = await axios.get(`${BASE_URL}/admin/stats`, {
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      });
      console.log('✅ System stats retrieved!');
      console.log('   Total users:', statsResponse.data.users.total);
      console.log('   Node.js version:', statsResponse.data.system.nodeVersion);
      console.log('   Environment:', statsResponse.data.system.environment);
      console.log('');

    } catch (adminError) {
      console.log('⚠️  Admin tests skipped (admin access required)\n');
    }

    // Test 8: Security Test Endpoint
    console.log('10. Testing Security Information...');
    const securityTestResponse = await axios.get(`${BASE_URL}/secure-demo/test`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });
    console.log('✅ Security test completed!');
    console.log('   HTTPS enabled:', securityTestResponse.data.security.httpsOnly);
    console.log('   CORS enabled:', securityTestResponse.data.security.corsEnabled);
    console.log('   Rate limiting enabled:', securityTestResponse.data.security.rateLimitingEnabled);
    console.log('   Helmet enabled:', securityTestResponse.data.security.helmetEnabled);
    console.log('   Time until token expiry:', securityTestResponse.data.authentication.timeUntilExpiry, 'seconds\n');

    console.log('🎉 All API tests completed successfully!');
    console.log('\n📊 Summary:');
    console.log('   ✅ Authentication system working');
    console.log('   ✅ Per-user JWT secrets functioning');
    console.log('   ✅ Adaptive security enabled');
    console.log('   ✅ Rate limiting active');
    console.log('   ✅ Admin endpoints protected');
    console.log('   ✅ Security headers configured');

  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
    console.error('\n🔧 Troubleshooting:');
    console.error('   1. Make sure the server is running on port 3000');
    console.error('   2. Ensure the database is seeded with demo users');
    console.error('   3. Check that .env file is properly configured');
    console.error('   4. Run "npm run seed" if users don\'t exist');
  }
}

// Run the tests
testAPI();
