# 🧪 PANDUAN TESTING LENGKAP - Adaptive JWT Authentication System

## 📋 Daftar Metode Testing

1. [Testing Via Web Interface (Termudah)](#1-testing-via-web-interface-termudah)
2. [Testing Via Scripts Otomatis](#2-testing-via-scripts-otomatis)
3. [Testing Via cURL (Command Line)](#3-testing-via-curl-command-line)
4. [Testing Via Postman](#4-testing-via-postman)
5. [Testing Security Features](#5-testing-security-features)
6. [Testing Performance](#6-testing-performance)

---

## 1. 🌐 Testing Via Web Interface (Termudah)

### **Langkah 1: Buka Web Interface**
```
http://localhost:3000
```

### **Langkah 2: Test User Registration**
1. Scroll ke bagian "Live API Demo"
2. Di form "Register User Baru":
   - **Email**: `demo@example.com`
   - **Password**: `SecurePass123!`
   - **Nama**: `Demo User`
3. Klik tombol **Register**
4. Lihat response di area hitam di bawah

**Expected Response:**
```json
{
  "message": "User created successfully",
  "user": {
    "id": "user_id",
    "email": "demo@example.com",
    "name": "Demo User"
  }
}
```

### **Langkah 3: Test User Login**
1. Di form "Login User":
   - **Email**: `demo@example.com`
   - **Password**: `SecurePass123!`
2. Klik tombol **Login**
3. Perhatikan response dengan access token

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

### **Langkah 4: Test Protected Endpoints**
1. Klik **Get Profile** - Harus berhasil karena token otomatis tersimpan
2. Klik **Refresh Token** - Untuk test refresh functionality
3. Klik **Logout** - Untuk test logout dan cleanup token

### **Langkah 5: Test Error Scenarios**
1. **Test Email Duplicate**: Coba register dengan email yang sama
2. **Test Wrong Password**: Login dengan password salah
3. **Test Invalid Email**: Register dengan email format salah
4. **Test Weak Password**: Register dengan password lemah

---

## 2. 🤖 Testing Via Scripts Otomatis

### **Quick Test (Recommended)**
```bash
node scripts/quick-test.js
```

**Output yang diharapkan:**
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

🧪 Testing: Protected Endpoint
   GET /api/auth/me
   Without token: 401 ✅
   Token received: eyJhbGciOiJIUzI1NiIs...

📊 Test Summary:
   Passed: 4/4
🎉 All tests passed! Your API is working correctly.
```

### **Comprehensive API Test**
```bash
node scripts/test-api.js
```

### **Database Connection Test**
```bash
node scripts/test-database.js
```

### **Run Unit Tests**
```bash
npm test
```

---

## 3. 💻 Testing Via cURL (Command Line)

### **Test 1: Health Check**
```bash
curl -X GET http://localhost:3000/health
```

**Expected Response:**
```json
{
  "status": "OK",
  "timestamp": "2025-08-20T01:03:44.196Z",
  "uptime": 123.456
}
```

### **Test 2: User Registration**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{
    \"email\": \"testuser@example.com\",
    \"password\": \"SecurePassword123!\",
    \"name\": \"Test User\"
  }"
```

### **Test 3: User Login**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{
    \"email\": \"testuser@example.com\",
    \"password\": \"SecurePassword123!\"
  }"
```

**Simpan access token dari response untuk test selanjutnya!**

### **Test 4: Get Profile (Protected)**
```bash
# Ganti YOUR_ACCESS_TOKEN dengan token dari login
curl -X GET http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### **Test 5: Refresh Token**
```bash
# Ganti YOUR_REFRESH_TOKEN dengan refresh token dari login
curl -X POST http://localhost:3000/api/auth/refresh \
  -H "Content-Type: application/json" \
  -d "{
    \"refreshToken\": \"YOUR_REFRESH_TOKEN\"
  }"
```

### **Test 6: Logout**
```bash
curl -X POST http://localhost:3000/api/auth/logout \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"refreshToken\": \"YOUR_REFRESH_TOKEN\"
  }"
```

---

## 4. 📬 Testing Via Postman

### **Import Collection**
1. Buka Postman
2. Import file: `docs/postman_collection.json` (jika ada)
3. Atau buat collection manual dengan endpoints berikut:

### **Setup Environment**
- **Base URL**: `http://localhost:3000`
- **Access Token**: `{{access_token}}` (akan diset otomatis)
- **Refresh Token**: `{{refresh_token}}` (akan diset otomatis)

### **Collection Structure**
```
JWT Auth System/
├── Health Check (GET /health)
├── Register User (POST /api/auth/register)
├── Login User (POST /api/auth/login)
├── Get Profile (GET /api/auth/me)
├── Refresh Token (POST /api/auth/refresh)
├── Change Password (PUT /api/auth/change-password)
├── Logout (POST /api/auth/logout)
└── Delete Account (DELETE /api/auth/delete-account)
```

### **Test Script untuk Login (Postman)**
```javascript
// Di tab "Tests" untuk endpoint Login
if (pm.response.code === 200) {
    const responseJson = pm.response.json();
    pm.environment.set("access_token", responseJson.accessToken);
    pm.environment.set("refresh_token", responseJson.refreshToken);
}
```

---

## 5. 🔒 Testing Security Features

### **Test 1: Rate Limiting**
```bash
# Jalankan multiple requests cepat untuk trigger rate limit
for i in {1..6}; do
  curl -X POST http://localhost:3000/api/auth/login \
    -H "Content-Type: application/json" \
    -d "{\"email\":\"wrong@email.com\",\"password\":\"wrong\"}"
  echo "Request $i completed"
done
```

**Expected**: Request ke-6 akan mendapat error 429 (Too Many Requests)

### **Test 2: JWT Token Security**
```bash
# Test dengan token invalid
curl -X GET http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer invalid_token_here"
```

**Expected**: 401 Unauthorized

### **Test 3: Input Validation**
```bash
# Test dengan email format salah
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{
    \"email\": \"not-an-email\",
    \"password\": \"weak\",
    \"name\": \"\"
  }"
```

**Expected**: 400 Bad Request dengan validation errors

### **Test 4: Password Strength**
```bash
# Test dengan password lemah
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{
    \"email\": \"test@example.com\",
    \"password\": \"123\",
    \"name\": \"Test\"
  }"
```

**Expected**: 400 Bad Request - Password terlalu lemah

### **Test 5: SQL Injection Protection**
```bash
# Test dengan SQL injection attempt
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{
    \"email\": \"admin'; DROP TABLE users; --\",
    \"password\": \"anything\"
  }"
```

**Expected**: 400 Bad Request atau 401 Unauthorized (tidak crash)

---

## 6. ⚡ Testing Performance

### **Test 1: Response Time**
```bash
# Test response time dengan curl
curl -w "@/dev/null" -o /dev/null -s \
  -w "Time: %{time_total}s\n" \
  http://localhost:3000/health
```

**Expected**: < 0.1 seconds

### **Test 2: Concurrent Requests**
```bash
# Install apache benchmark jika belum ada
# Windows: Download Apache HTTP server
# Linux: sudo apt-get install apache2-utils
# Mac: brew install apache2

# Test 100 requests dengan 10 concurrent
ab -n 100 -c 10 http://localhost:3000/health
```

### **Test 3: Memory Usage**
```bash
# Monitor memory usage
# Windows
tasklist /fi "imagename eq node.exe"

# Linux/Mac
ps aux | grep node
```

---

## 7. 🔍 Testing Adaptive Security

### **Test 1: Anomaly Detection**
1. **Login Normal** - Dari browser biasa
2. **Login dari IP berbeda** - Gunakan VPN atau proxy
3. **Login dengan User Agent berbeda** - Gunakan curl dengan custom user agent:

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -H "User-Agent: SuspiciousBot/1.0" \
  -d "{
    \"email\": \"testuser@example.com\",
    \"password\": \"SecurePassword123!\"
  }"
```

### **Test 2: Login Pattern Analysis**
1. Login di jam normal (9 AM - 5 PM)
2. Login di jam tidak normal (2 AM)
3. Multiple login attempts dari lokasi berbeda dalam waktu singkat

---

## 8. 📊 Monitoring Testing Results

### **Check Server Logs**
Monitor console output untuk melihat:
- Request logs
- Security events
- Error logs
- Performance metrics

### **Database Verification**
```bash
# Buka Prisma Studio untuk lihat data
npx prisma studio
```

Atau check manual:
```bash
# Untuk SQLite
sqlite3 dev.db ".tables"
sqlite3 dev.db "SELECT * FROM users;"
```

---

## 9. ✅ Testing Checklist

### **Functional Testing**
- [ ] Health endpoint works
- [ ] User registration works
- [ ] User login works
- [ ] Token generation works
- [ ] Protected endpoints work
- [ ] Token refresh works
- [ ] Logout works
- [ ] Password change works
- [ ] Account deletion works

### **Security Testing**
- [ ] Rate limiting works
- [ ] Input validation works
- [ ] JWT validation works
- [ ] Password hashing works
- [ ] SQL injection protection works
- [ ] XSS protection works
- [ ] CORS works properly
- [ ] Security headers present

### **Performance Testing**
- [ ] Response time < 100ms
- [ ] Handles concurrent requests
- [ ] Memory usage stable
- [ ] No memory leaks
- [ ] Database queries optimized

### **Error Handling**
- [ ] Invalid input handled gracefully
- [ ] Network errors handled
- [ ] Database errors handled
- [ ] Rate limit errors clear
- [ ] Authentication errors clear

---

## 10. 🚨 Troubleshooting Testing Issues

### **Server Tidak Respond**
```bash
# Check apakah server running
netstat -ano | findstr :3000

# Restart server jika perlu
npm start
```

### **Database Error**
```bash
# Reset database
npx prisma migrate reset

# Atau jalankan setup ulang
node scripts/setup-database.js
```

### **Port Conflict**
```bash
# Kill process di port 3000
netstat -ano | findstr :3000
taskkill /PID <PID_NUMBER> /F

# Atau ganti port di .env
APP_PORT=3001
```

### **Token Issues**
- Clear browser localStorage jika menggunakan web interface
- Generate token baru dengan login
- Check token expiry time

---

## 🎯 **Testing Script Lengkap (PowerShell)**

Simpan sebagai `test-all.ps1`:

```powershell
# Complete Testing Script
Write-Host "🚀 Starting Complete API Testing..." -ForegroundColor Green

# Test 1: Health Check
Write-Host "1. Testing Health Check..." -ForegroundColor Yellow
$health = Invoke-RestMethod -Uri "http://localhost:3000/health" -Method GET
Write-Host "✅ Health Check: $($health.status)" -ForegroundColor Green

# Test 2: Register User
Write-Host "2. Testing User Registration..." -ForegroundColor Yellow
$registerBody = @{
    email = "testuser$(Get-Random)@example.com"
    password = "SecurePassword123!"
    name = "Test User"
} | ConvertTo-Json

try {
    $register = Invoke-RestMethod -Uri "http://localhost:3000/api/auth/register" -Method POST -Body $registerBody -ContentType "application/json"
    Write-Host "✅ Registration: Success" -ForegroundColor Green
    $testEmail = ($registerBody | ConvertFrom-Json).email
} catch {
    Write-Host "❌ Registration failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 3: Login User
Write-Host "3. Testing User Login..." -ForegroundColor Yellow
$loginBody = @{
    email = $testEmail
    password = "SecurePassword123!"
} | ConvertTo-Json

try {
    $login = Invoke-RestMethod -Uri "http://localhost:3000/api/auth/login" -Method POST -Body $loginBody -ContentType "application/json"
    Write-Host "✅ Login: Success" -ForegroundColor Green
    $accessToken = $login.accessToken
} catch {
    Write-Host "❌ Login failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 4: Protected Endpoint
Write-Host "4. Testing Protected Endpoint..." -ForegroundColor Yellow
$headers = @{
    'Authorization' = "Bearer $accessToken"
}

try {
    $profile = Invoke-RestMethod -Uri "http://localhost:3000/api/auth/me" -Method GET -Headers $headers
    Write-Host "✅ Protected Endpoint: Success" -ForegroundColor Green
} catch {
    Write-Host "❌ Protected Endpoint failed: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "🎉 Testing Complete!" -ForegroundColor Green
```

Jalankan dengan:
```powershell
.\test-all.ps1
```

---

## 🎯 **Kesimpulan Testing**

### **Metode Testing Terbaik:**

1. **Untuk Development**: Web Interface (http://localhost:3000)
2. **Untuk Automation**: Scripts (`node scripts/quick-test.js`)
3. **Untuk API Documentation**: Postman
4. **Untuk Security Testing**: cURL dengan various scenarios
5. **Untuk Performance**: Apache Benchmark atau Artillery

### **Testing Priority:**
1. ✅ **Functional Testing** - Pastikan semua endpoint bekerja
2. ✅ **Security Testing** - Pastikan keamanan tidak bocor
3. ✅ **Performance Testing** - Pastikan response time optimal
4. ✅ **Error Handling** - Pastikan error handling graceful

**Happy Testing!** 🧪✨
