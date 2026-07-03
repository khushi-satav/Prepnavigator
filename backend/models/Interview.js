const mongoose = require('mongoose');

const interviewSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    role: { type: String, required: true }, // e.g., MERN Developer
    level: { type: String, enum: ['Junior', 'Mid', 'Senior'], default: 'Junior' },
    questions: [{
        question: String,
        userAnswer: String,
        aiFeedback: String,
        score: Number
    }],
    overallStats: {
        totalScore: Number,
        maxScore: Number,
        confidenceLevel: String,
        overallRating: String,
        summary: String,
        strengths: [String],
        improvementAreas: [String],
        questionBreakdown: [{
            question: String,
            userAnswer: String,
            score: Number,
            remark: String
        }],
        finalVerdict: String,
        suggestedTopics: [String]
    },
    status: { type: String, enum: ['ongoing', 'completed'], default: 'ongoing' },
    resumeContext: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Interview', interviewSchema);