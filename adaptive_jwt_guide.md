# Panduan Lengkap: Adaptive JWT Auth System dengan Frontend

## Overview Proyek
Sistem autentikasi adaptif menggunakan JWT per-user dengan deteksi anomali berbasis IP dan User Agent, dilengkapi dengan frontend modern.

## Tech Stack
- **Backend**: Node.js + Express + Prisma + SQLite/PostgreSQL
- **Frontend**: React + TypeScript + Tailwind CSS + Zustand
- **Auth**: Dynamic JWT (HS256) per-user + Refresh Token
- **Security**: Adaptive context checking, rate limiting, helmet

---

## FASE 1: BACKEND DEVELOPMENT

### 1.1 Project Setup & Scaffolding
**Prompt untuk Agent Code:**

```
Buat project Node.js + Express untuk sistem autentikasi adaptif dengan struktur:

REQUIREMENTS:
- Node.js 20+, Express 4+, CommonJS
- Structure: /src/{controllers,services,repos,middlewares,routes,utils,config}, /tests, /scripts
- Dependencies: express, dotenv, jsonwebtoken, bcryptjs, helmet, cors, pino, zod, jest, supertest, prisma, express-rate-limit
- Buat package.json dengan scripts: dev, start, test, lint
- Buat .env.example dengan variabel: DB_URL, JWT_DEFAULT_EXP, REFRESH_TOKEN_EXP, RATE_LIMIT_WINDOW, RATE_LIMIT_MAX, APP_PORT
- Buat index.js, app.js, dan config/database.js
- Buat README.md dengan penjelasan folder

OUTPUT: Struktur folder lengkap + file utama
```

**Checklist:**
- [ ] Package.json dengan dependencies lengkap
- [ ] Struktur folder sesuai konvensi
- [ ] .env.example dengan komentar
- [ ] Index.js dan app.js dasar
- [ ] README.md informatif

### 1.2 Database Models & Prisma Setup
**Prompt untuk Agent Code:**

```
Setup Prisma dengan models untuk sistem auth adaptif:

MODELS REQUIRED:
1. User { id, email, password_hash, status, created_at, updated_at }
2. UserKey { id, user_id, secret_key, rotated_at, active }
3. LoginContext { id, user_id, ip_address, user_agent, last_login, created_at }

TASKS:
- Buat schema.prisma dengan provider sqlite (dev) dan postgresql (prod)
- Buat repository files: userRepository.js, keyRepository.js, contextRepository.js
- Include functions: findByEmail, getActiveKey, updateLoginContext, createUser
- Setup prisma client di config/database.js
- Buat migration script

OUTPUT: schema.prisma + repository files + migration notes
```

**Checklist:**
- [ ] Schema.prisma dengan 3 models
- [ ] Repository files dengan CRUD functions
- [ ] Prisma client configuration
- [ ] Database migration ready

### 1.3 Authentication Services
**Prompt untuk Agent Code:**

```
Implementasi core authentication services:

SERVICES NEEDED:
1. authService.js dengan functions:
   - login(email, password): validate credentials, generate tokens
   - refreshToken(refreshToken): re-issue access token
   - generateUserKey(userId): create unique 256-bit key
   - verifyAccessToken(token, userId): verify dengan per-user key

2. Token strategy:
   - Access token: HS256 dengan per-user secret, exp 15 menit
   - Refresh token: HS256 dengan server secret, exp 7 hari
   - Return format: {access_token, refresh_token, token_type, expires_in}

3. Crypto utilities:
   - HS256 sign/verify manual implementation
   - Key rotation function

INCLUDE: Zod schemas untuk validation, error handling, unit tests

OUTPUT: Complete auth service + crypto utils + tests
```

**Checklist:**
- [ ] authService.js dengan login/refresh/generate functions
- [ ] Crypto utilities untuk HS256
- [ ] Zod schemas untuk validation
- [ ] Unit tests untuk semua functions
- [ ] Error handling yang konsisten

### 1.4 Middlewares & Security
**Prompt untuk Agent Code:**

```
Buat security middlewares untuk sistem adaptif:

MIDDLEWARES:
1. verifyAccessToken.js:
   - Parse Bearer token dari header
   - Decode JWT untuk extract userId
   - Fetch user's secret key dari database
   - Verify signature dengan user key
   - Attach req.auth = {userId, role, iat, exp}

2. adaptiveGuard.js:
   - Check req.ip dan req.headers['user-agent']
   - Compare dengan last successful login context
   - Block jika deviation > threshold (configurable)
   - Update context on successful verification
   - Provide bypass untuk trusted routes

3. Security setup:
   - helmet configuration
   - rate limiting (global + auth routes)
   - cors setup
   - input sanitization

INCLUDE: Tests untuk normal, anomalous, dan edge cases

OUTPUT: Security middleware files + configuration + tests
```

**Checklist:**
- [ ] verifyAccessToken middleware dengan per-user key verification
- [ ] adaptiveGuard dengan anomaly detection
- [ ] Helmet dan rate limiting setup
- [ ] CORS configuration
- [ ] Comprehensive middleware tests

### 1.5 API Routes & Controllers
**Prompt untuk Agent Code:**

```
Implementasi REST API endpoints:

CONTROLLERS & ROUTES:
1. authController.js:
   - POST /auth/login: authenticate user, return tokens
   - POST /auth/refresh: refresh access token
   - POST /auth/logout: logout strategy (stateless)
   - POST /auth/register: create new user (optional)

2. userController.js:
   - GET /me: get current user profile
   - PUT /me: update user profile
   - POST /me/change-password: change password

3. adminController.js:
   - POST /admin/users/:id/rotate-key: force key rotation
   - GET /admin/users: list users (paginated)

4. secureController.js:
   - GET /secure-demo: protected endpoint untuk testing

INCLUDE: Input validation, error handling, response normalization

OUTPUT: Complete controllers + routes + integration tests
```

**Checklist:**
- [ ] Auth controller dengan login/refresh/logout
- [ ] User controller dengan profile management
- [ ] Admin controller dengan key rotation
- [ ] Protected demo endpoint
- [ ] Integration tests dengan supertest

### 1.6 Seed Script & Testing Data
**Prompt untuk Agent Code:**

```
Buat seed script untuk development data:

SEED REQUIREMENTS:
- Script di /scripts/seed.js
- Generate 10 demo users dengan:
  - Email: user1@test.com sampai user10@test.com
  - Password: hashed "password123"
  - Unique per-user secret keys (256-bit)
  - Initial login contexts
- Include admin user dengan elevated privileges
- Log demo credentials (emails only, bukan passwords)
- Clear existing data sebelum seed
- Include npm script: "seed": "node scripts/seed.js"

OUTPUT: Seed script + demo data + documentation
```

**Checklist:**
- [ ] Seed script dengan demo users
- [ ] Password hashing dengan bcrypt
- [ ] Unique secret keys generation
- [ ] Admin user creation
- [ ] NPM script integration

---

## FASE 2: FRONTEND DEVELOPMENT

### 2.1 React App Setup
**Prompt untuk Agent Code:**

```
Setup React TypeScript app untuk authentication frontend:

SETUP REQUIREMENTS:
- Create React app dengan TypeScript
- Dependencies: axios, react-router-dom, zustand, tailwindcss, lucide-react, react-hook-form, zod
- Structure: /src/{components,pages,hooks,store,utils,types,services}
- Configure Tailwind CSS dengan custom theme
- Setup Zustand store untuk auth state management
- Create axios instance dengan interceptors
- Setup React Router dengan protected routes

FILES TO CREATE:
- App.tsx dengan routing
- authStore.ts dengan Zustand
- apiClient.ts dengan axios setup
- types/auth.ts dengan TypeScript interfaces
- tailwind.config.js dengan custom colors

OUTPUT: React app structure + basic configuration + routing setup
```

**Checklist:**
- [ ] React TypeScript app initialized
- [ ] Tailwind CSS configured
- [ ] Zustand store setup
- [ ] Axios interceptors configured
- [ ] React Router with protected routes
- [ ] TypeScript interfaces defined

### 2.2 Authentication Components
**Prompt untuk Agent Code:**

```
Buat komponen authentication dengan modern UI:

COMPONENTS NEEDED:
1. LoginForm.tsx:
   - Email/password form dengan validation
   - React Hook Form + Zod validation
   - Loading states dan error handling
   - Responsive design dengan Tailwind
   - Success/error notifications

2. RegisterForm.tsx:
   - Registration form dengan konfirmasi password
   - Email validation dan strength checking
   - Terms acceptance checkbox

3. AuthLayout.tsx:
   - Shared layout untuk auth pages
   - Background gradient atau pattern
   - Centered card design
   - Logo dan branding

4. ProtectedRoute.tsx:
   - Route wrapper untuk authenticated pages
   - Redirect ke login jika tidak auth
   - Loading spinner saat check auth

DESIGN: Modern, clean, professional dengan Tailwind CSS

OUTPUT: Authentication components + styling + validation
```

**Checklist:**
- [ ] LoginForm dengan React Hook Form
- [ ] RegisterForm dengan validation
- [ ] AuthLayout dengan modern design
- [ ] ProtectedRoute component
- [ ] Form validation dengan Zod
- [ ] Loading states dan error handling

### 2.3 Dashboard & Profile Components
**Prompt untuk Agent Code:**

```
Buat dashboard dan profile management:

COMPONENTS:
1. Dashboard.tsx:
   - Welcome message dengan user info
   - Navigation sidebar atau header
   - Stats cards (login history, security status)
   - Recent activity feed
   - Quick actions (change password, security settings)

2. ProfileForm.tsx:
   - Editable user profile form
   - Email, name, preferences
   - Save/cancel actions
   - Success feedback

3. SecuritySettings.tsx:
   - Current session info (IP, browser)
   - Login history table
   - Force logout all devices button
   - Key rotation status (admin only)

4. Navigation.tsx:
   - App navigation dengan logout
   - User avatar dropdown
   - Active route highlighting

DESIGN: Dashboard modern dengan cards, clean typography, intuitive navigation

OUTPUT: Dashboard components + profile management + security UI
```

**Checklist:**
- [ ] Dashboard dengan user overview
- [ ] Profile editing form
- [ ] Security settings page
- [ ] Navigation component
- [ ] Login history display
- [ ] Session management UI

### 2.4 Authentication Hooks & Services
**Prompt untuk Agent Code:**

```
Implementasi custom hooks dan API services:

HOOKS:
1. useAuth.ts:
   - Auth state management dengan Zustand
   - Login/logout functions
   - Token refresh logic
   - Loading dan error states

2. useApi.ts:
   - API calls dengan authentication
   - Error handling dan retry logic
   - Loading states management

SERVICES:
1. authService.ts:
   - login(email, password): call backend API
   - refreshToken(): handle token refresh
   - logout(): clear local storage
   - getProfile(): fetch user data

2. apiClient.ts:
   - Axios instance dengan base URL
   - Request/response interceptors
   - Automatic token attachment
   - Error response handling

INCLUDE: TypeScript types, error handling, local storage management

OUTPUT: Hooks + services + TypeScript types + error handling
```

**Checklist:**
- [ ] useAuth hook dengan state management
- [ ] useApi hook untuk data fetching
- [ ] authService dengan API calls
- [ ] apiClient dengan interceptors
- [ ] TypeScript types complete
- [ ] Local storage token management

---

## FASE 3: INTEGRATION & SECURITY

### 3.1 Frontend-Backend Integration
**Prompt untuk Agent Code:**

```
Integrasikan frontend dengan backend API:

INTEGRATION TASKS:
1. Environment configuration:
   - .env untuk API URL (dev/prod)
   - Build-time environment variables
   - CORS setup di backend untuk frontend domain

2. API integration:
   - Connect semua frontend services ke backend endpoints
   - Handle different response formats
   - Implement proper error boundaries
   - Add request/response logging (dev mode)

3. Authentication flow:
   - Auto-redirect setelah login success
   - Token refresh on API 401 responses
   - Logout on refresh token expiry
   - Persistent login dengan localStorage

4. Testing integration:
   - Manual testing semua auth flows
   - Error scenarios testing
   - Network failure handling

OUTPUT: Fully integrated system + error handling + testing checklist
```

**Checklist:**
- [ ] Environment variables configured
- [ ] CORS setup between frontend/backend
- [ ] All API endpoints connected
- [ ] Token refresh flow working
- [ ] Error boundaries implemented
- [ ] Integration testing completed

### 3.2 Security Enhancements
**Prompt untuk Agent Code:**

```
Implement advanced security features:

SECURITY FEATURES:
1. Frontend security:
   - XSS protection dalam forms
   - CSRF token handling (jika diperlukan)
   - Secure token storage (httpOnly cookies option)
   - Input sanitization
   - Content Security Policy headers

2. Backend security enhancements:
   - SQL injection prevention (Prisma handles this)
   - Rate limiting dengan different tiers
   - Request size limiting
   - Security headers dengan helmet
   - Logging security events

3. Adaptive security:
   - Geolocation detection (optional)
   - Device fingerprinting enhancement
   - Suspicious activity alerts
   - Configurable security policies

INCLUDE: Security testing, penetration testing checklist

OUTPUT: Enhanced security implementation + testing + documentation
```

**Checklist:**
- [ ] XSS protection implemented
- [ ] Input sanitization active
- [ ] Rate limiting configured
- [ ] Security headers set
- [ ] Adaptive features enhanced
- [ ] Security testing completed

---

## FASE 4: TESTING & DEPLOYMENT

### 4.1 Comprehensive Testing
**Prompt untuk Agent Code:**

```
Buat comprehensive testing suite:

TESTING STRATEGY:
1. Backend tests:
   - Unit tests: services, utilities, middlewares
   - Integration tests: API endpoints
   - Security tests: auth flows, rate limiting
   - Performance tests: load testing basic

2. Frontend tests:
   - Component tests dengan React Testing Library
   - Hook tests untuk custom hooks
   - Integration tests untuk auth flows
   - E2E tests dengan Playwright/Cypress

3. Test data:
   - Mock data generators
   - Test database seeding
   - Cleanup utilities

4. CI/CD tests:
   - Automated test runner
   - Code coverage reporting
   - Security vulnerability scanning

OUTPUT: Complete test suite + CI configuration + coverage reports
```

**Checklist:**
- [ ] Backend unit tests (>80% coverage)
- [ ] Frontend component tests
- [ ] Integration tests untuk auth flows
- [ ] E2E tests untuk critical paths
- [ ] Performance tests basic
- [ ] CI/CD pipeline configured

### 4.2 Documentation & Deployment
**Prompt untuk Agent Code:**

```
Prepare untuk production deployment:

DOCUMENTATION:
1. API Documentation:
   - OpenAPI 3.1 specification
   - Postman collection dengan examples
   - Authentication flow diagrams
   - Error code reference

2. Deployment guides:
   - Docker containerization (backend + frontend)
   - Environment variable setup
   - Database migration guide
   - Nginx configuration untuk production

3. Security documentation:
   - Security architecture overview
   - Threat model dan mitigations
   - Incident response procedures

DEPLOYMENT:
- Docker compose untuk local development
- Production deployment checklist
- Monitoring dan logging setup
- Backup strategies

OUTPUT: Complete documentation + deployment ready system
```

**Checklist:**
- [ ] OpenAPI documentation complete
- [ ] Postman collection ready
- [ ] Docker files created
- [ ] Deployment guides written
- [ ] Security documentation complete
- [ ] Production checklist ready

---

## FASE 5: MONITORING & MAINTENANCE

### 5.1 Monitoring & Logging
**Prompt untuk Agent Code:**

```
Setup production monitoring:

MONITORING SETUP:
1. Application monitoring:
   - Pino logger dengan structured logging
   - Error tracking dan alerting
   - Performance metrics collection
   - Health check endpoints

2. Security monitoring:
   - Failed login attempt tracking
   - Suspicious activity detection
   - Rate limit violation logging
   - Security event aggregation

3. Infrastructure monitoring:
   - Database performance
   - API response times
   - Memory dan CPU usage
   - Disk space monitoring

OUTPUT: Monitoring setup + alerting configuration + dashboard setup
```

**Checklist:**
- [ ] Structured logging implemented
- [ ] Error tracking configured
- [ ] Security monitoring active
- [ ] Performance metrics collected
- [ ] Health check endpoints ready
- [ ] Alerting rules configured

---

## Summary Checklist

### Backend Development
- [ ] Project structure dan setup
- [ ] Database models dan repositories
- [ ] Authentication services
- [ ] Security middlewares
- [ ] API endpoints dan controllers
- [ ] Testing dan seed data

### Frontend Development
- [ ] React app setup
- [ ] Authentication components
- [ ] Dashboard dan profile UI
- [ ] Custom hooks dan services
- [ ] State management
- [ ] Responsive design

### Integration & Security
- [ ] Frontend-backend integration
- [ ] Security enhancements
- [ ] Comprehensive testing
- [ ] Documentation complete
- [ ] Deployment ready

### Production Ready
- [ ] Monitoring dan logging
- [ ] Error handling
- [ ] Performance optimization
- [ ] Security hardening
- [ ] Backup strategies
- [ ] Incident response plan

---

## Quick Start Commands

```bash
# Backend Setup
npm init
npm install express dotenv jsonwebtoken bcryptjs helmet cors pino zod jest supertest prisma express-rate-limit
npx prisma init
npx prisma migrate dev
npm run seed

# Frontend Setup
npx create-react-app frontend --template typescript
cd frontend
npm install axios react-router-dom zustand tailwindcss lucide-react react-hook-form
npx tailwindcss init

# Development
npm run dev  # Backend
npm start    # Frontend

# Testing
npm test     # Both
npm run e2e  # E2E tests
```

## Architecture Overview

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   React App     │────│   Express API   │────│   Database      │
│   (Frontend)    │    │   (Backend)     │    │   (SQLite/PG)   │
│                 │    │                 │    │                 │
│ - Auth UI       │    │ - JWT Auth      │    │ - Users         │
│ - Dashboard     │    │ - Adaptive      │    │ - UserKeys      │
│ - Profile       │    │ - Rate Limit    │    │ - LoginContext  │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

Sistem ini menyediakan autentikasi yang aman dan adaptif dengan deteksi anomali berbasis konteks pengguna, UI modern, dan arsitektur yang scalable untuk production.