const Interview = require('../models/Interview');
const { getNextApiKey } = require('../utils/apiSelector');

let pdfParser;
try {
    const rawParser = require('pdf-parse');
    if (rawParser.PDFParse) {
        pdfParser = async (buffer) => {
            const parser = new rawParser.PDFParse({ data: buffer });
            const result = await parser.getText();
            await parser.destroy();
            return { text: result.text };
        };
    } else if (typeof rawParser === 'function') {
        pdfParser = rawParser;
    } else if (rawParser.default && typeof rawParser.default === 'function') {
        pdfParser = rawParser.default;
    }
} catch (e) {
    console.error("❌ Critical: pdf-parse module not found or failed to load.", e);
}

console.log("PDF Parser Loaded:", typeof pdfParser === 'function' ? "✅ YES" : "❌ NO");

// Helper function for Retry logic with API Key Rotation
const callGeminiWithRetry = async (prompt, maxRetries = 3) => {
    let delay = 1000;
    for (let i = 0; i < maxRetries; i++) {
        const apiKey = getNextApiKey();
        const model = i === 0 ? 'gemini-2.5-flash' : 'gemini-3.1-flash-lite';
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
        
        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
            });

            const result = await response.json();
            if (response.ok) return result;

            if (response.status === 429 && i < maxRetries - 1) {
                console.warn(`⚠️ Quota Exceeded for ${model}. Retrying with fallback...`);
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
            console.warn(`⚠️ Network/API Error on attempt ${i + 1}. Retrying with NEXT key...`);
            await new Promise(r => setTimeout(r, 500));
        }
    }
};

// 1. Resume-based Interview Start
exports.startInterviewWithResume = async (req, res) => {
    try {
        const { role, level } = req.body;

        if (!req.file) {
            return res.status(400).json({ success: false, message: "Bhai, resume upload karo!" });
        }

        if (!role) {
            return res.status(400).json({ success: false, message: "Please provide the 'role' field!" });
        }

        let resumeText = "Experienced developer with skills in React, Node.js, and MongoDB."; // Default fallback text
        
        try {
            if (typeof pdfParser === 'function') {
                const pdfData = await pdfParser(req.file.buffer);
                resumeText = pdfData.text || resumeText;
            } else {
                console.warn("⚠️ pdf-parse is not available. Using fallback resume context.");
            }
        } catch (pdfErr) {
            console.error("PDF Parsing Error:", pdfErr.message);
        }

        const prompt = `You are a friendly technical interviewer conducting a voice interview.
        Candidate Resume: "${resumeText}"
        Role: "${role}"
        Level: "${level}"
        
        Ask ONE short, clear technical question based on either a key PROJECT or a specific TECHNICAL SKILL mentioned in the resume.
        (The overall interview goal is a mix of project-based questions, resume-skill questions, and core technical concepts).
        STRICT RULES:
        - Maximum 2 sentences. No sub-questions. No multi-part questions.
        - Keep the language SIMPLE, easy, and beginner-friendly. Avoid over-complicating.
        - Keep it conversational, as if speaking out loud.
        - No bullet points, no numbering.
        Return ONLY a JSON object: { "question": "...", "extractedSkills": ["..."] }`;

        const result = await callGeminiWithRetry(prompt);
        
        let aiData;
        if (!result || !result.candidates || !result.candidates[0]) {
            console.warn("AI Interview Start Failed, using fallback question.");
            aiData = {
                question: "Thanks for uploading your resume. To start, could you please introduce yourself and tell me about your most significant technical project?",
                extractedSkills: ["Self Introduction", "Project Overview"]
            };
        } else {
            const rawText = result.candidates[0].content.parts[0].text;
            const start = rawText.indexOf('{');
            const end = rawText.lastIndexOf('}');
            if (start === -1 || end === -1) throw new Error("AI returned invalid data format");
            aiData = JSON.parse(rawText.substring(start, end + 1));
        }

        const newInterview = await Interview.create({
            userId: req.user.id,
            role,
            level,
            resumeContext: resumeText,
            questions: [{ question: aiData.question }]
        });

        res.status(201).json({
            success: true,
            interviewId: newInterview._id,
            question: aiData.question,
            detectedSkills: aiData.extractedSkills
        });

    } catch (error) {
        console.error("Resume Start Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// 2. Answer Submit & Next Question
exports.submitAnswer = async (req, res) => {
    try {
        const { interviewId, answer, confidence } = req.body;
        const interview = await Interview.findById(interviewId);

        if (!interview) return res.status(404).json({ message: "Interview not found" });

        const currentQuestion = interview.questions[interview.questions.length - 1].question;
        const finalAnswer = answer && answer.trim().length > 0 ? answer : "No verbal answer provided.";

        const prompt = `You are a friendly technical interviewer conducting a voice interview.
        Context (Resume): "${interview.resumeContext || 'Technical Role'}"
        Current Question: "${currentQuestion}"
        User's Answer: "${finalAnswer}"
        User's Confidence Level (detected via camera/voice): ${confidence || 85}%
        
        Give brief feedback (1 sentence only) and ask the NEXT follow-up question.
        If confidence is low (below 75%), add a supportive encouraging phrase in the feedback.
        
        QUESTION MIX STRATEGY:
        - Total interview length: 6 questions.
        - 2 questions should focus on PROJECTS mentioned in the resume.
        - 2 questions should focus on specific TECHNICAL SKILLS listed in the resume.
        - 2 questions should focus on general DOMAIN concepts for the role "${interview.role}".
        - Current question number: ${interview.questions.length + 1}.
        - If the user has already answered 6 questions, return "COMPLETED" as nextQuestion.
        
        STRICT RULES for nextQuestion:
        - Maximum 2 sentences. No sub-questions. No multi-part questions.
        - USE VERY SIMPLE LANGUAGE.
        Return ONLY JSON: 
        { "feedback": "One sentence feedback.", "score": 1-10, "nextQuestion": "..." }`;

        const result = await callGeminiWithRetry(prompt);
        let aiResponse;
        
        if (!result || !result.candidates || !result.candidates[0]) {
            aiResponse = {
                feedback: "That sounds interesting. Could you go into more detail about how you handled the technical challenges in that situation?",
                score: 7,
                nextQuestion: interview.questions.length >= 6 ? "COMPLETED" : "Can you explain the architecture or the main stack you used for your most recent project?"
            };
        } else {
            const rawText = result.candidates[0].content.parts[0].text;
            const start = rawText.indexOf('{');
            const end = rawText.lastIndexOf('}');
            if (start === -1 || end === -1) throw new Error("AI returned invalid evaluation format");
            aiResponse = JSON.parse(rawText.substring(start, end + 1));
        }

        interview.questions[interview.questions.length - 1].userAnswer = finalAnswer;
        interview.questions[interview.questions.length - 1].aiFeedback = aiResponse.feedback;
        interview.questions[interview.questions.length - 1].score = aiResponse.score;
        interview.questions[interview.questions.length - 1].confidence = confidence || 85;

        if (aiResponse.nextQuestion === "COMPLETED" || interview.questions.length >= 6) {
            interview.status = 'completed';
            await interview.save();
            return res.json({ success: true, status: "completed", message: "Interview Finished!" });
        }

        interview.questions.push({ question: aiResponse.nextQuestion });
        await interview.save();

        res.json({
            success: true,
            feedback: aiResponse.feedback,
            nextQuestion: aiResponse.nextQuestion
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 3. Final Report Generation
exports.getFinalResult = async (req, res) => {
    try {
        const { interviewId } = req.params;
        const interview = await Interview.findById(interviewId);

        if (!interview || interview.status !== 'completed') {
            return res.status(400).json({ message: "Interview not finished yet" });
        }

        const prompt = `You are a senior technical interviewer and body language expert. Analyze this full interview session in detail:
        Questions & Confidence Data: ${JSON.stringify(interview.questions)}
        
        Provide a comprehensive performance report. 
        You MUST analyze the 'confidence' scores provided for each answer (which represent body language, eye contact, and vocal stability detected via camera).
        
        Provide specific advice on:
        1. Technical Accuracy (based on answers).
        2. Body Language & Confidence (based on confidence scores).
        3. Vocal Clarity.
        
        Return ONLY JSON:
        {
          "totalScore": 0-70,
          "maxScore": 70,
          "confidenceLevel": "High/Medium/Low",
          "overallRating": "Excellent/Good/Average/Needs Improvement",
          "summary": "A detailed 4-6 sentence overall summary including specific technical AND body language improvement advice.",
          "bodyLanguageFeedback": "A dedicated 2-3 sentence analysis of their facial expressions, eye contact, and confidence detected via camera.",
          "strengths": ["At least 3 specific strengths"],
          "improvementAreas": ["3 specific areas (including at least one body language tip)"],
          "questionBreakdown": [
            { "question": "short version", "userAnswer": "candidate answer", "score": 1-10, "remark": "detailed feedback" }
          ],
          "finalVerdict": "A 2-3 sentence hiring recommendation.",
          "suggestedTopics": ["topic 1", "topic 2", "topic 3"]
        }`;

        const result = await callGeminiWithRetry(prompt);
        
        let finalReport;
        if (!result || !result.candidates || !result.candidates[0]) {
            console.warn("AI Report Generation Failed, using fallback report.");
            finalReport = {
                totalScore: 40,
                maxScore: 70,
                confidenceLevel: "Medium",
                overallRating: "Good",
                summary: "You completed the interview. Great job on answering the technical questions.",
                strengths: ["Communication", "Domain Knowledge"],
                improvementAreas: ["Project Details", "Confidence"],
                questionBreakdown: interview.questions.map(q => ({
                    question: q.question,
                    userAnswer: q.userAnswer,
                    score: q.score || 5,
                    remark: q.aiFeedback || "Good effort."
                })),
                finalVerdict: "The candidate shows potential and solid fundamentals. Recommended for a follow-up round.",
                suggestedTopics: ["Data Structures", "System Design"]
            };
        } else {
            const rawText = result.candidates[0].content.parts[0].text;
            const start = rawText.indexOf('{');
            const end = rawText.lastIndexOf('}');
            if (start === -1 || end === -1) throw new Error("AI failed to generate valid report JSON format");
            finalReport = JSON.parse(rawText.substring(start, end + 1));
        }

        interview.overallStats = finalReport;
        await interview.save();

        res.json({ success: true, report: interview.overallStats });
    } catch (error) {
        console.error("Final Report Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// Placeholder for basic start
exports.startInterview = async (req, res) => {
    res.status(501).json({ message: "Use start-with-resume instead for now." });
};

// 4. Get User Interview History
exports.getUserInterviews = async (req, res) => {
    try {
        const history = await Interview.find({ userId: req.user.id }).sort({ createdAt: -1 });
        res.json({ success: true, history });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};