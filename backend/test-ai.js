require('dotenv').config();
const { GoogleGenerativeAI } = require("@google/generative-ai");

async function listAllModels() {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1/models?key=${process.env.GEMINI_API_KEY}`);
        const data = await response.json();

        console.log("--- Available Models for your API Key ---");
        if (data.models) {
            data.models.forEach(m => {
                console.log(`✅ Model Name: ${m.name}`);
            });
        } else {
            console.log("❌ No models found in response:", data);
        }
    } catch (err) {
        console.error("Error fetching models:", err.message);
    }
}

listAllModels();