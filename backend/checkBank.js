const mongoose = require('mongoose');
require('dotenv').config();
const RoadmapBank = require('./models/RoadmapBank');

async function checkBank() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        const roadmaps = await RoadmapBank.find({}, 'topic title');
        console.log('Existing Roadmaps in Bank:');
        console.log(JSON.stringify(roadmaps, null, 2));
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

checkBank();
