const mongoose = require('mongoose');

const questionBankSchema = new mongoose.Schema({
    topic: { type: String, required: true, unique: true },
    questions: [
        {
            question: String,
            options: [String],
            answer: String,
            concept: String,
            explanation: String
        }
    ]
}, { timestamps: true });

module.exports = mongoose.model('QuestionBank', questionBankSchema);
