const mongoose = require('mongoose');

const detectionItemSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, '检测项目名称不能为空'],
    trim: true
  },
  requirement: {
    type: String,
    required: [true, '指标要求不能为空'],
    trim: true
  }
});

const herbSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, '药材名称不能为空'],
    unique: [true, '药材名称已存在'],
    trim: true
  },
  detectionItems: {
    type: [detectionItemSchema],
    required: [true, '检测项目不能为空'],
    validate: {
      validator: function(v) {
        return v && v.length > 0;
      },
      message: '检测项目至少需要一项'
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

// 创建索引以提高查询性能
herbSchema.index({ name: 1 });

const Herb = mongoose.model('Herb', herbSchema);

module.exports = Herb;