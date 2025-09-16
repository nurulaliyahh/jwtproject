const express = require('express');
const SecureController = require('../controllers/secureController');
const verifyAccessToken = require('../middlewares/verifyAccessToken');
const adaptiveGuard = require('../middlewares/adaptiveGuard');
const { sanitizeInput } = require('../middlewares/security');

const router = express.Router();
const secureController = new SecureController();

// Apply security middleware to all secure routes
router.use(sanitizeInput);
router.use(verifyAccessToken);
router.use(adaptiveGuard);

// Secure demo endpoints
router.get('/', (req, res) => {
  secureController.secureDemo(req, res);
});

router.get('/high-security', (req, res) => {
  secureController.highSecurityDemo(req, res);
});

router.get('/test', (req, res) => {
  secureController.securityTest(req, res);
});

module.exports = router;
