const apiKeys = (process.env.GEMINI_API_KEY || '').split(',').map(key => key.trim()).filter(key => key !== '');
let keyCounter = 0;

/**
 * Returns the next Gemini API Key in a round-robin rotation.
 */
exports.getNextApiKey = () => {
    if (apiKeys.length === 0) {
        throw new Error("No Gemini API Keys found in .env file (GEMINI_API_KEY).");
    }

    const key = apiKeys[keyCounter % apiKeys.length];
    keyCounter++; 
    
    // Log the key partially for verification without leaking full key
    console.log(`🤖 Using API Key [${keyCounter % apiKeys.length}] : ${key.substring(0, 10)}...`);
    
    return key;
};
