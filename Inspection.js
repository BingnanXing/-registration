const mongoose = require('mongoose');

const detectionResultSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, '检测项目名称不能为空'],
    trim: true
  },
  requirement: {
    type: String,
    required: [true, '指标要求不能为空'],
    trim: true
  },
  result: {
    type: String,
    required: [true, '检测结果不能为空'],
    trim: true
  },
  judgment: {
    type: String,
    enum: ['符合规定', '不符合规定', '待判定'],
    default: '待判定'
  }
});

const inspectionSchema = new mongoose.Schema({
  herbName: {
    type: String,
    required: [true, '药材名称不能为空'],
    trim: true
  },
  supplier: {
    type: String,
    required: [true, '供应商不能为空'],
    trim: true
  },
  batchNumber: {
    type: String,
    required: [true, '批号不能为空'],
    trim: true
  },
  inspectionDate: {
    type: Date,
    required: [true, '检验日期不能为空'],
    default: Date.now
  },
  inspector: {
    type: String,
    required: [true, '检验员不能为空'],
    trim: true
  },
  detectionItems: {
    type: [detectionResultSchema],
    required: [true, '检测项目结果不能为空'],
    validate: {
      validator: function(v) {
        return v && v.length > 0;
      },
      message: '检测项目结果至少需要一项'
    }
  },
  needPesticideTest: {
    type: Boolean,
    default: false
  },
  pesticideReportDate: {
    type: Date
  },
  overallJudgment: {
    type: String,
    enum: ['符合规定', '不符合规定', '待判定'],
    default: '待判定'
  },
  reviewed: {
    type: Boolean,
    default: false
  },
  reviewer: {
    type: String,
    trim: true
  },
  reviewDate: {
    type: Date
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, '创建用户不能为空']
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
inspectionSchema.index({ herbName: 1 });
inspectionSchema.index({ supplier: 1 });
inspectionSchema.index({ batchNumber: 1 });
inspectionSchema.index({ inspectionDate: 1 });
inspectionSchema.index({ inspector: 1 });
inspectionSchema.index({ createdBy: 1 });

const Inspection = mongoose.model('Inspection', inspectionSchema);

module.exports = Inspection;