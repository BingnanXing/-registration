const jwt = require('jsonwebtoken');
const User = require('../models/User');

// 验证JWT token
exports.protect = async (req, res, next) => {
  try {
    // 获取token
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        status: 'error',
        message: '请先登录'
      });
    }

    // 验证token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 检查用户是否存在
    const currentUser = await User.findById(decoded.id);
    if (!currentUser) {
      return res.status(401).json({
        status: 'error',
        message: '用户不存在'
      });
    }

    // 将用户信息添加到请求对象
    req.user = currentUser;
    next();
  } catch (error) {
    console.error('认证失败:', error);
    res.status(401).json({
      status: 'error',
      message: '认证失败，请重新登录'
    });
  }
};

// 检查用户角色
exports.restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        status: 'error',
        message: '没有权限执行此操作'
      });
    }
    next();
  };
};