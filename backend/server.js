const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json());


// Console log check karne ke liye ki server start hua
console.log("Starting server script...");

// MongoDB Connection
const mongoURI = process.env.MONGO_URI;

if (!mongoURI) {
    console.error("❌ Error: MONGO_URI is not defined in .env file");
    process.exit(1);
}

mongoose.connect(mongoURI)
    .then(() => {
        console.log("MongoDB Connected! ✅");
        // Run seeder
        const seedRoadmaps = require('./utils/seeder');
        seedRoadmaps();
    })
    .catch(err => console.error("DB Error:", err));

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/roadmap', require('./routes/roadmapRoutes'));
app.use('/api/interview', require('./routes/interviewRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));
app.use('/api/quiz', require('./routes/quizRoutes'));
app.use('/api/resume', require('./routes/resumeRoutes'));

// Ek simple route check karne ke liye
app.get('/', (req, res) => {
    res.send("PrepNavigator Backend is Running!");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT} 🚀`);
});