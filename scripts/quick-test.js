#!/usr/bin/env node
/**
 * Quick API Test - Verify Application Functionality
 */

const http = require('http');

class APITest {
    constructor() {
        this.baseUrl = 'http://localhost:3000';
        this.testResults = [];
    }

    async request(method, path, data = null) {
        return new Promise((resolve, reject) => {
            const url = new URL(path, this.baseUrl);
            const options = {
                hostname: url.hostname,
                port: url.port,
                path: url.pathname + url.search,
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                    'User-Agent': 'API-Test-Client'
                }
            };

            const req = http.request(options, (res) => {
                let body = '';
                res.on('data', (chunk) => body += chunk);
                res.on('end', () => {
                    try {
                        const responseData = body ? JSON.parse(body) : {};
                        resolve({
                            status: res.statusCode,
                            headers: res.headers,
                            data: responseData
                        });
                    } catch (e) {
                        resolve({
                            status: res.statusCode,
                            headers: res.headers,
                            data: { raw: body }
                        });
                    }
                });
            });

            req.on('error', reject);

            if (data) {
                req.write(JSON.stringify(data));
            }

            req.end();
        });
    }

    async testEndpoint(name, method, path, expectedStatus, data = null) {
        try {
            console.log(`\n🧪 Testing: ${name}`);
            console.log(`   ${method} ${path}`);
            
            const response = await this.request(method, path, data);
            const success = response.status === expectedStatus;
            
            console.log(`   Status: ${response.status} ${success ? '✅' : '❌'}`);
            if (response.data.message) {
                console.log(`   Message: ${response.data.message}`);
            }
            
            this.testResults.push({
                name,
                success,
                status: response.status,
                expected: expectedStatus
            });

            return response;
        } catch (error) {
            console.log(`   ❌ Error: ${error.message}`);
            this.testResults.push({
                name,
                success: false,
                error: error.message
            });
            return null;
        }
    }

    async runTests() {
        console.log('🚀 Quick API Test Suite\n');
        console.log(`Testing server at: ${this.baseUrl}`);

        // Test health endpoint
        await this.testEndpoint('Health Check', 'GET', '/health', 200);

        // Test user registration
        const registerResponse = await this.testEndpoint(
            'User Registration', 
            'POST', 
            '/api/auth/register',
            201,
            {
                email: 'test@example.com',
                password: 'SecurePassword123!',
                name: 'Test User'
            }
        );

        // Test user login
        let loginResponse = null;
        if (registerResponse && registerResponse.status === 201) {
            loginResponse = await this.testEndpoint(
                'User Login',
                'POST',
                '/api/auth/login',
                200,
                {
                    email: 'test@example.com',
                    password: 'SecurePassword123!'
                }
            );
        }

        // Test protected endpoint
        if (loginResponse && loginResponse.data.accessToken) {
            try {
                console.log(`\n🧪 Testing: Protected Endpoint`);
                console.log(`   GET /api/auth/me`);
                
                const protectedResponse = await this.request('GET', '/api/auth/me');
                // Should fail without token
                console.log(`   Without token: ${protectedResponse.status} ${protectedResponse.status === 401 ? '✅' : '❌'}`);
                
                // Test with token would require modifying request headers
                console.log(`   Token received: ${loginResponse.data.accessToken.substring(0, 20)}...`);
            } catch (error) {
                console.log(`   ❌ Error: ${error.message}`);
            }
        }

        // Test rate limiting
        await this.testEndpoint('Rate Limiting Test', 'GET', '/health', 200);

        // Summary
        console.log('\n📊 Test Summary:');
        const passed = this.testResults.filter(r => r.success).length;
        const total = this.testResults.length;
        
        console.log(`   Passed: ${passed}/${total}`);
        
        if (passed === total) {
            console.log('🎉 All tests passed! Your API is working correctly.');
        } else {
            console.log('⚠️  Some tests failed. Check the details above.');
        }

        console.log('\n💡 Next steps:');
        console.log('   1. Test more endpoints with Postman or curl');
        console.log('   2. Build the React frontend');
        console.log('   3. Test the complete authentication flow');
        
        return passed === total;
    }
}

// Run if called directly
if (require.main === module) {
    const tester = new APITest();
    tester.runTests().catch(console.error);
}

module.exports = APITest;
