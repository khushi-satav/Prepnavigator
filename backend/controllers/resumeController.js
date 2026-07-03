const { getNextApiKey } = require('../utils/apiSelector');

const callGeminiWithRetry = async (prompt, maxRetries = 3) => {
    let delay = 1000;
    for (let i = 0; i < maxRetries; i++) {
        const apiKey = getNextApiKey();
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

            if (response.status === 429 && i < maxRetries - 1) {
                console.warn(`⚠️ Quota Exceeded for ${model}. Retrying with fallback...`);
                continue;
            }

            if ((response.status === 429 || response.status === 400 || response.status === 500) && i < maxRetries - 1) {
                console.warn(`⚠️ Attempt ${i + 1} failed. Retrying...`);
                await new Promise(r => setTimeout(r, delay));
                delay *= 1.5;
                continue;
            }

            throw new Error(result.error?.message || "AI Request Failed");
        } catch (err) {
            if (i === maxRetries - 1) throw err;
            await new Promise(r => setTimeout(r, 500));
        }
    }
};

exports.optimizeResume = async (req, res) => {
    try {
        const { currentResume, jd } = req.body;
        
        if (!currentResume || !jd) {
            return res.status(400).json({ success: false, message: "Resume data and JD are required" });
        }

        const prompt = `Role: You are a specialized ATS Optimization Engine.

Objective: Update ONLY the specific values of the provided Resume JSON to match the Job Description. You MUST NOT modify the existing project architecture, UI components, or JSON structure.

Input Data:
Current Resume JSON: ${JSON.stringify(currentResume)}
Job Description (JD): ${jd}

Strict Integration Rules (DO NOT DEVIATE):
1. NO STRUCTURE CHANGES: Keep every single Key and Data Type exactly as provided in the 'Current Resume JSON'.
2. NO UI MODIFICATION: Do not suggest or return any HTML, CSS, or UI-related code.
3. MINIMALIST CONTENT: Use the 'Eco-Modern' tone—clean, direct, and professional.

Processing Instructions:
1. Identify Keywords: Extract technical keywords from the JD.
2. Update Values:
    - Rewrite the 'summary' value (must use this exact key) to align with the JD's role.
    - Update the 'technicalSkills' array (specifically the 'list' values) to include matching technical skills from the JD.
3. Keep all other fields (Education, Contact, etc.) exactly the same.

Required Output Format:
Return ONLY a raw JSON object. Do not include markdown (no \`\`\`json blocks), no conversational filler, and no explanations.

JSON Format to Return:
{
  "optimized_resume": { /* Entire original JSON with updated values only */ },
  "insights": {
    "keywords_added": [],
    "match_score": "e.g. 85%"
  }
}`;

        const result = await callGeminiWithRetry(prompt);
        
        if (!result.candidates || !result.candidates[0]) {
            throw new Error("AI failed to generate response");
        }

        const aiText = result.candidates[0].content.parts[0].text;
        const jsonMatch = aiText.match(/\{[\s\S]*\}/);
        
        if (!jsonMatch) throw new Error("AI returned invalid format");
        
        const optimizedData = JSON.parse(jsonMatch[0]);
        res.json(optimizedData);

    } catch (error) {
        console.error("Optimization Error:", error.message);
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.roastResume = async (req, res) => {
    try {
        const { resumeData } = req.body;
        if (!resumeData) {
            return res.status(400).json({ success: false, message: "Resume data is required" });
        }

        const prompt = `You are a savage, funny, and witty tech recruiter who roasts resumes for fun.
Roast the following resume. Be brutally honest, highly sarcastic, but keep it PG-13 and funny (like a Reddit r/resumes roast).
Format the roast as a short paragraph or 3-4 bullet points (with emojis if you want).
Do not output markdown code blocks, just raw text. Keep it under 150 words.

Resume Data:
${JSON.stringify(resumeData)}`;

        const result = await callGeminiWithRetry(prompt);
        if (!result.candidates || !result.candidates[0]) {
            throw new Error("AI failed to generate roast");
        }

        const roast = result.candidates[0].content.parts[0].text.trim();
        res.json({ success: true, roast });
    } catch (error) {
        console.error("Roast Error:", error.message);
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.autoWriteExperience = async (req, res) => {
    try {
        const { text } = req.body;
        if (!text) {
            return res.status(400).json({ success: false, message: "Text to rewrite is required" });
        }

        const prompt = `You are an expert resume writer. Rewrite the following simple bullet point into a single, high-impact, professional resume bullet point using the STAR method or XYZ formula (e.g. Achieved [X] as measured by [Y], by doing [Z]). Start with a strong action verb, quantify results if possible, and keep it brief (1 sentence). Do not include any chat filler, markdown code blocks, or extra text. Output ONLY the rewritten sentence.

Input bullet point: "${text}"`;

        const result = await callGeminiWithRetry(prompt);
        if (!result.candidates || !result.candidates[0]) {
            throw new Error("AI failed to auto-write");
        }

        const rewrittenText = result.candidates[0].content.parts[0].text.trim().replace(/^"|"$/g, '');
        res.json({ success: true, rewrittenText });
    } catch (error) {
        console.error("Auto-write Error:", error.message);
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.calculateATSScore = async (req, res) => {
    try {
        const { resumeData, jd } = req.body;
        if (!resumeData || !jd) {
            return res.status(400).json({ success: false, message: "Resume data and Job Description are required" });
        }

        const prompt = `You are an ATS (Applicant Tracking System) optimization algorithm. Compare the following resume JSON to the Job Description (JD).

Resume:
${JSON.stringify(resumeData)}

Job Description:
${jd}

Provide the following analysis:
1. ATS Match Score: An integer from 0 to 100 based on keyword match and experience alignment.
2. Missing Keywords: Identify up to 6 critical technical or soft skills/keywords present in the JD but missing or weak in the resume.
3. Recommendation: A 1-2 sentence constructive suggestion.

Return the response in JSON format ONLY:
{
  "score": 85,
  "missingKeywords": ["Docker", "TypeScript", "CI/CD"],
  "recommendation": "Add specific projects showing your Docker containerization experience and list TypeScript in your skills section."
}
Do not wrap it in markdown code blocks like \`\`\`json. Return only the raw JSON.`;

        const result = await callGeminiWithRetry(prompt);
        if (!result.candidates || !result.candidates[0]) {
            throw new Error("AI failed to calculate ATS score");
        }

        const aiText = result.candidates[0].content.parts[0].text;
        const jsonMatch = aiText.match(/\{[\s\S]*\}/);
        if (!jsonMatch) throw new Error("AI returned invalid format");

        const data = JSON.parse(jsonMatch[0]);
        res.json({ success: true, ...data });
    } catch (error) {
        console.error("ATS Calculation Error:", error.message);
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.fetchGitHubProjects = async (req, res) => {
    try {
        const { username } = req.body;
        if (!username) {
            return res.status(400).json({ success: false, message: "GitHub username is required" });
        }

        const response = await fetch(`https://api.github.com/users/${username}/repos?per_page=100`, {
            headers: {
                'User-Agent': 'PrepNavigator-ResumeBuilder-Sync'
            }
        });

        if (!response.ok) {
            if (response.status === 404) {
                return res.status(404).json({ success: false, message: "GitHub user not found" });
            }
            throw new Error(`GitHub API returned status ${response.status}`);
        }

        const repos = await response.json();
        
        const topRepos = repos
            .filter(repo => !repo.fork)
            .sort((a, b) => b.stargazers_count - a.stargazers_count)
            .slice(0, 4);

        const projects = topRepos.map(repo => ({
            name: repo.name,
            stack: repo.language || 'JavaScript, HTML, CSS',
            desc: repo.description || `A public repository of ${username} on GitHub. Built with ${repo.language || 'modern web tech'}.`
        }));

        res.json({ success: true, projects });
    } catch (error) {
        console.error("GitHub Sync Error:", error.message);
        res.status(500).json({ success: false, message: error.message });
    }
};
