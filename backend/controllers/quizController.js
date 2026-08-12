const Quiz = require('../models/Quiz');
const Memory = require('../models/Memory');
const QuestionBank = require('../models/QuestionBank');
const mongoose = require('mongoose');
const { getNextApiKey } = require('../utils/apiSelector');

const DEFAULT_QUESTIONS = [
    {
        question: "What does HTML stand for?",
        options: ["Hyper Text Markup Language", "High Tech Modern Language", "Hyperlink and Text Management", "Home Tool Markup Language"],
        answer: "Hyper Text Markup Language",
        concept: "Web Basics",
        explanation: "HTML stands for Hyper Text Markup Language. It is the standard markup language used to create structure for web pages."
    },
    {
        question: "Which data structure follows the LIFO (Last In, First Out) principle?",
        options: ["Queue", "Stack", "Linked List", "Tree"],
        answer: "Stack",
        concept: "Data Structures",
        explanation: "A Stack follows the LIFO (Last In, First Out) principle, where the last element added is the first one to be removed."
    },
    {
        question: "What is the output of '2' + 2 in JavaScript?",
        options: ["4", "22", "NaN", "Error"],
        answer: "22",
        concept: "JavaScript Basics",
        explanation: "In JavaScript, adding a string '2' and a number 2 triggers type coercion, converting the number to a string and concatenating them to get '22'."
    },
    {
        question: "Which of these is NOT a primary storage device?",
        options: ["RAM", "ROM", "Hard Disk", "Cache"],
        answer: "Hard Disk",
        concept: "Computer Hardware",
        explanation: "RAM, ROM, and Cache are primary storage devices, whereas a Hard Disk is a secondary storage device used for permanent data storage."
    },
    {
        question: "Which SQL command is used to fetch data from a database?",
        options: ["SELECT", "UPDATE", "INSERT", "DELETE"],
        answer: "SELECT",
        concept: "Database",
        explanation: "The SELECT command in SQL is used to query and retrieve data from database tables."
    }
];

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
 
            // If Rate Limited (429) or Quota Exceeded (400/500 with specific message)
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
 
// 1. GENERATE QUIZ (Prioritize AI, Fallback to DB)
exports.generateQuiz = async (req, res) => {
    const topic = req.body.topic;
    if (!topic) return res.status(400).json({ success: false, message: "Topic is required" });
 
    try {
        let prompt = `You are a Technical Interviewer. Generate 5 direct, single-sentence MCQ questions (max 20 words) for the topic: ${topic}. No scenarios. Return raw JSON array: [{ "question": "...", "options": ["Op1", "Op2", "Op3", "Op4"], "answer": "text", "concept": "text", "explanation": "detailed explanation of why the correct answer is correct and why other options are wrong" }]`;

        const isAptitude = /aptitude|reasoning|verbal|puzzle|math|quantitative|logical/i.test(topic);
        if (isAptitude) {
            prompt = `You are an Aptitude Trainer for campus placements. Generate 5 high-quality, challenging company-level aptitude MCQ questions (TCS NQT, Infosys, Accenture placement test level) for the topic: ${topic}. These must include realistic mathematical word problems, logical scenario puzzles, or reasoning statements as appropriate. Provide 4 options. Return raw JSON array: [{ "question": "...", "options": ["Op1", "Op2", "Op3", "Op4"], "answer": "text", "concept": "text", "explanation": "Provide a complete, step-by-step mathematical or logical solution showing how to solve the problem and reach the correct option." }]`;
        }

        const result = await callGeminiWithRetry(prompt);

        if (result && result.candidates && result.candidates[0]) {
            const rawContent = result.candidates[0].content.parts[0].text;
            const jsonMatch = rawContent.match(/\[[\s\S]*\]/);
            if (jsonMatch) {
                const questions = JSON.parse(jsonMatch[0]);
                
                // Update Cache for future fallback use
                await QuestionBank.findOneAndUpdate(
                    { topic: new RegExp(`^${topic}$`, 'i') },
                    { topic, questions },
                    { upsert: true }
                ).catch(err => console.error("Cache Update Error:", err.message));

                return res.status(200).json({ success: true, topic, questions, source: 'AI' });
            }
        }
        throw new Error("AI returned invalid format or no result");

    } catch (error) {
        console.warn("AI Generation failed, falling back to DB:", error.message);
        
        try {
            // Level 1 Fallback: EXACT topic from DB
            const exactCache = await QuestionBank.findOne({ topic: new RegExp(`^${topic}$`, 'i') });
            if (exactCache && exactCache.questions.length > 0) {
                return res.status(200).json({ 
                    success: true, topic, questions: exactCache.questions, 
                    source: 'DB_EXACT', message: "AI Busy: Showing previously generated questions." 
                });
            }

            // Level 2 Fallback: SIMILAR topic from DB
            const fallbackBank = await QuestionBank.findOne({ topic: { $regex: topic.split(' ')[0], $options: 'i' } });
            if (fallbackBank && fallbackBank.questions.length > 0) {
                return res.status(200).json({ 
                    success: true, topic: fallbackBank.topic, questions: fallbackBank.questions, 
                    source: 'DB_SIMILAR', message: "AI Busy: Showing similar questions from community bank." 
                });
            }

            // Level 3 Fallback: RANDOM questions
            const randomBank = await QuestionBank.aggregate([{ $sample: { size: 1 } }]);
            if (randomBank && randomBank.length > 0) {
                return res.status(200).json({
                    success: true, topic: randomBank[0].topic, questions: randomBank[0].questions,
                    source: 'DB_RANDOM', message: "AI Busy: Showing random technical questions."
                });
            }

            // Absolute Last Resort: Default Hardcoded Questions
            return res.status(200).json({ 
                success: true, topic: "General Technical", questions: DEFAULT_QUESTIONS, 
                source: 'STATIC', message: "System Busy: Showing general assessment questions." 
            });

        } catch (dbError) {
            console.error("Critical Fallback Failure:", dbError.message);
            return res.status(200).json({ 
                success: true, topic: "General Technical", questions: DEFAULT_QUESTIONS, 
                source: 'STATIC', message: "Connection Issue: Showing general assessment questions." 
            });
        }
    }
};

// 2. SUBMIT QUIZ
exports.submitQuiz = async (req, res) => {
    try {
        const { topic, userAnswers } = req.body;
        const userId = req.user.id;

        if (!userAnswers || userAnswers.length === 0) {
            return res.status(400).json({ success: false, message: "No answers provided" });
        }

        let correctCount = 0;
        let weakConcepts = [];

        userAnswers.forEach(q => {
            if (q.selectedOption === q.correctAnswer) {
                correctCount++;
            } else {
                if (q.concept) weakConcepts.push(q.concept);
            }
        });

        const finalScore = (correctCount / userAnswers.length) * 100;
        const uniqueWeakConcepts = [...new Set(weakConcepts)];

        const quizResult = await Quiz.create({
            userId,
            topic,
            score: finalScore,
            totalQuestions: userAnswers.length,
            performance: { weakConcepts: uniqueWeakConcepts }
        });

        // AI Memory Storage (Optional/Non-blocking)
        if (uniqueWeakConcepts.length > 0) {
            try {
                await Memory.create({
                    userId,
                    text: `User struggled with ${topic}. Weak concepts: ${uniqueWeakConcepts.join(", ")}.`,
                    topic,
                    concepts: uniqueWeakConcepts
                });
            } catch (err) {
                console.error("Memory Log Error:", err.message);
            }
        }

        res.status(200).json({
            success: true,
            result: {
                score: finalScore,
                correct: correctCount,
                total: userAnswers.length,
                feedback: finalScore >= 70 ? "Excellent Work!" : "Keep Practicing!",
                weakConcepts: uniqueWeakConcepts,
                quizId: quizResult._id
            }
        });

    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// 3. GET HISTORY
exports.getQuizHistory = async (req, res) => {
    try {
        const history = await Quiz.find({ userId: req.user.id }).sort({ createdAt: -1 });
        res.status(200).json({ success: true, history });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};