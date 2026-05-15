#!/bin/bash

echo "🚀 启动中药材检验管理系统 - 多用户共享版本"
echo "==========================================="

# 检查Node.js是否安装
if ! command -v node &> /dev/null; then
    echo "❌ 错误: Node.js 未安装，请先安装 Node.js 14+"
    echo "   推荐安装方式: https://nodejs.org/zh-cn/download/"
    exit 1
fi

# 检查npm是否安装
if ! command -v npm &> /dev/null; then
    echo "❌ 错误: npm 未安装，请先安装 npm"
    exit 1
fi

# 检查MongoDB是否安装
if ! command -v mongod &> /dev/null; then
    echo "❌ 错误: MongoDB 未安装，请先安装 MongoDB"
    echo "   推荐安装方式: https://www.mongodb.com/try/download/community"
    echo ""
    echo "   或者使用 MongoDB Atlas 云服务:"
    echo "   1. 访问 https://www.mongodb.com/atlas/database"
    echo "   2. 创建免费集群"
    echo "   3. 获取连接字符串"
    echo "   4. 修改 .env 文件中的 MONGODB_URI"
    exit 1
fi

# 检查MongoDB服务是否运行
if ! pgrep -x "mongod" > /dev/null; then
    echo "⚠️  警告: MongoDB 服务未运行"
    echo "   请先启动 MongoDB 服务:"
    echo "   - Windows: net start MongoDB"
    echo "   - macOS: brew services start mongodb-community"
    echo "   - Linux: sudo systemctl start mongod"
    echo ""
    echo "   或者手动启动:"
    echo "   mongod --dbpath /path/to/data/db"
    exit 1
fi

echo "✅ 环境检查通过"

# 安装依赖
echo ""
echo "📦 安装项目依赖..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ 安装依赖失败，请检查网络连接或权限"
    exit 1
fi

echo "✅ 依赖安装成功"

# 初始化数据库
echo ""
echo "🗄️  初始化数据库..."
npm run init-db

if [ $? -ne 0 ]; then
    echo "❌ 数据库初始化失败"
    echo "   请检查 MongoDB 连接配置是否正确"
    echo "   配置文件: .env"
    exit 1
fi

echo "✅ 数据库初始化成功"

# 启动服务器
echo ""
echo "🚀 启动服务器..."
echo "   访问地址: http://localhost:3000"
echo "   测试账号:"
echo "   - 管理员: admin / 123456"
echo "   - 检验员: inspector / 123456"
echo "   - 审核员: reviewer / 123456"
echo ""
echo "   按 Ctrl+C 停止服务器"
echo "==========================================="
echo ""

npm start