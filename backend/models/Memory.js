const mongoose = require('mongoose');

const memorySchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    text: { type: String, required: true },
    topic: String,
    concepts: [String]
}, { timestamps: true });

// Text index banate hain keywords search ke liye
memorySchema.index({ text: 'text' });

module.exports = mongoose.model('Memory', memorySchema);