const express = require('express');
const AdminController = require('../controllers/adminController');
const verifyAccessToken = require('../middlewares/verifyAccessToken');
const adaptiveGuard = require('../middlewares/adaptiveGuard');
const { adminLimiter, sanitizeInput } = require('../middlewares/security');

const router = express.Router();
const adminController = new AdminController();

// Apply security middleware to all admin routes
router.use(sanitizeInput);
router.use(verifyAccessToken);
router.use(adaptiveGuard);
router.use(adminLimiter);

// Simple admin check middleware (in a real app, you'd have role-based access)
const requireAdmin = (req, res, next) => {
  // For this demo, we'll check if the user email contains 'admin'
  // In production, you'd have proper role management
  if (!req.auth.email.includes('admin')) {
    return res.status(403).json({
      error: 'Access denied',
      message: 'Administrator privileges required',
    });
  }
  next();
};

router.use(requireAdmin);

// User management routes
router.get('/users', (req, res) => {
  adminController.getUsers(req, res);
});

router.get('/users/:id', (req, res) => {
  adminController.getUserById(req, res);
});

router.post('/users/:id/rotate-key', (req, res) => {
  adminController.rotateUserKey(req, res);
});

router.put('/users/:id/status', (req, res) => {
  adminController.updateUserStatus(req, res);
});

router.delete('/users/:id', (req, res) => {
  adminController.deleteUser(req, res);
});

// System management routes
router.get('/stats', (req, res) => {
  adminController.getSystemStats(req, res);
});

module.exports = router;
