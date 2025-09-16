const express = require('express');
const UserController = require('../controllers/userController');
const verifyAccessToken = require('../middlewares/verifyAccessToken');
const adaptiveGuard = require('../middlewares/adaptiveGuard');
const { passwordLimiter, sanitizeInput } = require('../middlewares/security');

const router = express.Router();
const userController = new UserController();

// Apply security middleware to all user routes
router.use(sanitizeInput);
router.use(verifyAccessToken);
router.use(adaptiveGuard);

// User profile routes
router.get('/', (req, res) => {
  userController.getProfile(req, res);
});

router.put('/', (req, res) => {
  userController.updateProfile(req, res);
});

// Password management
router.post('/change-password', passwordLimiter, (req, res) => {
  userController.changePassword(req, res);
});

// Session and security info
router.get('/login-history', (req, res) => {
  userController.getLoginHistory(req, res);
});

router.get('/session', (req, res) => {
  userController.getSessionInfo(req, res);
});

// Account deletion
router.delete('/', (req, res) => {
  userController.deleteAccount(req, res);
});

module.exports = router;
