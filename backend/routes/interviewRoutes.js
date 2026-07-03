const express = require('express');
const router = express.Router();
const multer = require('multer');
const {
    startInterview,
    startInterviewWithResume, // Naya controller function
    submitAnswer,
    getFinalResult,
    getUserInterviews
} = require('../controllers/interviewController');
const { protect } = require('../middleware/authMiddleware');

// Multer setup: File ko memory mein temporarily store karne ke liye
const upload = multer({
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter(req, file, cb) {
        if (!file.originalname.match(/\.(pdf)$/)) {
            return cb(new Error('Please upload a PDF file'));
        }
        cb(undefined, true);
    }
});

// 1. Simple Interview Start (Bina resume ke)
router.post('/start', protect, startInterview);

// 2. Resume-based Interview Start (Isme 'resume' key se file bhejna)
router.post('/start-with-resume', protect, upload.single('resume'), startInterviewWithResume);

// 3. Answer submit karna (Har question ke baad)
router.post('/submit', protect, submitAnswer);

// 4. Final Result mangwana (Interview khatam hone par)
router.get('/result/:interviewId', protect, getFinalResult);

// 5. Get User History
router.get('/history', protect, getUserInterviews);

module.exports = router;