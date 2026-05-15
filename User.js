const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, '用户名不能为空'],
    unique: [true, '用户名已存在'],
    trim: true,
    lowercase: true
  },
  password: {
    type: String,
    required: [true, '密码不能为空'],
    minlength: [6, '密码长度至少6位']
  },
  name: {
    type: String,
    required: [true, '姓名不能为空'],
    trim: true
  },
  role: {
    type: String,
    required: [true, '角色不能为空'],
    enum: {
      values: ['inspector', 'reviewer', 'admin'],
      message: '角色必须是 inspector、reviewer 或 admin'
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// 密码加密中间件
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    return next();
  }
  
  try {
    this.password = await bcrypt.hash(this.password, 12);
    next();
  } catch (error) {
    next(error);
  }
});

// 密码验证方法
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// 隐藏敏感信息
userSchema.methods.toJSON = function() {
  const userObject = this.toObject();
  delete userObject.password;
  return userObject;
};

const User = mongoose.model('User', userSchema);

module.exports = User;