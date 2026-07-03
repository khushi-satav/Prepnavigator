const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { protect } = require('../middleware/authMiddleware');

router.get('/analytics', protect, dashboardController.getDashboardAnalytics);
router.get('/stats', dashboardController.getSystemStats);
router.get('/notifications', protect, dashboardController.getNotifications);

router.get('/planner', protect, dashboardController.getDailyPlanner);
router.post('/planner/toggle', protect, dashboardController.togglePlannerTask);
router.post('/planner/regenerate', protect, dashboardController.regenerateDailyPlanner);

module.exports = router;