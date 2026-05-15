const Inspection = require('../models/Inspection');
const Herb = require('../models/Herb');

// 自动判定结果
function autoJudgeResult(item) {
  if (!item.result) {
    return '待判定';
  }

  const result = item.result.trim();
  const requirement = item.requirement;

  // 直接尝试解析结果数值（支持多种格式）
  let resultValue = null;

  // 尝试1: 直接解析
  const directParse = parseFloat(result);
  if (!isNaN(directParse)) {
    resultValue = directParse;
  }

  // 尝试2: 提取数字
  if (resultValue === null) {
    const cleanValue = result.replace(/[^\d.-]/g, '');
    const extractedNum = parseFloat(cleanValue);
    if (!isNaN(extractedNum)) {
      resultValue = extractedNum;
    }
  }

  // 尝试3: 匹配数字模式
  if (resultValue === null) {
    const numMatch = result.match(/(\d+\.?\d*)/);
    if (numMatch) {
      const matchedNum = parseFloat(numMatch[1]);
      if (!isNaN(matchedNum)) {
        resultValue = matchedNum;
      }
    }
  }

  if (resultValue === null) {
    return '待判定';
  }

  // 解析限量值
  let limitValue = null;

  // 处理"不得过"类型
  if (requirement.includes('不得过')) {
    const maxMatch = requirement.match(/不得过\s*(\d+\.?\d*)/);
    if (maxMatch) {
      limitValue = parseFloat(maxMatch[1]);
      const isPass = resultValue <= limitValue;
      return isPass ? '符合规定' : '不符合规定';
    }
  }

  // 处理"不得少于"类型
  if (requirement.includes('不得少于')) {
    const minMatch = requirement.match(/不得少于\s*(\d+\.?\d*)/);
    if (minMatch) {
      limitValue = parseFloat(minMatch[1]);
      const isPass = resultValue >= limitValue;
      return isPass ? '符合规定' : '不符合规定';
    }
  }

  // 特殊处理常见项目
  if (['水分', '总灰分', '酸不溶性灰分', '杂质'].includes(item.name)) {
    const numMatch = requirement.match(/(\d+\.?\d*)/);
    if (numMatch) {
      limitValue = parseFloat(numMatch[1]);
      const isPass = resultValue <= limitValue;
      return isPass ? '符合规定' : '不符合规定';
    }
  }

  // 恢复默认判定逻辑
  if (['性状', '鉴别'].includes(item.name)) {
    return result ? '符合规定' : '待判定';
  }

  // 对于其他项目，如果有结果但无法解析限量要求，也判定为符合规定
  return result ? '符合规定' : '待判定';
}

// 获取所有检验记录
exports.getAllInspections = async (req, res) => {
  try {
    const { herbName, supplier, year, page = 1, limit = 20 } = req.query;

    const query = {};
    
    if (herbName) query.herbName = herbName;
    if (supplier) query.supplier = supplier;
    if (year) {
      const startDate = new Date(`${year}-01-01`);
      const endDate = new Date(`${year}-12-31T23:59:59`);
      query.inspectionDate = { $gte: startDate, $lte: endDate };
    }

    const inspections = await Inspection.find(query)
      .sort({ inspectionDate: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .populate('createdBy', 'username name role');

    const total = await Inspection.countDocuments(query);

    res.status(200).json({
      status: 'success',
      results: inspections.length,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit),
      data: {
        inspections
      }
    });
  } catch (error) {
    console.error('获取检验记录失败:', error);
    res.status(500).json({
      status: 'error',
      message: '服务器错误，请稍后重试'
    });
  }
};

// 获取单个检验记录
exports.getInspection = async (req, res) => {
  try {
    const inspection = await Inspection.findById(req.params.id)
      .populate('createdBy', 'username name role');

    if (!inspection) {
      return res.status(404).json({
        status: 'error',
        message: '检验记录不存在'
      });
    }

    res.status(200).json({
      status: 'success',
      data: {
        inspection
      }
    });
  } catch (error) {
    console.error('获取检验记录详情失败:', error);
    res.status(500).json({
      status: 'error',
      message: '服务器错误，请稍后重试'
    });
  }
};

// 创建检验记录
exports.createInspection = async (req, res) => {
  try {
    const {
      herbName,
      supplier,
      batchNumber,
      inspectionDate,
      inspector,
      detectionItems,
      needPesticideTest,
      pesticideReportDate
    } = req.body;

    // 验证输入
    if (!herbName || !supplier || !batchNumber || !inspectionDate || !inspector || !detectionItems) {
      return res.status(400).json({
        status: 'error',
        message: '必填字段不能为空'
      });
    }

    // 检查药材是否存在
    const herb = await Herb.findOne({ name: herbName });
    if (!herb) {
      return res.status(400).json({
        status: 'error',
        message: '药材品种不存在'
      });
    }

    // 自动判定每个检测项目的结果
    const processedDetectionItems = detectionItems.map(item => {
      const judgment = autoJudgeResult(item);
      return {
        ...item,
        judgment
      };
    });

    // 计算总体判定
    let overallJudgment = '符合规定';
    for (const item of processedDetectionItems) {
      if (item.judgment === '不符合规定') {
        overallJudgment = '不符合规定';
        break;
      }
      if (item.judgment === '待判定') {
        overallJudgment = '待判定';
      }
    }

    // 创建检验记录
    const newInspection = await Inspection.create({
      herbName,
      supplier,
      batchNumber,
      inspectionDate: new Date(inspectionDate),
      inspector,
      detectionItems: processedDetectionItems,
      needPesticideTest: needPesticideTest || false,
      pesticideReportDate: pesticideReportDate ? new Date(pesticideReportDate) : null,
      overallJudgment,
      createdBy: req.user.id
    });

    res.status(201).json({
      status: 'success',
      message: '检验记录创建成功',
      data: {
        inspection: newInspection
      }
    });
  } catch (error) {
    console.error('创建检验记录失败:', error);
    res.status(500).json({
      status: 'error',
      message: '服务器错误，请稍后重试'
    });
  }
};

// 更新检验记录
exports.updateInspection = async (req, res) => {
  try {
    const {
      herbName,
      supplier,
      batchNumber,
      inspectionDate,
      inspector,
      detectionItems,
      needPesticideTest,
      pesticideReportDate
    } = req.body;

    // 验证输入
    if (!herbName || !supplier || !batchNumber || !inspectionDate || !inspector || !detectionItems) {
      return res.status(400).json({
        status: 'error',
        message: '必填字段不能为空'
      });
    }

    // 检查记录是否存在
    const inspection = await Inspection.findById(req.params.id);
    if (!inspection) {
      return res.status(404).json({
        status: 'error',
        message: '检验记录不存在'
      });
    }

    // 检查是否已审核
    if (inspection.reviewed) {
      return res.status(400).json({
        status: 'error',
        message: '已审核的记录不能修改'
      });
    }

    // 检查药材是否存在
    const herb = await Herb.findOne({ name: herbName });
    if (!herb) {
      return res.status(400).json({
        status: 'error',
        message: '药材品种不存在'
      });
    }

    // 自动判定每个检测项目的结果
    const processedDetectionItems = detectionItems.map(item => {
      const judgment = autoJudgeResult(item);
      return {
        ...item,
        judgment
      };
    });

    // 计算总体判定
    let overallJudgment = '符合规定';
    for (const item of processedDetectionItems) {
      if (item.judgment === '不符合规定') {
        overallJudgment = '不符合规定';
        break;
      }
      if (item.judgment === '待判定') {
        overallJudgment = '待判定';
      }
    }

    // 更新检验记录
    const updatedInspection = await Inspection.findByIdAndUpdate(
      req.params.id,
      {
        herbName,
        supplier,
        batchNumber,
        inspectionDate: new Date(inspectionDate),
        inspector,
        detectionItems: processedDetectionItems,
        needPesticideTest: needPesticideTest || false,
        pesticideReportDate: pesticideReportDate ? new Date(pesticideReportDate) : null,
        overallJudgment,
        updatedAt: Date.now()
      },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      status: 'success',
      message: '检验记录更新成功',
      data: {
        inspection: updatedInspection
      }
    });
  } catch (error) {
    console.error('更新检验记录失败:', error);
    res.status(500).json({
      status: 'error',
      message: '服务器错误，请稍后重试'
    });
  }
};

// 删除检验记录
exports.deleteInspection = async (req, res) => {
  try {
    const inspection = await Inspection.findById(req.params.id);
    
    if (!inspection) {
      return res.status(404).json({
        status: 'error',
        message: '检验记录不存在'
      });
    }

    // 检查是否已审核
    if (inspection.reviewed) {
      return res.status(400).json({
        status: 'error',
        message: '已审核的记录不能删除'
      });
    }

    await Inspection.findByIdAndDelete(req.params.id);

    res.status(200).json({
      status: 'success',
      message: '检验记录删除成功'
    });
  } catch (error) {
    console.error('删除检验记录失败:', error);
    res.status(500).json({
      status: 'error',
      message: '服务器错误，请稍后重试'
    });
  }
};

// 审核检验记录
exports.reviewInspection = async (req, res) => {
  try {
    const { approved } = req.body;

    // 验证输入
    if (approved === undefined) {
      return res.status(400).json({
        status: 'error',
        message: '审核结果不能为空'
      });
    }

    // 检查记录是否存在
    const inspection = await Inspection.findById(req.params.id);
    if (!inspection) {
      return res.status(404).json({
        status: 'error',
        message: '检验记录不存在'
      });
    }

    // 检查是否已审核
    if (inspection.reviewed) {
      return res.status(400).json({
        status: 'error',
        message: '该记录已经审核过了'
      });
    }

    // 更新审核状态
    const updatedInspection = await Inspection.findByIdAndUpdate(
      req.params.id,
      {
        reviewed: true,
        reviewer: req.user.name,
        reviewDate: Date.now(),
        overallJudgment: approved ? inspection.overallJudgment : '不符合规定',
        updatedAt: Date.now()
      },
      { new: true }
    );

    res.status(200).json({
      status: 'success',
      message: approved ? '审核通过' : '审核不通过',
      data: {
        inspection: updatedInspection
      }
    });
  } catch (error) {
    console.error('审核检验记录失败:', error);
    res.status(500).json({
      status: 'error',
      message: '服务器错误，请稍后重试'
    });
  }
};

// 获取统计数据
exports.getStatistics = async (req, res) => {
  try {
    const { year } = req.query;

    const query = {};
    if (year) {
      const startDate = new Date(`${year}-01-01`);
      const endDate = new Date(`${year}-12-31T23:59:59`);
      query.inspectionDate = { $gte: startDate, $lte: endDate };
    }

    // 统计总数
    const total = await Inspection.countDocuments(query);
    
    // 统计各状态数量
    const stats = await Inspection.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$overallJudgment',
          count: { $sum: 1 }
        }
      }
    ]);

    // 统计各药材数量
    const herbStats = await Inspection.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$herbName',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    res.status(200).json({
      status: 'success',
      data: {
        total,
        statusStats: stats.reduce((acc, curr) => {
          acc[curr._id] = curr.count;
          return acc;
        }, {}),
        herbStats
      }
    });
  } catch (error) {
    console.error('获取统计数据失败:', error);
    res.status(500).json({
      status: 'error',
      message: '服务器错误，请稍后重试'
    });
  }
};