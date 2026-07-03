const mongoose = require('mongoose');

const RoadmapSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    topic: { type: String, required: true },
    title: { type: String, required: true },
    nodes: [
        {
            id: { type: String },
            label: { type: String },
            description: { type: String },
            status: { type: String, default: 'pending' },
            resources: [
                {
                    name: String,
                    url: String
                }
            ]
        }
    ],
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Roadmap', RoadmapSchema);
