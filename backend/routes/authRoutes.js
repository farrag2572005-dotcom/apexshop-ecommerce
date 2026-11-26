const express = require('express');
const router = express.Router();
const { login, getMe } = require('../controllers/authController');
const { protectManager } = require('../middlewares/authMiddleware');

router.post('/login', login);
router.get('/me', protectManager, getMe);

module.exports = router;

