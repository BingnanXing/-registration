const express = require('express');
const router = express.Router();
const herbController = require('../controllers/herbController');
const authMiddleware = require('../middleware/authMiddleware');

// 获取所有药材
router.get('/', authMiddleware.protect, herbController.getAllHerbs);

// 获取单个药材
router.get('/:name', authMiddleware.protect, herbController.getHerb);

// 创建药材（仅管理员）
router.post('/', 
  authMiddleware.protect, 
  authMiddleware.restrictTo('admin'), 
  herbController.createHerb
);

// 更新药材（仅管理员）
router.put('/:name', 
  authMiddleware.protect, 
  authMiddleware.restrictTo('admin'), 
  herbController.updateHerb
);

// 删除药材（仅管理员）
router.delete('/:name', 
  authMiddleware.protect, 
  authMiddleware.restrictTo('admin'), 
  herbController.deleteHerb
);

// 批量导入药材（仅管理员）
router.post('/batch-import', 
  authMiddleware.protect, 
  authMiddleware.restrictTo('admin'), 
  herbController.batchImportHerbs
);

module.exports = router;