const express = require('express');
const router = express.Router();
const { generateQuiz, submitQuiz } = require('../controllers/quizController');
const { protect } = require('../middleware/authMiddleware');

// 1. Generate Quiz (AI based)
router.post('/generate', protect, generateQuiz);

// 2. Submit Quiz & Get Results
router.post('/submit', protect, submitQuiz);

module.exports = router;
