const mongoose = require('mongoose');
require('dotenv').config();

const clearCache = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("CONNECTED TO MONGODB");
        
        const RoadmapBank = mongoose.connection.collection('roadmapbanks');
        const roadmapResult = await RoadmapBank.deleteMany({});
        console.log(`DELETED ${roadmapResult.deletedCount} CACHED ROADMAPS`);

        const QuestionBank = mongoose.connection.collection('questionbanks');
        const questionResult = await QuestionBank.deleteMany({});
        console.log(`DELETED ${questionResult.deletedCount} CACHED QUESTION BANKS`);
        
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

clearCache();
