const express = require('express');
const router = express.Router();
const { generateRoadmap, getHistory, askTutor, updateNodeStatus, addCustomNode, deleteNode, generateMiniQuiz } = require('../controllers/roadmapController');
const { protect } = require('../middleware/authMiddleware'); // Middleware import kiya

// Ab ye route 'protected' hai, bina token ke kaam nahi karega
router.post('/generate', protect, generateRoadmap);
router.get('/history', protect, getHistory);
router.post('/ask-tutor', protect, askTutor);

// Interactive node features
router.put('/:roadmapId/node/:nodeId', protect, updateNodeStatus);
router.post('/:roadmapId/node', protect, addCustomNode);
router.delete('/:roadmapId/node/:nodeId', protect, deleteNode);
router.post('/mini-quiz', protect, generateMiniQuiz);

module.exports = router;