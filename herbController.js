const Herb = require('../models/Herb');

// 获取所有药材
exports.getAllHerbs = async (req, res) => {
  try {
    const herbs = await Herb.find()
      .sort({ name: 1 })
      .select('name detectionItems');

    res.status(200).json({
      status: 'success',
      results: herbs.length,
      data: {
        herbs
      }
    });
  } catch (error) {
    console.error('获取药材列表失败:', error);
    res.status(500).json({
      status: 'error',
      message: '服务器错误，请稍后重试'
    });
  }
};

// 获取单个药材
exports.getHerb = async (req, res) => {
  try {
    const herb = await Herb.findOne({ name: req.params.name });
    
    if (!herb) {
      return res.status(404).json({
        status: 'error',
        message: '药材不存在'
      });
    }

    res.status(200).json({
      status: 'success',
      data: {
        herb
      }
    });
  } catch (error) {
    console.error('获取药材详情失败:', error);
    res.status(500).json({
      status: 'error',
      message: '服务器错误，请稍后重试'
    });
  }
};

// 创建药材
exports.createHerb = async (req, res) => {
  try {
    const { name, detectionItems } = req.body;

    // 验证输入
    if (!name || !detectionItems || detectionItems.length === 0) {
      return res.status(400).json({
        status: 'error',
        message: '药材名称和检测项目不能为空'
      });
    }

    // 检查药材是否已存在
    const existingHerb = await Herb.findOne({ name });
    if (existingHerb) {
      return res.status(400).json({
        status: 'error',
        message: '药材名称已存在'
      });
    }

    // 创建新药材
    const newHerb = await Herb.create({
      name,
      detectionItems
    });

    res.status(201).json({
      status: 'success',
      message: '药材创建成功',
      data: {
        herb: newHerb
      }
    });
  } catch (error) {
    console.error('创建药材失败:', error);
    res.status(500).json({
      status: 'error',
      message: '服务器错误，请稍后重试'
    });
  }
};

// 更新药材
exports.updateHerb = async (req, res) => {
  try {
    const { name, detectionItems } = req.body;

    // 验证输入
    if (!name || !detectionItems || detectionItems.length === 0) {
      return res.status(400).json({
        status: 'error',
        message: '药材名称和检测项目不能为空'
      });
    }

    // 检查是否更改了药材名称
    if (name !== req.params.name) {
      const existingHerb = await Herb.findOne({ name });
      if (existingHerb) {
        return res.status(400).json({
          status: 'error',
          message: '新的药材名称已存在'
        });
      }
    }

    // 更新药材
    const updatedHerb = await Herb.findOneAndUpdate(
      { name: req.params.name },
      { name, detectionItems, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );

    if (!updatedHerb) {
      return res.status(404).json({
        status: 'error',
        message: '药材不存在'
      });
    }

    res.status(200).json({
      status: 'success',
      message: '药材更新成功',
      data: {
        herb: updatedHerb
      }
    });
  } catch (error) {
    console.error('更新药材失败:', error);
    res.status(500).json({
      status: 'error',
      message: '服务器错误，请稍后重试'
    });
  }
};

// 删除药材
exports.deleteHerb = async (req, res) => {
  try {
    const deletedHerb = await Herb.findOneAndDelete({ name: req.params.name });
    
    if (!deletedHerb) {
      return res.status(404).json({
        status: 'error',
        message: '药材不存在'
      });
    }

    res.status(200).json({
      status: 'success',
      message: '药材删除成功'
    });
  } catch (error) {
    console.error('删除药材失败:', error);
    res.status(500).json({
      status: 'error',
      message: '服务器错误，请稍后重试'
    });
  }
};

// 批量导入药材
exports.batchImportHerbs = async (req, res) => {
  try {
    const herbsData = req.body;

    if (!Array.isArray(herbsData) || herbsData.length === 0) {
      return res.status(400).json({
        status: 'error',
        message: '导入数据不能为空'
      });
    }

    const results = {
      success: 0,
      failed: 0,
      errors: []
    };

    for (const herbData of herbsData) {
      try {
        // 验证数据格式
        if (!herbData.name || !herbData.detectionItems || !Array.isArray(herbData.detectionItems)) {
          throw new Error('数据格式错误');
        }

        // 检查是否已存在
        const existingHerb = await Herb.findOne({ name: herbData.name });
        if (existingHerb) {
          throw new Error('药材名称已存在');
        }

        // 创建药材
        await Herb.create(herbData);
        results.success++;
      } catch (error) {
        results.failed++;
        results.errors.push({
          name: herbData.name || '未知',
          error: error.message
        });
      }
    }

    res.status(200).json({
      status: 'success',
      message: `批量导入完成：成功 ${results.success} 条，失败 ${results.failed} 条`,
      data: results
    });
  } catch (error) {
    console.error('批量导入失败:', error);
    res.status(500).json({
      status: 'error',
      message: '服务器错误，请稍后重试'
    });
  }
};