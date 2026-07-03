const { GoogleGenerativeAI } = require("@google/generative-ai");
const Memory = require('../models/Memory');
const mongoose = require('mongoose');

// Naya instance setup karo
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const generateEmbedding = async (text) => {
    try {
        // v1beta aksar embedding ke liye zyada stable hota hai region-wise
        const model = genAI.getGenerativeModel({ model: "text-embedding-004" });

        const result = await model.embedContent(text);
        return result.embedding.values;
    } catch (error) {
        console.error("Embedding Error:", error.message);
        // Agar embedding fail ho jaye, toh hum null bhejenge taki app crash na ho
        return null;
    }
};

const searchPastMemories = async (userId, currentTopicOrWeakness) => {
    try {
        const queryVector = await generateEmbedding(currentTopicOrWeakness);
        if (!queryVector) return ""; // Agar vector nahi bana toh search skip karo

        const memories = await Memory.aggregate([
            {
                "$vectorSearch": {
                    "index": "vector_index",
                    "path": "embedding",
                    "queryVector": queryVector,
                    "numCandidates": 10,
                    "limit": 3
                }
            },
            { $match: { userId: new mongoose.Types.ObjectId(userId) } }
        ]);

        return memories.map(m => m.text).join(". ");
    } catch (error) {
        console.error("Search Error:", error.message);
        return "";
    }
};

module.exports = { generateEmbedding, searchPastMemories };