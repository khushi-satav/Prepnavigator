const mongoose = require('mongoose');

const roadmapBankSchema = new mongoose.Schema({
    topic: { type: String, required: true, unique: true },
    title: String,
    nodes: [
        {
            id: String,
            label: String,
            description: String,
            resources: [
                {
                    name: String,
                    url: String
                }
            ]
        }
    ]
}, { timestamps: true });

module.exports = mongoose.model('RoadmapBank', roadmapBankSchema);
