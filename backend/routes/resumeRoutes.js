const express = require('express');
const router = express.Router();
const { 
    optimizeResume, 
    roastResume, 
    autoWriteExperience, 
    calculateATSScore, 
    fetchGitHubProjects 
} = require('../controllers/resumeController');
const { protect } = require('../middleware/authMiddleware');

router.post('/optimize', protect, optimizeResume);
router.post('/roast', protect, roastResume);
router.post('/auto-write', protect, autoWriteExperience);
router.post('/ats-score', protect, calculateATSScore);
router.post('/github', protect, fetchGitHubProjects);

module.exports = router;
