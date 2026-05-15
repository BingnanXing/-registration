const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');

// 登录
router.post('/login', authController.login);

// 获取当前用户信息
router.get('/me', authMiddleware.protect, authController.getMe);

// 退出登录
router.post('/logout', authMiddleware.protect, authController.logout);

module.exports = router;