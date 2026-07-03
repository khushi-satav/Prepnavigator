require('dotenv').config();

async function listModels() {
    const apiKey = process.env.GEMINI_API_KEY;
    // Hum direct API ko list maangne ke liye call kar rahe hain
    const url = `https://generativelanguage.googleapis.com/v1/models?key=${apiKey}`;

    try {
        console.log("Checking available models for your API Key...");
        const response = await fetch(url);
        const data = await response.json();

        if (data.error) {
            console.log("❌ Error:", data.error.message);
            return;
        }

        console.log("\n--- YOUR AVAILABLE MODELS ---");
        data.models.forEach(model => {
            // Hum sirf wo models dekh rahe hain jo 'generateContent' support karte hain
            if (model.supportedGenerationMethods.includes("generateContent")) {
                console.log(`✅ Name: ${model.name}`);
                console.log(`   Methods: ${model.supportedGenerationMethods.join(", ")}`);
                console.log('---------------------------');
            }
        });
    } catch (err) {
        console.error("❌ Connection Failed:", err.message);
    }
}

listModels();