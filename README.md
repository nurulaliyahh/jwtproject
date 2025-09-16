# 🔐 Adaptive JWT Authentication System

> **Sistem Autentikasi JWT Adaptif dengan Deteksi Anomali untuk Keamanan Enterprise**

![Node.js](https://img.shields.io/badge/Node.js-18+-green)
![Express](https://img.shields.io/badge/Express-4.x-blue)
![Prisma](https://img.shields.io/badge/Prisma-5.x-purple)
![Security](https://img.shields.io/badge/Security-Enterprise-red)

## ✨ Fitur Utama

- 🔑 **Per-User JWT Secrets** - Setiap user memiliki secret key unik
- 🧠 **Adaptive Security** - Deteksi anomali berbasis machine learning  
- 🚦 **Multi-Tier Rate Limiting** - Perlindungan berlapis anti brute force
- 🛡️ **Security Headers** - Komprehensif HTTP security headers
- 📊 **Real-time Monitoring** - Dashboard monitoring dan audit logs
- 🔄 **Auto Token Refresh** - Seamless user experience
- 🗄️ **Flexible Database** - Support SQLite, MySQL, PostgreSQL

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup Database (Otomatis)
```bash
node scripts/setup-database.js
```

### 3. Run Migration
```bash
npx prisma migrate dev --name init
```

### 4. Start Server
```bash
npm start
```

### 5. Akses Web Interface
Buka browser ke: **http://localhost:3000**

```
/
├── src/
│   ├── config/
│   │   └── database.js          # Prisma client configuration
│   ├── controllers/
│   │   ├── authController.js    # Authentication endpoints
│   │   ├── userController.js    # User profile management
│   │   ├── adminController.js   # Admin operations
│   │   └── secureController.js  # Protected demo endpoints
│   ├── middlewares/
│   │   ├── verifyAccessToken.js # JWT verification with per-user keys
│   │   ├── adaptiveGuard.js     # Anomaly detection middleware
│   │   └── security.js          # Rate limiting and sanitization
│   ├── repositories/
│   │   ├── userRepository.js    # User data operations
│   │   ├── keyRepository.js     # User key management
│   │   └── contextRepository.js # Login context tracking
│   ├── services/
│   │   └── authService.js       # Core authentication logic
│   ├── routes/
│   │   ├── authRoutes.js        # /auth endpoints
│   │   ├── userRoutes.js        # /me endpoints
│   │   ├── adminRoutes.js       # /admin endpoints
│   │   └── secureRoutes.js      # /secure-demo endpoints
│   └── utils/
│       ├── crypto.js            # Manual HS256 JWT implementation
│       ├── logger.js            # Pino logger configuration
│       └── schemas.js           # Zod validation schemas
├── scripts/
│   └── seed.js                  # Database seeding script
├── tests/                       # Test files (to be implemented)
├── prisma/
│   └── schema.prisma           # Database schema
├── app.js                      # Express app configuration
├── index.js                    # Server entry point
└── package.json
```

## Quick Start

### 1. Installation

```bash
# Clone or create the project
npm install

# Copy environment file
cp .env.example .env
```

### 2. Database Setup

```bash
# Initialize Prisma (if not done)
npx prisma generate

# Run database migrations
npx prisma migrate dev --name init

# Seed with demo data
npm run seed
```

### 3. Start Development Server

```bash
npm run dev
```

The server will start on `http://localhost:3000`

### 4. Test the API

```bash
# Health check
curl http://localhost:3000/health

# Login with demo user
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user1@test.com","password":"password123"}'

# Access protected endpoint
curl -X GET http://localhost:3000/secure-demo \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## API Endpoints

### Authentication (`/auth`)

- `POST /auth/login` - User login
- `POST /auth/register` - User registration
- `POST /auth/refresh` - Refresh access token
- `POST /auth/logout` - Logout (client-side token removal)
- `GET /auth/status` - Check authentication status

### User Profile (`/me`)

- `GET /me` - Get current user profile
- `PUT /me` - Update user profile
- `POST /me/change-password` - Change password
- `GET /me/login-history` - Get login history
- `GET /me/session` - Get current session info
- `DELETE /me` - Delete account

### Admin (`/admin`)

- `GET /admin/users` - List users (paginated)
- `GET /admin/users/:id` - Get user details
- `POST /admin/users/:id/rotate-key` - Force key rotation
- `PUT /admin/users/:id/status` - Update user status
- `DELETE /admin/users/:id` - Delete user
- `GET /admin/stats` - System statistics

### Secure Demo (`/secure-demo`)

- `GET /secure-demo` - Basic protected endpoint
- `GET /secure-demo/high-security` - High security demo
- `GET /secure-demo/test` - Security information endpoint

## Security Features

### Per-User JWT Secrets

Each user has a unique 256-bit secret key stored in the database. This means:
- Compromising one user's key doesn't affect others
- Keys can be rotated individually
- Enhanced security isolation

### Adaptive Security

The system analyzes login patterns to detect anomalies:
- **IP Address Analysis**: Subnet-based similarity scoring
- **User-Agent Analysis**: String similarity for device detection
- **Configurable Threshold**: Adjustable sensitivity (0.0 - 1.0)
- **Bypass for Trusted Routes**: Some routes skip adaptive checking

### Rate Limiting

Multiple rate limiting tiers:
- **General**: 100 requests per 15 minutes
- **Auth**: 10 requests per 15 minutes
- **Password**: 3 attempts per hour
- **Admin**: 20 requests per 5 minutes

### Input Validation

- **Zod Schemas**: Comprehensive input validation
- **Sanitization**: XSS prevention
- **Size Limits**: Request size limiting

## Demo Credentials

After running the seed script:

**Admin User:**
- Email: `admin@test.com`
- Password: `password123`

**Demo Users:**
- Email: `user1@test.com` to `user10@test.com`
- Password: `password123`

## Environment Variables

```env
# Database
DB_URL="file:./dev.db"

# JWT Configuration
JWT_DEFAULT_EXP="15m"
REFRESH_TOKEN_EXP="7d"
JWT_SERVER_SECRET="your-server-secret"

# Rate Limiting
RATE_LIMIT_WINDOW="15"
RATE_LIMIT_MAX="100"

# Server
APP_PORT="3000"
NODE_ENV="development"

# Security
BCRYPT_ROUNDS="12"
ADAPTIVE_THRESHOLD="0.7"

# CORS
FRONTEND_URL="http://localhost:3001"
```

## Development Commands

```bash
# Development server with auto-reload
npm run dev

# Production server
npm start

# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Database operations
npm run migrate
npm run generate
npm run seed

# Linting
npm run lint
```

## Database Schema

### Users Table
- `id`: Unique identifier
- `email`: User email (unique)
- `passwordHash`: bcrypt hashed password
- `status`: ACTIVE, INACTIVE, SUSPENDED
- `createdAt`, `updatedAt`: Timestamps

### UserKeys Table
- `id`: Unique identifier
- `userId`: Foreign key to Users
- `secretKey`: 256-bit hex string
- `rotatedAt`: Key creation/rotation time
- `active`: Boolean flag

### LoginContexts Table
- `id`: Unique identifier
- `userId`: Foreign key to Users
- `ipAddress`: Client IP address
- `userAgent`: Client User-Agent string
- `lastLogin`: Last successful login time
- `createdAt`: Context creation time

## Production Deployment

### Environment Setup

1. Set `NODE_ENV=production`
2. Use PostgreSQL for the database
3. Set strong `JWT_SERVER_SECRET`
4. Configure proper `FRONTEND_URL`
5. Adjust rate limits for your traffic

### Security Checklist

- [ ] Enable HTTPS
- [ ] Set secure environment variables
- [ ] Configure proper CORS origins
- [ ] Set up monitoring and logging
- [ ] Configure database backups
- [ ] Review and adjust rate limits
- [ ] Enable adaptive security monitoring

### Docker Deployment

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npx prisma generate
EXPOSE 3000
CMD ["npm", "start"]
```

## Monitoring and Logging

The system uses structured JSON logging with Pino:

```javascript
// Log examples
logger.info({ userId, action: 'login' }, 'User authenticated');
logger.warn({ ip, anomalyScore }, 'Anomalous request detected');
logger.error({ error: err.message }, 'Authentication failed');
```

## Testing

### Unit Tests
- Service layer testing
- Crypto utilities testing
- Middleware testing

### Integration Tests
- API endpoint testing
- Authentication flow testing
- Security feature testing

### Security Tests
- Rate limiting verification
- Adaptive security testing
- Input validation testing

## Contributing

1. Fork the repository
2. Create a feature branch
3. Write tests for new features
4. Ensure all tests pass
5. Submit a pull request

## License

MIT License - see LICENSE file for details.

## Support

For questions or issues:
1. Check the documentation
2. Review the API endpoints
3. Check the logs for errors
4. Create an issue with detailed information

---

This system provides a solid foundation for modern authentication with advanced security features. The adaptive security and per-user JWT secrets make it suitable for high-security applications while maintaining good performance and usability.
