require('dotenv').config();

async function checkAvailableModels() {
    const apiKey = process.env.GEMINI_API_KEY;
    // Hum seedha Google ki models list API ko call karenge
    const url = `https://generativelanguage.googleapis.com/v1/models?key=${apiKey}`;

    try {
        const response = await fetch(url);
        const data = await response.json();

        if (data.error) {
            console.error("❌ API Error:", data.error.message);
            return;
        }

        console.log("--- Available Models for your Key ---");

        // Filter models that support generation and embedding
        data.models.forEach(model => {
            const methods = model.supportedGenerationMethods.join(", ");
            const status = model.name.includes('flash') ? "⚡ Recommended" : "";
            console.log(`🔹 Name: ${model.name} | Methods: [${methods}] ${status}`);
        });

    } catch (error) {
        console.error("❌ Connection Error:", error.message);
    }
}

checkAvailableModels();