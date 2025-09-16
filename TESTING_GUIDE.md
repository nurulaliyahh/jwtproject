# 🧪 PANDUAN TESTING LENGKAP
## Adaptive JWT Authentication System

### 📋 **Daftar Metode Testing**
1. [Web Interface Testing](#1-web-interface-testing) ⭐ **TERMUDAH**
2. [PowerShell/cURL Testing](#2-powershellcurl-testing)
3. [Postman Testing](#3-postman-testing)
4. [Automated Script Testing](#4-automated-script-testing)
5. [Unit Testing](#5-unit-testing)

---

## 🌐 **1. Web Interface Testing** ⭐
### **CARA TERMUDAH - Direkomendasikan untuk Pemula**

#### **Langkah 1: Akses Web Interface**
```
Buka browser: http://localhost:3000
```

#### **Langkah 2: Test Registration**
1. Scroll ke bagian "Live API Demo"
2. Di form "Register User Baru":
   - Email: `demo@example.com`
   - Password: `SecurePass123!`
   - Nama: `Demo User`
3. Klik tombol **"Register"**
4. Lihat response di area hitam di bawah

**Expected Response:**
```json
{
  "message": "User created successfully",
  "user": {
    "id": "user_id_here",
    "email": "demo@example.com",
    "name": "Demo User"
  }
}
```

#### **Langkah 3: Test Login**
1. Di form "Login User":
   - Email: `demo@example.com`
   - Password: `SecurePass123!`
2. Klik tombol **"Login"**
3. Perhatikan access token tersimpan otomatis

**Expected Response:**
```json
{
  "message": "Login successful",
  "user": {...},
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "refresh_token_string",
  "expiresIn": "15m"
}
```

#### **Langkah 4: Test Protected Endpoint**
1. Klik tombol **"Get Profile"**
2. Sistem akan otomatis menggunakan token yang tersimpan

**Expected Response:**
```json
{
  "user": {
    "id": "user_id",
    "email": "demo@example.com",
    "name": "Demo User",
    "createdAt": "2025-08-20T..."
  }
}
```

#### **Langkah 5: Test Token Refresh**
1. Klik tombol **"Refresh Token"**
2. Token akan diperbarui otomatis

#### **Langkah 6: Test Logout**
1. Klik tombol **"Logout"**
2. Token akan dihapus dari sistem

---

## 💻 **2. PowerShell/cURL Testing**

### **Testing dengan PowerShell (Windows)**

#### **Test 1: Health Check**
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/health" -Method GET
```

#### **Test 2: Register User**
```powershell
$body = @{
    email = "test@example.com"
    password = "SecurePass123!"
    name = "Test User"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3000/api/auth/register" -Method POST -Body $body -ContentType "application/json"
```

#### **Test 3: Login User**
```powershell
$loginBody = @{
    email = "test@example.com"
    password = "SecurePass123!"
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "http://localhost:3000/api/auth/login" -Method POST -Body $loginBody -ContentType "application/json"
$token = $response.accessToken
Write-Host "Access Token: $token"
```

#### **Test 4: Get Profile (Protected)**
```powershell
$headers = @{
    "Authorization" = "Bearer $token"
    "Content-Type" = "application/json"
}

Invoke-RestMethod -Uri "http://localhost:3000/api/auth/me" -Method GET -Headers $headers
```

### **Testing dengan cURL (Linux/Mac/WSL)**

#### **Test 1: Health Check**
```bash
curl http://localhost:3000/health
```

#### **Test 2: Register User**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "SecurePass123!",
    "name": "Test User"
  }'
```

#### **Test 3: Login dan Simpan Token**
```bash
response=$(curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "SecurePass123!"
  }')

token=$(echo $response | jq -r '.accessToken')
echo "Token: $token"
```

#### **Test 4: Get Profile**
```bash
curl -X GET http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer $token" \
  -H "Content-Type: application/json"
```

---

## 📮 **3. Postman Testing**

### **Setup Postman Collection**

#### **Step 1: Import Collection**
1. Buka Postman
2. Import file: `docs/postman_collection.json`
3. Atau buat collection manual dengan endpoints berikut

#### **Step 2: Setup Environment Variables**
```
base_url: http://localhost:3000
access_token: (akan di-set otomatis)
refresh_token: (akan di-set otomatis)
```

#### **Step 3: Test Endpoints**

**1. Health Check**
- Method: `GET`
- URL: `{{base_url}}/health`

**2. Register User**
- Method: `POST`
- URL: `{{base_url}}/api/auth/register`
- Body (JSON):
```json
{
  "email": "postman@example.com",
  "password": "SecurePass123!",
  "name": "Postman User"
}
```

**3. Login User**
- Method: `POST`
- URL: `{{base_url}}/api/auth/login`
- Body (JSON):
```json
{
  "email": "postman@example.com",
  "password": "SecurePass123!"
}
```
- Tests Script (untuk auto-save token):
```javascript
if (pm.response.code === 200) {
    const response = pm.response.json();
    pm.environment.set("access_token", response.accessToken);
    pm.environment.set("refresh_token", response.refreshToken);
}
```

**4. Get Profile**
- Method: `GET`
- URL: `{{base_url}}/api/auth/me`
- Headers: `Authorization: Bearer {{access_token}}`

---

## 🤖 **4. Automated Script Testing**

### **Quick Test Script**
```bash
node scripts/quick-test.js
```

**Output Expected:**
```
🚀 Quick API Test Suite

Testing server at: http://localhost:3000

🧪 Testing: Health Check
   GET /health
   Status: 200 ✅
   Message: undefined

🧪 Testing: User Registration
   POST /api/auth/register
   Status: 201 ✅
   Message: User created successfully

🧪 Testing: User Login
   POST /api/auth/login
   Status: 200 ✅
   Message: Login successful

📊 Test Summary:
   Passed: 3/3
🎉 All tests passed! Your API is working correctly.
```

### **Comprehensive API Test**
```bash
node scripts/test-api.js
```

### **Database Test**
```bash
node scripts/test-database.js
```

---

## ⚡ **5. Unit Testing**

### **Run Jest Tests**
```bash
npm test
```

### **Run Specific Test Files**
```bash
# Test authentication
npm test auth.test.js

# Test with coverage
npm test -- --coverage

# Watch mode
npm run test:watch
```

---

## 🔍 **6. Advanced Testing Scenarios**

### **Security Testing**

#### **Test Rate Limiting**
```powershell
# Test multiple requests quickly
for ($i=1; $i -le 10; $i++) {
    Invoke-RestMethod -Uri "http://localhost:3000/health" -Method GET
    Write-Host "Request $i completed"
}
```

#### **Test Invalid Token**
```powershell
$headers = @{
    "Authorization" = "Bearer invalid_token_here"
    "Content-Type" = "application/json"
}

Invoke-RestMethod -Uri "http://localhost:3000/api/auth/me" -Method GET -Headers $headers
```

#### **Test SQL Injection Protection**
```powershell
$maliciousBody = @{
    email = "test'; DROP TABLE users; --"
    password = "anything"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3000/api/auth/login" -Method POST -Body $maliciousBody -ContentType "application/json"
```

### **Load Testing**

#### **Simple Load Test with PowerShell**
```powershell
$jobs = @()
for ($i=1; $i -le 20; $i++) {
    $jobs += Start-Job -ScriptBlock {
        Invoke-RestMethod -Uri "http://localhost:3000/health" -Method GET
    }
}

$jobs | Wait-Job | Receive-Job
$jobs | Remove-Job
```

---

## 📊 **7. Monitoring Test Results**

### **Check Server Logs**
- Monitor terminal tempat server jalan
- Perhatikan log yang muncul saat testing:
```
[2025-08-20 01:24:34.170] INFO: Incoming request
[2025-08-20 01:24:34.171] INFO: User authentication successful
```

### **Check Database**
```bash
# Visual database editor
npx prisma studio
```

### **Performance Monitoring**
- Response time di web interface
- Memory usage di Task Manager
- Network traffic

---

## ✅ **8. Expected Test Results**

### **Successful Registration:**
```json
Status: 201
{
  "message": "User created successfully",
  "user": {
    "id": "cm0c7j9lg0000h0pfq7jdz9j6",
    "email": "test@example.com",
    "name": "Test User"
  }
}
```

### **Successful Login:**
```json
Status: 200
{
  "message": "Login successful",
  "user": {...},
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "abc123...",
  "expiresIn": "15m"
}
```

### **Protected Endpoint Access:**
```json
Status: 200
{
  "user": {
    "id": "cm0c7j9lg0000h0pfq7jdz9j6",
    "email": "test@example.com",
    "name": "Test User",
    "createdAt": "2025-08-20T01:24:35.123Z"
  }
}
```

### **Error Cases:**

#### **Invalid Credentials:**
```json
Status: 401
{
  "error": "Invalid credentials"
}
```

#### **Missing Token:**
```json
Status: 401
{
  "error": "Access token required"
}
```

#### **Rate Limit Exceeded:**
```json
Status: 429
{
  "error": "Too many requests from this IP, please try again later."
}
```

---

## 🎯 **Rekomendasi Testing Flow**

### **Untuk Pemula: Web Interface**
1. ✅ Akses http://localhost:3000
2. ✅ Test register → login → get profile → logout
3. ✅ Monitor response di web interface

### **Untuk Developer: PowerShell/cURL**
1. ✅ Health check
2. ✅ Full authentication flow
3. ✅ Error case testing
4. ✅ Security testing

### **Untuk Tim QA: Postman**
1. ✅ Systematic endpoint testing
2. ✅ Environment management
3. ✅ Automated test scripts
4. ✅ Collection sharing

### **Untuk CI/CD: Automated Scripts**
1. ✅ `npm test` untuk unit tests
2. ✅ `node scripts/quick-test.js` untuk API tests
3. ✅ Integration dengan testing pipeline

---

## 🔧 **Troubleshooting Testing**

### **Server Tidak Respond**
```bash
# Check if server running
netstat -ano | findstr :3000

# Restart server
npm start
```

### **Database Error**
```bash
# Check database
node scripts/test-database.js

# Reset database
npx prisma migrate reset
```

### **Port Sudah Digunakan**
```bash
# Kill process on port 3000
netstat -ano | findstr :3000
taskkill /PID <PID_NUMBER> /F
```

---

**🎉 Sekarang Anda memiliki panduan testing yang lengkap! Mulai dengan Web Interface untuk kemudahan, lalu lanjut ke metode lain sesuai kebutuhan.** 🚀
