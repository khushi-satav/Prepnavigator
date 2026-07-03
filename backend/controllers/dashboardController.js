const User = require('../models/User');
const Roadmap = require('../models/Roadmap');
const Interview = require('../models/Interview');
const Quiz = require('../models/Quiz');
const Planner = require('../models/Planner');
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

const getTodayDateString = () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

const fallbackTasks = [
    { text: "Revise a key concept from your recent study session", type: "concept", completed: false },
    { text: "Attempt a custom quiz to test your programming skills", type: "practice", completed: false },
    { text: "Check your active roadmap and plan your next milestone", type: "roadmap", completed: false }
];

const generateTasksForUser = async (userId) => {
    // 1. Fetch user's quizzes and calculate weak concepts
    const quizzes = await Quiz.find({ userId });
    const quizWeak = quizzes.flatMap(q => q.performance?.weakConcepts || []);
    const weakConcepts = [...new Set([...quizWeak])].slice(0, 5);

    // 2. Fetch latest Roadmap and find pending node
    const latestRoadmap = await Roadmap.findOne({ userId }).sort({ createdAt: -1 });
    let pendingNode = null;
    let roadmapTitle = "";
    if (latestRoadmap) {
        roadmapTitle = latestRoadmap.title;
        pendingNode = latestRoadmap.nodes.find(n => n.status === 'pending') || null;
    }

    // 3. Build prompt
    const prompt = `You are a personalized AI study mentor.
The student is studying: ${roadmapTitle || 'General Web Development / Programming'}
Next roadmap milestone: ${pendingNode ? pendingNode.label : 'None'}
Weak concepts they need to revise/focus on: ${weakConcepts.length > 0 ? weakConcepts.join(', ') : 'None yet'}

Generate exactly 3 actionable, highly specific tasks for today in a JSON array format.
Each task must belong to one of these three categories:
1. 'concept' (Revision of a weak concept or a concept related to the next roadmap milestone)
2. 'practice' (A target practice topic or goal, e.g., solving a mini-quiz or coding/writing a snippet about a weak concept)
3. 'roadmap' (Completing or working on the specific pending roadmap milestone/topic)

The output must be a valid JSON array of objects. Do not include any explanation. Only output the JSON array.
Each object in the array must have exactly:
- "text": (string, highly descriptive, action-oriented, e.g., "Revise the difference between state and props in React and note down key points", "Write a code snippet to practice array map and filter methods", "Study the introductory section of 'React Router' from your roadmap")
- "type": (string, one of 'concept', 'practice', 'roadmap')

Example response:
[
  {
    "text": "Revise the difference between state and props in React and note down key points",
    "type": "concept"
  },
  {
    "text": "Write a code snippet to practice array map and filter methods",
    "type": "practice"
  },
  {
    "text": "Study the introductory section of 'React Router' from your roadmap",
    "type": "roadmap"
  }
]`;

    const result = await callGeminiWithRetry(prompt);

    if (!result.candidates || !result.candidates[0]) {
        throw new Error("AI failed to generate daily planner tasks.");
    }

    const aiText = result.candidates[0].content.parts[0].text;
    const jsonMatch = aiText.match(/\[[\s\S]*\]/);
    if (!jsonMatch) throw new Error("AI returned invalid planner format");
    
    let tasks = JSON.parse(jsonMatch[0]);
    if (!Array.isArray(tasks)) {
        throw new Error("AI output is not a JSON array");
    }

    // Standardize to have exactly 3 tasks and set completed = false
    tasks = tasks.map(t => ({
        text: t.text || "Revise standard programming concepts",
        type: ['concept', 'practice', 'roadmap'].includes(t.type) ? t.type : 'concept',
        completed: false
    })).slice(0, 3);

    // Fallback if less than 3 tasks generated
    while (tasks.length < 3) {
        tasks.push({
            text: "Take a practice quiz or revise your pending milestones",
            type: "concept",
            completed: false
        });
    }

    return tasks;
};


exports.getSystemStats = async (req, res) => {
    try {
        const userCount = await User.countDocuments();
        const roadmapCount = await Roadmap.countDocuments();
        const interviewCount = await Interview.countDocuments();

        res.json({
            success: true,
            stats: {
                users: userCount + 15, // Adding a base offset for demo
                roadmaps: roadmapCount,
                interviews: interviewCount,
                latency: Math.floor(Math.random() * (200 - 80) + 80)
            }
        });
    } catch (err) {
        res.status(500).json({ success: false, message: "Error fetching stats" });
    }
};

exports.getDashboardAnalytics = async (req, res) => {
    try {
        const userId = req.user.id;

        // Fetch all data for the user
        const roadmapCount = await Roadmap.countDocuments({ userId });
        const quizzes = await Quiz.find({ userId });
        const interviews = await Interview.find({ userId });

        // 1. Calculate Combined Average Score (Normalized to 100%)
        const totalQuizScore = quizzes.reduce((acc, q) => acc + (q.score || 0), 0);
        
        // Interview scores are usually out of 70 (based on interviewController.js)
        const totalInterviewScore = interviews.reduce((acc, i) => {
            const score = i.overallStats?.totalScore || 0;
            const normalized = (score / 70) * 100;
            return acc + normalized;
        }, 0);

        const totalAssessments = quizzes.length + interviews.length;
        const avgScore = totalAssessments > 0 
            ? (totalQuizScore + totalInterviewScore) / totalAssessments 
            : 0;

        // 2. Calculate Quiz Performance by Topic (for the Bar Chart)
        const performanceMap = {};
        quizzes.forEach(q => {
            if (!performanceMap[q.topic]) {
                performanceMap[q.topic] = { sum: 0, count: 0 };
            }
            performanceMap[q.topic].sum += q.score;
            performanceMap[q.topic].count += 1;
        });

        const quizPerformance = Object.keys(performanceMap).map(topic => ({
            topic,
            avgScore: Math.round(performanceMap[topic].sum / performanceMap[topic].count)
        }));

        // 3. Aggregate Weak Concepts from both
        const quizWeak = quizzes.flatMap(q => q.performance?.weakConcepts || []);
        const weakConcepts = [...new Set([...quizWeak])].slice(0, 5);

        // 4. Aggregate Skills/Strengths
        const lastInterview = interviews[interviews.length - 1];
        const interviewStrengths = lastInterview?.overallStats?.improvementAreas || []; // Using as strengths/skills
        const quizStrengths = quizzes.flatMap(q => q.performance?.strongConcepts || []);
        
        const topSkills = [...new Set([...interviewStrengths, ...quizStrengths])].slice(0, 8);

        res.status(200).json({
            success: true,
            analytics: {
                totalAssessments,
                totalQuizzes: quizzes.length,
                totalInterviews: interviews.length,
                totalRoadmaps: roadmapCount,
                avgScore: Math.round(avgScore),
                quizPerformance,
                topSkills,
                weakConcepts,
                latestInterviewId: lastInterview?._id || null
            }
        });
    } catch (error) {
        console.error("Analytics Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getNotifications = async (req, res) => {
    try {
        const userId = req.user.id;
        const notifications = [];

        // 1. Fetch latest Quiz
        const latestQuiz = await Quiz.findOne({ userId }).sort({ createdAt: -1 });
        if (latestQuiz) {
            const timeDiff = getTimeAgo(latestQuiz.createdAt);
            if (latestQuiz.score < 50) {
                notifications.push({
                    id: 'quiz-' + latestQuiz._id,
                    type: 'alert',
                    text: `Poor score in ${latestQuiz.topic}! (${latestQuiz.score}%) Practice needed.`,
                    time: timeDiff,
                    iconType: 'alert'
                });
            } else {
                notifications.push({
                    id: 'quiz-' + latestQuiz._id,
                    type: 'info',
                    text: `Quiz completed: ${latestQuiz.topic} (Score: ${latestQuiz.score}%)`,
                    time: timeDiff,
                    iconType: 'task'
                });
            }

            // If we have weak concepts, suggest studying them
            if (latestQuiz.performance?.weakConcepts?.length > 0) {
                notifications.push({
                    id: 'weak-' + latestQuiz._id,
                    type: 'info',
                    text: `AI Mentor: You should focus on ${latestQuiz.performance.weakConcepts[0]}.`,
                    time: timeDiff,
                    iconType: 'info'
                });
            }
        }

        // 2. Fetch latest Roadmap
        const latestRoadmap = await Roadmap.findOne({ userId }).sort({ createdAt: -1 });
        if (latestRoadmap) {
            const pendingNode = latestRoadmap.nodes.find(n => n.status === 'pending');
            const nodeLabel = pendingNode ? `Complete "${pendingNode.label}"` : 'Complete roadmap nodes';
            notifications.push({
                id: 'roadmap-' + latestRoadmap._id,
                type: 'task',
                text: `Goal: ${nodeLabel} in your "${latestRoadmap.title}" roadmap.`,
                time: getTimeAgo(latestRoadmap.createdAt || new Date()),
                iconType: 'task'
            });
        }

        // 3. Fetch latest Interview
        const latestInterview = await Interview.findOne({ userId, status: 'completed' }).sort({ createdAt: -1 });
        if (latestInterview) {
            const timeDiff = getTimeAgo(latestInterview.createdAt);
            notifications.push({
                id: 'interview-' + latestInterview._id,
                type: 'info',
                text: `Interview completed: ${latestInterview.role} (Score: ${latestInterview.overallStats?.totalScore || 0}/70)`,
                time: timeDiff,
                iconType: 'info'
            });
        }

        if (notifications.length === 0) {
            notifications.push({
                id: 'welcome',
                type: 'info',
                text: 'Welcome to PrepNavigator! Start by generating a personalized Roadmap.',
                time: 'Just now',
                iconType: 'info'
            });
        }

        res.status(200).json({
            success: true,
            notifications: notifications.slice(0, 5)
        });
    } catch (err) {
        console.error("Notifications Error:", err);
        res.status(500).json({ success: false, message: "Error fetching notifications" });
    }
};

function getTimeAgo(date) {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    
    let interval = Math.floor(seconds / 31536000);
    if (interval >= 1) return interval + "y ago";
    interval = Math.floor(seconds / 2592000);
    if (interval >= 1) return interval + "mo ago";
    interval = Math.floor(seconds / 86400);
    if (interval >= 1) return interval === 1 ? "Yesterday" : interval + "d ago";
    interval = Math.floor(seconds / 3600);
    if (interval >= 1) return interval + "h ago";
    interval = Math.floor(seconds / 60);
    if (interval >= 1) return interval + "m ago";
    return "Just now";
}

exports.getDailyPlanner = async (req, res) => {
    try {
        const userId = req.user.id;
        const dateStr = getTodayDateString();

        let planner = await Planner.findOne({ userId, date: dateStr });
        if (!planner) {
            let tasks;
            try {
                tasks = await generateTasksForUser(userId);
            } catch (err) {
                console.error("Error generating tasks via Gemini, using fallback:", err);
                tasks = fallbackTasks;
            }
            planner = await Planner.create({
                userId,
                date: dateStr,
                tasks
            });
        }

        res.status(200).json({
            success: true,
            planner
        });
    } catch (err) {
        console.error("getDailyPlanner error:", err);
        res.status(500).json({ success: false, message: "Error fetching daily planner" });
    }
};

exports.togglePlannerTask = async (req, res) => {
    try {
        const userId = req.user.id;
        const { taskId } = req.body;
        const dateStr = getTodayDateString();

        const planner = await Planner.findOne({ userId, date: dateStr });
        if (!planner) {
            return res.status(404).json({ success: false, message: "Daily planner not found" });
        }

        const task = planner.tasks.id(taskId);
        if (!task) {
            return res.status(404).json({ success: false, message: "Task not found in planner" });
        }

        task.completed = !task.completed;
        await planner.save();

        res.status(200).json({
            success: true,
            planner
        });
    } catch (err) {
        console.error("togglePlannerTask error:", err);
        res.status(500).json({ success: false, message: "Error toggling task" });
    }
};

exports.regenerateDailyPlanner = async (req, res) => {
    try {
        const userId = req.user.id;
        const dateStr = getTodayDateString();

        // Remove today's planner if it exists
        await Planner.deleteOne({ userId, date: dateStr });

        let tasks;
        try {
            tasks = await generateTasksForUser(userId);
        } catch (err) {
            console.error("Error regenerating tasks via Gemini, using fallback:", err);
            tasks = fallbackTasks;
        }

        const planner = await Planner.create({
            userId,
            date: dateStr,
            tasks
        });

        res.status(200).json({
            success: true,
            planner
        });
    } catch (err) {
        console.error("regenerateDailyPlanner error:", err);
        res.status(500).json({ success: false, message: "Error regenerating daily planner" });
    }
};