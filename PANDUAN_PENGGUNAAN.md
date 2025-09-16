# 📚 Panduan Penggunaan Adaptive JWT Authentication System

## 🌟 Daftar Isi
1. [Instalasi dan Setup](#instalasi-dan-setup)
2. [Menjalankan Aplikasi](#menjalankan-aplikasi)
3. [Cara Menggunakan Web Interface](#cara-menggunakan-web-interface)
4. [Dokumentasi API](#dokumentasi-api)
5. [Testing dengan Tools External](#testing-dengan-tools-external)
6. [Konfigurasi Database](#konfigurasi-database)
7. [Security Features](#security-features)
8. [Troubleshooting](#troubleshooting)

---

## 🚀 Instalasi dan Setup

### Prerequisites
- **Node.js** versi 16 atau lebih baru
- **npm** atau **yarn**
- **Database** (SQLite sudah included, MySQL/PostgreSQL opsional)

### Langkah Instalasi

1. **Clone atau Download Project**
   ```bash
   # Jika dari Git
   git clone <repository-url>
   cd JWT
   
   # Atau extract dari ZIP file
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Setup Database (Otomatis)**
   ```bash
   # Jalankan script setup otomatis
   node scripts/setup-database.js
   ```
   
   Script ini akan:
   - Mencoba koneksi ke MySQL remote
   - Fallback ke MySQL lokal jika ada
   - Menggunakan SQLite jika MySQL tidak tersedia

4. **Migrasi Database**
   ```bash
   # Setup schema database
   npx prisma migrate dev --name init
   
   # Generate Prisma client
   npx prisma generate
   ```

---

## 🏃‍♂️ Menjalankan Aplikasi

### Mode Development
```bash
# Jalankan dengan nodemon (auto-restart)
npm run dev

# Atau jalankan manual
npm start
```

### Mode Production
```bash
# Set environment ke production
set NODE_ENV=production  # Windows
export NODE_ENV=production  # Linux/Mac

# Jalankan aplikasi
npm start
```

### Verifikasi Server Berjalan
- Buka browser ke: `http://localhost:3000`
- Atau check health: `http://localhost:3000/health`

---

## 🖥️ Cara Menggunakan Web Interface

### 1. **Akses Halaman Utama**
- Buka `http://localhost:3000` di browser
- Anda akan melihat dashboard interaktif dengan fitur live demo

### 2. **Register User Baru**
- Scroll ke bagian "Live API Demo"
- Isi form registrasi:
  - **Email**: Harus format email valid
  - **Password**: Minimal 8 karakter, kombinasi huruf, angka, simbol
  - **Nama**: Nama lengkap user
- Klik tombol **Register**
- Response akan muncul di area response di bawah

### 3. **Login User**
- Gunakan email dan password yang sudah diregister
- Klik tombol **Login**
- Jika berhasil, access token dan refresh token akan tersimpan otomatis

### 4. **Test Protected Endpoints**
- **Get Profile**: Menampilkan data user yang sedang login
- **Refresh Token**: Memperbarui access token
- **Logout**: Mengeluarkan user dan menghapus token

### 5. **Monitor Response**
- Semua response API ditampilkan di area hitam
- Format JSON dengan timestamp
- Status code dan pesan error jika ada

---

## 📡 Dokumentasi API

### Base URL
```
http://localhost:3000/api
```

### Authentication Headers
```javascript
{
  "Authorization": "Bearer <access_token>",
  "Content-Type": "application/json"
}
```

---

### 🔐 **Auth Endpoints**

#### 1. **POST** `/api/auth/register`
**Deskripsi**: Registrasi user baru

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "SecurePassword123!",
  "name": "Nama User"
}
```

**Response Success (201)**:
```json
{
  "message": "User created successfully",
  "user": {
    "id": "user_id",
    "email": "user@example.com",
    "name": "Nama User"
  }
}
```

**Validasi**:
- Email harus format valid dan unik
- Password minimal 8 karakter
- Nama tidak boleh kosong

---

#### 2. **POST** `/api/auth/login`
**Deskripsi**: Login user dengan adaptive security

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "SecurePassword123!"
}
```

**Response Success (200)**:
```json
{
  "message": "Login successful",
  "user": {
    "id": "user_id",
    "email": "user@example.com",
    "name": "Nama User"
  },
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "refresh_token_string",
  "expiresIn": "15m"
}
```

**Fitur Adaptive Security**:
- Analisis pola login (IP, User Agent, waktu)
- Deteksi anomali otomatis
- Rate limiting per user

---

#### 3. **GET** `/api/auth/me`
**Deskripsi**: Mendapatkan profil user (Protected)

**Headers Required**:
```
Authorization: Bearer <access_token>
```

**Response Success (200)**:
```json
{
  "user": {
    "id": "user_id",
    "email": "user@example.com",
    "name": "Nama User",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

---

#### 4. **POST** `/api/auth/refresh`
**Deskripsi**: Refresh access token

**Request Body**:
```json
{
  "refreshToken": "refresh_token_string"
}
```

**Response Success (200)**:
```json
{
  "accessToken": "new_access_token",
  "expiresIn": "15m"
}
```

---

#### 5. **POST** `/api/auth/logout`
**Deskripsi**: Logout user dan invalidate tokens

**Headers Required**:
```
Authorization: Bearer <access_token>
```

**Request Body**:
```json
{
  "refreshToken": "refresh_token_string"
}
```

**Response Success (200)**:
```json
{
  "message": "Logout successful"
}
```

---

#### 6. **PUT** `/api/auth/change-password`
**Deskripsi**: Ganti password user

**Headers Required**:
```
Authorization: Bearer <access_token>
```

**Request Body**:
```json
{
  "oldPassword": "OldPassword123!",
  "newPassword": "NewPassword123!"
}
```

---

#### 7. **DELETE** `/api/auth/delete-account`
**Deskripsi**: Hapus akun user

**Headers Required**:
```
Authorization: Bearer <access_token>
```

**Request Body**:
```json
{
  "password": "UserPassword123!"
}
```

---

## 🧪 Testing dengan Tools External

### **Postman Collection**

1. **Import Collection**
   - File: `docs/postman_collection.json`
   - Import ke Postman

2. **Set Environment Variables**
   ```
   base_url: http://localhost:3000
   access_token: {{will_be_set_automatically}}
   refresh_token: {{will_be_set_automatically}}
   ```

### **cURL Examples**

#### Register User
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "SecurePass123!",
    "name": "Test User"
  }'
```

#### Login User
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "SecurePass123!"
  }'
```

#### Get Profile (dengan token)
```bash
curl -X GET http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### **Automated Testing**

```bash
# Jalankan test suite lengkap
npm test

# Test spesifik API
node scripts/test-api.js

# Quick test
node scripts/quick-test.js
```

---

## 🗄️ Konfigurasi Database

### **SQLite (Default)**
```env
DB_URL="file:./dev.db"
```
- ✅ Tidak perlu setup tambahan
- ✅ File database otomatis dibuat
- ✅ Cocok untuk development

### **MySQL Setup**

1. **Install MySQL Server**
   - XAMPP/WAMP/MAMP (Recommended untuk Windows)
   - MySQL Installer langsung
   - Docker MySQL

2. **Konfigurasi**
   ```env
   DB_URL="mysql://username:password@localhost:3306/database_name"
   ```

3. **Auto Setup**
   ```bash
   node scripts/setup-database.js
   ```

### **PostgreSQL Setup**
```env
DB_URL="postgresql://username:password@localhost:5432/database_name"
```

### **Database Migration**
```bash
# Reset database
npx prisma migrate reset

# Create new migration
npx prisma migrate dev --name migration_name

# Deploy to production
npx prisma migrate deploy
```

---

## 🔒 Security Features

### **1. Per-User JWT Secrets**
- Setiap user memiliki secret key unik
- Jika satu token bocor, tidak mempengaruhi user lain
- Auto-generated 256-bit keys

### **2. Adaptive Security**
- **Login Pattern Analysis**: IP, User Agent, waktu login
- **Anomaly Detection**: Deteksi aktivitas mencurigakan
- **Contextual Security**: Penyesuaian keamanan berdasarkan risiko

### **3. Rate Limiting**
- **Global**: 100 requests per 15 menit per IP
- **Per-Endpoint**: Limit khusus untuk login/register
- **Per-User**: Limit per user untuk mencegah abuse

### **4. Password Security**
- **bcrypt Hashing**: Salt rounds konfigurabel
- **Strength Validation**: Minimal 8 karakter, kompleksitas
- **Salt per Password**: Unique salt setiap password

### **5. Input Validation**
- **Zod Schema**: Validasi tipe data strict
- **Sanitization**: Membersihkan input dari karakter berbahaya
- **SQL Injection Protection**: Prisma ORM parameterized queries

### **6. Security Headers**
- **Helmet.js**: Set security headers otomatis
- **CORS**: Konfigurasi cross-origin yang aman
- **Content Security Policy**: Mencegah XSS attacks

---

## ⚙️ Konfigurasi Environment

### **File .env**
```env
# Database
DB_URL="file:./dev.db"

# JWT Configuration
JWT_DEFAULT_EXP="15m"
REFRESH_TOKEN_EXP="7d"
JWT_SERVER_SECRET="your-super-secret-server-key"

# Rate Limiting
RATE_LIMIT_WINDOW="15"  # minutes
RATE_LIMIT_MAX="100"    # requests per window

# Server
APP_PORT="3000"
NODE_ENV="development"

# Security
BCRYPT_ROUNDS="12"
ADAPTIVE_THRESHOLD="0.7"

# Frontend (for CORS)
FRONTEND_URL="http://localhost:3001"
```

### **Environment Variables Explained**

| Variable | Deskripsi | Default |
|----------|-----------|---------|
| `DB_URL` | Connection string database | `file:./dev.db` |
| `JWT_DEFAULT_EXP` | Masa berlaku access token | `15m` |
| `REFRESH_TOKEN_EXP` | Masa berlaku refresh token | `7d` |
| `JWT_SERVER_SECRET` | Master secret untuk signing | Required |
| `RATE_LIMIT_WINDOW` | Window rate limiting (menit) | `15` |
| `RATE_LIMIT_MAX` | Max request per window | `100` |
| `APP_PORT` | Port server | `3000` |
| `BCRYPT_ROUNDS` | Salt rounds untuk bcrypt | `12` |
| `ADAPTIVE_THRESHOLD` | Threshold anomaly detection | `0.7` |

---

## 🔧 Troubleshooting

### **Server Tidak Bisa Start**

#### Problem: Port sudah digunakan
```
Error: listen EADDRINUSE: address already in use :::3000
```

**Solution**:
```bash
# Windows - Kill process di port 3000
netstat -ano | findstr :3000
taskkill /PID <PID_NUMBER> /F

# Linux/Mac
lsof -ti:3000 | xargs kill -9

# Atau ganti port di .env
APP_PORT="3001"
```

#### Problem: Database connection error
```
Error: P1001: Can't reach database server
```

**Solution**:
```bash
# Jalankan auto-setup database
node scripts/setup-database.js

# Atau manual check database
node scripts/test-database.js
```

### **API Error Responses**

#### 401 - Unauthorized
```json
{
  "error": "Invalid or expired token"
}
```
**Solution**: Refresh token atau login ulang

#### 429 - Too Many Requests
```json
{
  "error": "Too many requests from this IP"
}
```
**Solution**: Tunggu beberapa menit atau adjust rate limit

#### 400 - Validation Error
```json
{
  "error": "Validation failed",
  "details": ["Password must be at least 8 characters"]
}
```
**Solution**: Perbaiki input sesuai validasi

### **Database Issues**

#### SQLite file permissions
```bash
# Windows
icacls dev.db /grant Everyone:F

# Linux/Mac
chmod 666 dev.db
```

#### MySQL connection refused
```bash
# Check MySQL service running
# Windows: services.msc
# Linux: sudo systemctl status mysql
# Mac: brew services list
```

### **Performance Issues**

#### Slow response times
1. Check database indexes
2. Monitor memory usage
3. Adjust rate limiting
4. Enable response caching

#### Memory leaks
```bash
# Monitor memory
node --inspect index.js
# Open chrome://inspect
```

---

## 📈 Monitoring dan Logging

### **Log Files**
- **Console Output**: Real-time logs
- **Pino Logger**: Structured JSON logs
- **Error Tracking**: Automatic error logging

### **Health Monitoring**
```bash
# Check server health
curl http://localhost:3000/health

# Response:
{
  "status": "OK",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "uptime": 12345
}
```

### **Performance Metrics**
- Response time per endpoint
- Request count dan rate limiting
- Database query performance
- Memory dan CPU usage

---

## 🚀 Deployment Production

### **Environment Setup**
```env
NODE_ENV="production"
DB_URL="postgresql://prod_user:password@prod_host:5432/prod_db"
JWT_SERVER_SECRET="super-secure-production-secret"
BCRYPT_ROUNDS="14"
```

### **Security Checklist**
- [ ] Ganti semua default secrets
- [ ] Setup HTTPS/SSL
- [ ] Configure firewall
- [ ] Enable database encryption
- [ ] Setup monitoring alerts
- [ ] Configure backup strategy
- [ ] Enable request logging
- [ ] Setup rate limiting yang ketat

### **Docker Deployment**
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

---

## 📞 Support dan Bantuan

### **Dokumentasi Tambahan**
- [API Documentation](docs/API.md)
- [Security Guide](docs/SECURITY.md)
- [Database Schema](docs/DATABASE.md)

### **Useful Commands**
```bash
# Reset everything
npm run reset

# Database utilities
npx prisma studio          # Visual database editor
npx prisma db seed         # Seed sample data
npx prisma migrate status  # Check migration status

# Testing
npm test                   # Unit tests
npm run test:api          # API integration tests
npm run test:security     # Security tests
```

---

**🎉 Selamat! Anda telah berhasil mengsetup dan menjalankan Adaptive JWT Authentication System yang enterprise-grade!**

Sistem ini sudah siap untuk development dan bisa di-scale untuk production dengan konfigurasi yang tepat.
