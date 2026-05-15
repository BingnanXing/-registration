const express = require('express');
const router = express.Router();
const inspectionController = require('../controllers/inspectionController');
const authMiddleware = require('../middleware/authMiddleware');

// 获取所有检验记录
router.get('/', authMiddleware.protect, inspectionController.getAllInspections);

// 获取单个检验记录
router.get('/:id', authMiddleware.protect, inspectionController.getInspection);

// 创建检验记录（检验员和管理员）
router.post('/', 
  authMiddleware.protect, 
  authMiddleware.restrictTo('inspector', 'admin'), 
  inspectionController.createInspection
);

// 更新检验记录（检验员和管理员）
router.put('/:id', 
  authMiddleware.protect, 
  authMiddleware.restrictTo('inspector', 'admin'), 
  inspectionController.updateInspection
);

// 删除检验记录（检验员和管理员）
router.delete('/:id', 
  authMiddleware.protect, 
  authMiddleware.restrictTo('inspector', 'admin'), 
  inspectionController.deleteInspection
);

// 审核检验记录（审核员和管理员）
router.put('/:id/review', 
  authMiddleware.protect, 
  authMiddleware.restrictTo('reviewer', 'admin'), 
  inspectionController.reviewInspection
);

// 获取统计数据
router.get('/statistics/summary', 
  authMiddleware.protect, 
  inspectionController.getStatistics
);

module.exports = router;