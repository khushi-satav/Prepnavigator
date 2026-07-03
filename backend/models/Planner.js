const mongoose = require('mongoose');

const plannerSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: String, required: true }, // Format: YYYY-MM-DD
    tasks: [
        {
            text: { type: String, required: true },
            type: { type: String, enum: ['concept', 'practice', 'roadmap'], required: true },
            completed: { type: Boolean, default: false }
        }
    ]
}, { timestamps: true });

// Ensure a user can only have one planner document per day
plannerSchema.index({ userId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Planner', plannerSchema);
