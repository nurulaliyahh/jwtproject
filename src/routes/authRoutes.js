const express = require('express');
const AuthController = require('../controllers/authController');
const { authLimiter, sanitizeInput } = require('../middlewares/security');
const verifyAccessToken = require('../middlewares/verifyAccessToken');

const router = express.Router();
const authController = new AuthController();

// Apply security middleware to all auth routes
router.use(sanitizeInput);

// Public routes (with rate limiting)
router.post('/login', authLimiter, (req, res) => {
  authController.login(req, res);
});

router.post('/register', authLimiter, (req, res) => {
  authController.register(req, res);
});

router.post('/refresh', authLimiter, (req, res) => {
  authController.refresh(req, res);
});

// Protected routes
router.post('/logout', verifyAccessToken, (req, res) => {
  authController.logout(req, res);
});

router.get('/status', verifyAccessToken, (req, res) => {
  authController.status(req, res);
});

module.exports = router;
