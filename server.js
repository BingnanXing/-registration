const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');

// 加载环境变量
dotenv.config();

// 创建应用
const app = express();

// 安全中间件
app.use(helmet());
app.use(cors({ 
  origin: process.env.FRONTEND_URL || '*',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 速率限制
const limiter = rateLimit({
  windowMs: process.env.RATE_LIMIT_WINDOW_MS ? parseInt(process.env.RATE_LIMIT_WINDOW_MS) : 15 * 60 * 1000,
  max: process.env.RATE_LIMIT_MAX ? parseInt(process.env.RATE_LIMIT_MAX) : 100,
  message: {
    status: 'error',
    message: '请求过于频繁，请稍后重试'
  }
});
app.use('/api/', limiter);

// 静态文件服务
app.use(express.static(path.join(__dirname, 'public')));

// 连接数据库
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => {
  console.log('✅ MongoDB 数据库连接成功');
})
.catch(err => {
  console.error('❌ MongoDB 数据库连接失败:', err);
  process.exit(1);
});

// 导入路由
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/herbs', require('./routes/herbRoutes'));
app.use('/api/inspections', require('./routes/inspectionRoutes'));

// 根路径处理
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 404处理
app.use('*', (req, res) => {
  if (req.originalUrl.startsWith('/api')) {
    res.status(404).json({
      status: 'error',
      message: 'API接口不存在'
    });
  } else {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
  }
});

// 错误处理中间件
app.use((err, req, res, next) => {
  console.error('服务器错误:', err);
  res.status(500).json({
    status: 'error',
    message: '服务器内部错误'
  });
});

// 启动服务器
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 服务器启动成功，监听端口: ${PORT}`);
  console.log(`🌐 访问地址: http://localhost:${PORT}`);
  console.log(`📚 API文档: http://localhost:${PORT}/api-docs`);
});

// 优雅关闭
process.on('SIGINT', () => {
  console.log('\n正在关闭服务器...');
  mongoose.connection.close(() => {
    console.log('✅ 数据库连接已关闭');
    process.exit(0);
  });
});

process.on('SIGTERM', () => {
  console.log('\n服务器收到终止信号...');
  mongoose.connection.close(() => {
    console.log('✅ 数据库连接已关闭');
    process.exit(0);
  });
});