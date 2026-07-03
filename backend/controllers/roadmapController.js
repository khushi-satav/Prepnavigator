const Roadmap = require('../models/Roadmap');
const RoadmapBank = require('../models/RoadmapBank');
const { getNextApiKey } = require('../utils/apiSelector');

// Helper function for Retry logic with API Key Rotation
const callGeminiWithRetry = async (prompt, maxRetries = 3) => {
    let delay = 1000;
    for (let i = 0; i < maxRetries; i++) {
        const apiKey = getNextApiKey();
        // Try 2.0 first, then fallback to 1.5 if i > 0
        const model = i === 0 ? 'gemini-2.0-flash' : 'gemini-3.1-flash-lite';
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
        
        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
            });

            const result = await response.json();

            if (response.ok) return result;

            // Handle Quota (429) specifically
            if (response.status === 429 && i < maxRetries - 1) {
                console.warn(`⚠️ Quota Exceeded for ${model}. Retrying with fallback model...`);
                continue;
            }

            if ((response.status === 429 || response.status === 400 || response.status === 500) && i < maxRetries - 1) {
                console.warn(`⚠️ Attempt ${i + 1} failed. Retrying with NEXT key in ${delay/1000}s...`);
                await new Promise(r => setTimeout(r, delay));
                delay *= 1.5;
                continue;
            }

            throw new Error(result.error?.message || "AI Request Failed");
        } catch (err) {
            if (i === maxRetries - 1) throw err;
            console.warn(`⚠️ Network Error on attempt ${i + 1}. Retrying with NEXT key...`);
            await new Promise(r => setTimeout(r, 500));
        }
    }
};

exports.generateRoadmap = async (req, res) => {
    const { topic } = req.body;
    try {
        if (!topic) return res.status(400).json({ success: false, message: "Topic is required" });
        
        // Step A: Check if roadmap already exists in bank
        const existingBank = await RoadmapBank.findOne({ topic });
        if (existingBank) {
            console.log(`✅ Found cached roadmap for: ${topic}`);
            const newRoadmap = await Roadmap.create({
                userId: req.user.id,
                topic: topic,
                title: existingBank.title,
                nodes: existingBank.nodes
            });
            return res.status(201).json({ success: true, data: newRoadmap });
        }

        // Step B: Call Gemini
        console.log(`🤖 Generating new roadmap for: ${topic}`);
        const prompt = `You are an Expert Career Coach and Technical Architect.
        Generate a highly structured learning roadmap for: ${topic}.
        
        STRICT RULES FOR RESOURCES:
        1. EVERY SINGLE resource must be a YouTube video or playlist link.
        2. NO documentation links (like scikit-learn.org, pandas.pydata.org).
        3. NO Coursera, Udemy, or Kaggle links.
        4. NO FreeCodeCamp links (they are currently broken).
        5. USE ONLY THE VERIFIED LINKS BELOW WHEN RELEVANT.
        
        PHASES & STEPS:
        - Divide into Phase 1: Foundation, Phase 2: Intermediate, Phase 3: Advanced.
        - Total 8-10 logical steps.
        
        VERIFIED YOUTUBE LINKS (Use these EXACTLY if the topic matches):
        * HTML: https://youtu.be/HcOc7P5BMi4 (Apna College)
        * CSS: https://youtu.be/ESnrn1kAD4E (Apna College)
        * JavaScript: https://youtu.be/VlPiVmYuoqw (CodeWithHarry)
        * React JS: https://youtu.be/bMknfKXIFA8 (Chai aur Code)
        * Node JS: https://youtu.be/7fjOw8ApZ1w (Chai aur Code)
        * MongoDB: https://youtu.be/6S0itX_SST8 (CodeWithHarry)
        * Python: https://youtu.be/aqvDTCpNRek (CodeWithHarry)
        * SQL: https://youtu.be/HXV3zeQKqGY (CodeWithHarry)
        * Data Science / ML (Full): https://youtu.be/GwIo3gDZCVQ (CampusX)
        * NumPy: https://youtu.be/QUT1VHiLmmI (Codebasics)
        * Pandas: https://youtu.be/ZyhVh-qRZPA (Codebasics)
        * Scikit-Learn: https://youtu.be/pqNCD_5r0IU (Codebasics)
        * Statistics: https://youtu.be/1T90Y66uSls (Krish Naik)
        * Deep Learning: https://youtu.be/9vUvHIn2v-8 (Krish Naik)
        * TensorFlow: https://youtu.be/t6VvU_JAtY4 (Krish Naik)
        * PyTorch: https://youtu.be/GIsg-ZUy0MY (Aladdin Persson)
        * Docker: https://youtu.be/3c-iBn73dDE (Abhishek Veeramalla)
        * Kubernetes: https://youtu.be/S_O_L_k8vS4 (Abhishek Veeramalla)
        * Figma/UI/UX: https://youtu.be/FTFaQWZBqQ8 (Ansh Mehra)
        * DSA: https://youtu.be/rZ41y93P2Qo (Love Babbar)
        
        FOR ANY OTHER TOPIC:
        If a topic doesn't match the above, generate a YouTube Search link:
        "url": "https://www.youtube.com/results?search_query=[topic_name]+tutorial"
        
        Return ONLY a JSON object: 
        { 
          "title": "Roadmap for ${topic}", 
          "nodes": [
            { 
              "id": "1", 
              "label": "Step Title", 
              "description": "Short explanation.",
              "resources": [
                { "name": "Watch on YouTube", "url": "YOUTUBE_URL" }
              ]
            }
          ] 
        }`;

        const result = await callGeminiWithRetry(prompt);

        if (!result.candidates || !result.candidates[0]) {
            throw new Error("AI failed to generate roadmap. Quota exceeded.");
        }

        const aiText = result.candidates[0].content.parts[0].text;
        const jsonMatch = aiText.match(/\{[\s\S]*\}/);
        if (!jsonMatch) throw new Error("AI returned invalid roadmap format");
        const data = JSON.parse(jsonMatch[0]);

        // Filter out unwanted links
        data.nodes = data.nodes.map(node => ({
            ...node,
            resources: (node.resources || []).filter(res => {
                const isFCC = res.url.toLowerCase().includes('freecodecamp');
                const isYouTube = res.url.toLowerCase().includes('youtube.com') || res.url.toLowerCase().includes('youtu.be');
                return !isFCC && isYouTube;
            })
        }));

        // Step C: Save to RoadmapBank for future users (Upsert to avoid dup key)
        await RoadmapBank.findOneAndUpdate(
            { topic },
            { topic, title: data.title, nodes: data.nodes },
            { upsert: true, new: true }
        ).catch(err => console.error("Roadmap Cache Error:", err.message));

        // Create the current user's roadmap
        const newRoadmap = await Roadmap.create({
            userId: req.user.id,
            topic: topic,
            title: data.title,
            nodes: data.nodes
        });

        res.status(201).json({ success: true, data: newRoadmap });

    } catch (error) {
        console.error("Backend Error:", error.message);
        res.status(500).json({ success: false, message: "Server Error: " + error.message });
    }
};

exports.askTutor = async (req, res) => {
    const { topic, question } = req.body;
    try {
        if (!topic || !question) return res.status(400).json({ success: false, message: "Topic and question are required" });

        console.log(`🤖 AI Tutor: Answering question about ${topic}`);
        const prompt = `You are a Senior Technical Mentor.
        Topic: ${topic}
        User Question: ${question}
        
        Provide a concise, helpful, and technically accurate explanation in 3-4 sentences. Use clear examples if necessary.`;

        const result = await callGeminiWithRetry(prompt);

        if (!result.candidates || !result.candidates[0]) {
            throw new Error("AI failed to answer. Quota exceeded.");
        }

        const answer = result.candidates[0].content.parts[0].text;
        res.json({ success: true, answer });

    } catch (error) {
        console.error("AI Tutor Error:", error.message);
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getHistory = async (req, res) => {
    try {
        const history = await Roadmap.find({ userId: req.user.id }).sort({ createdAt: -1 });
        res.json({ success: true, history });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// 4. Update Node Status
exports.updateNodeStatus = async (req, res) => {
    const { roadmapId, nodeId } = req.params;
    const { status } = req.body;
    try {
        const roadmap = await Roadmap.findOne({ _id: roadmapId, userId: req.user.id });
        if (!roadmap) return res.status(404).json({ success: false, message: "Roadmap not found" });

        const node = roadmap.nodes.find(n => n.id === nodeId);
        if (!node) return res.status(404).json({ success: false, message: "Node not found" });

        node.status = status;
        await roadmap.save();

        res.json({ success: true, message: "Node status updated successfully", data: roadmap });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// 5. Add Custom Node
exports.addCustomNode = async (req, res) => {
    const { roadmapId } = req.params;
    const { label, description, resources } = req.body;
    try {
        const roadmap = await Roadmap.findOne({ _id: roadmapId, userId: req.user.id });
        if (!roadmap) return res.status(404).json({ success: false, message: "Roadmap not found" });

        const newNodeId = String(Date.now());
        roadmap.nodes.push({
            id: newNodeId,
            label,
            description,
            status: 'pending',
            resources: resources || []
        });

        await roadmap.save();
        res.json({ success: true, message: "Custom node added successfully", data: roadmap });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// 6. Delete Node
exports.deleteNode = async (req, res) => {
    const { roadmapId, nodeId } = req.params;
    try {
        const roadmap = await Roadmap.findOne({ _id: roadmapId, userId: req.user.id });
        if (!roadmap) return res.status(404).json({ success: false, message: "Roadmap not found" });

        roadmap.nodes = roadmap.nodes.filter(n => n.id !== nodeId);
        await roadmap.save();

        res.json({ success: true, message: "Node deleted successfully", data: roadmap });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// 7. Generate Mini Quiz for Node
exports.generateMiniQuiz = async (req, res) => {
    const { topic } = req.body;
    try {
        if (!topic) return res.status(400).json({ success: false, message: "Topic is required" });

        console.log(`🤖 Generating mini-quiz for topic: ${topic}`);
        const prompt = `You are an Aptitude and Technical Placement Trainer. Generate exactly 3 placement-level MCQ questions for the topic: ${topic}. Options should be challenging. Return raw JSON array of objects: [{ "question": "...", "options": ["Op1", "Op2", "Op3", "Op4"], "answer": "correct_option_text", "explanation": "detailed explanation of correct answer" }]`;

        const result = await callGeminiWithRetry(prompt);

        if (result && result.candidates && result.candidates[0]) {
            const rawContent = result.candidates[0].content.parts[0].text;
            const jsonMatch = rawContent.match(/\[[\s\S]*\]/);
            if (jsonMatch) {
                const questions = JSON.parse(jsonMatch[0]);
                return res.status(200).json({ success: true, questions });
            }
        }
        throw new Error("AI returned invalid format");
    } catch (error) {
        console.error("Mini Quiz error:", error.message);
        // Fallback static mini-quiz questions
        const fallbackQuestions = [
            {
                question: `What is a primary concept related to ${topic}?`,
                options: ["Fundamental Principle", "Non-related concept", "Outdated methodology", "None of the above"],
                answer: "Fundamental Principle",
                explanation: `Understanding the primary rules and concepts of ${topic} is key to mastering it.`
            },
            {
                question: `Which of the following is true for ${topic}?`,
                options: ["It is widely used in modern industry", "It has no practical usage", "It is only a theoretical concept", "It was deprecated in 1990"],
                answer: "It is widely used in modern industry",
                explanation: `${topic} is a standard topic extensively applied in engineering and recruitment assessments.`
            },
            {
                question: `What is the best way to practice ${topic}?`,
                options: ["Consistent solving and understanding explanations", "Memorizing answers", "Ignoring practice tests", "None of the above"],
                answer: "Consistent solving and understanding explanations",
                explanation: `Active self-assessment and looking at detailed solutions is the best way to master ${topic}.`
            }
        ];
        return res.status(200).json({ success: true, questions: fallbackQuestions, message: "Using fallback assessment questions due to AI rate limit." });
    }
};