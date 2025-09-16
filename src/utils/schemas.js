const { z } = require('zod');

// User schemas
const userEmailSchema = z.string().email('Invalid email format');
const userPasswordSchema = z.string().min(8, 'Password must be at least 8 characters');

const loginSchema = z.object({
  email: userEmailSchema,
  password: userPasswordSchema,
});

const registerSchema = z.object({
  email: userEmailSchema,
  password: userPasswordSchema,
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: userPasswordSchema,
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "New passwords don't match",
  path: ["confirmPassword"],
});

// User profile schemas
const updateProfileSchema = z.object({
  email: userEmailSchema.optional(),
  // Add other profile fields as needed
});

// Admin schemas
const adminUserListSchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(10),
});

const userIdSchema = z.object({
  id: z.string().cuid('Invalid user ID format'),
});

// Context schemas
const ipAddressSchema = z.string().ip('Invalid IP address');
const userAgentSchema = z.string().min(1, 'User agent is required');

// Token payload schemas
const accessTokenPayloadSchema = z.object({
  userId: z.string().cuid(),
  email: z.string().email(),
  iat: z.number(),
  exp: z.number(),
  jti: z.string(),
});

const refreshTokenPayloadSchema = z.object({
  userId: z.string().cuid(),
  tokenId: z.string(),
  iat: z.number(),
  exp: z.number(),
});

// Response schemas
const authResponseSchema = z.object({
  access_token: z.string(),
  refresh_token: z.string(),
  token_type: z.literal('Bearer'),
  expires_in: z.number(),
});

const userResponseSchema = z.object({
  id: z.string(),
  email: z.string(),
  status: z.enum(['ACTIVE', 'INACTIVE', 'SUSPENDED']),
  createdAt: z.date(),
  updatedAt: z.date(),
});

// Error schemas
const errorResponseSchema = z.object({
  error: z.string(),
  message: z.string().optional(),
  details: z.any().optional(),
});

module.exports = {
  // Auth schemas
  loginSchema,
  registerSchema,
  refreshTokenSchema,
  changePasswordSchema,
  
  // User schemas
  updateProfileSchema,
  userIdSchema,
  
  // Admin schemas
  adminUserListSchema,
  
  // Utility schemas
  ipAddressSchema,
  userAgentSchema,
  
  // Token schemas
  accessTokenPayloadSchema,
  refreshTokenPayloadSchema,
  
  // Response schemas
  authResponseSchema,
  userResponseSchema,
  errorResponseSchema,
  
  // Individual field schemas
  userEmailSchema,
  userPasswordSchema,
};
