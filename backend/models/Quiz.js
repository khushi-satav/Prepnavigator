const mongoose = require('mongoose');

const quizSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    topic: { type: String, required: true }, // e.g., 'DBMS', 'OS', 'Verbal Ability'
    score: { type: Number, required: true },
    totalQuestions: { type: Number, default: 5 },
    performance: {
        weakConcepts: [String],
        strongConcepts: [String]
    },
    status: { type: String, default: 'completed' }
}, { timestamps: true });

module.exports = mongoose.model('Quiz', quizSchema);