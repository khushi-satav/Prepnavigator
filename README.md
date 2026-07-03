# 🚀 PrepNavigator - AI-Powered Career Readiness Platform

PrepNavigator is a comprehensive, full-stack career preparation platform designed to empower students and professionals. Leveraging the power of **Google's Gemini AI**, PrepNavigator provides personalized roadmaps, mock interviews, resume building, and deep analytics to help you land your dream job.

![Banner](https://img.shields.io/badge/PrepNavigator-v1.0.0-blue?style=for-the-badge&logo=rocket)
![License](https://img.shields.io/badge/License-ISC-green?style=for-the-badge)
![React](https://img.shields.io/badge/React-19-blue?style=for-the-badge&logo=react)
![Node](https://img.shields.io/badge/Node.js-LTS-green?style=for-the-badge&logo=node.js)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-darkgreen?style=for-the-badge&logo=mongodb)

---

## ✨ Key Features

### 🗺️ AI Roadmap Generator
- Generate personalized learning paths based on your target role.
- Visual, interactive flowcharts using `@xyflow/react`.
- Step-by-step guidance with curated resources.

### 🤖 AI Mock Interviews
- Practice interviews with real-time AI feedback.
- **Voice-Interactive Mode:** Toggle the microphone to speak your answers naturally using Web Speech API.
- Context-aware questions based on your skills and resume.
- Detailed performance reports with improvement tips.

### 📄 Intelligent Resume Builder
- Build professional resumes with real-time previews.
- AI-driven suggestions to optimize your content.
- High-contrast, recruiter-friendly templates.

### 📊 Performance Analytics
- Track your progress across quizzes and interviews.
- Visual data representation with `Recharts`.
- Identify strengths and weaknesses at a glance.

### 📝 Skill-Based Quizzes
- Test your knowledge with AI-generated quizzes.
- Dynamic difficulty adjustment.
- Immediate results and explanations.

---

## 🛠️ Tech Stack

### Frontend
- **Framework:** React 19 (Vite)
- **Styling:** Tailwind CSS (Modern Glassmorphism Design)
- **Visualizations:** Recharts, XYFlow
- **Icons:** Lucide React
- **Authentication:** JWT & Passport.js (Google/GitHub OAuth)

### Backend
- **Runtime:** Node.js (Express)
- **Database:** MongoDB (Mongoose ODM)
- **AI Core:** Google Gemini AI API
- **File Handling:** Multer (PDF parsing for Resumes)
- **Security:** Bcrypt.js, JWT

---

## 🗄️ Database Architecture

The project uses **MongoDB** with a structured schema managed by **Mongoose**. Key collections include:

- **Users:** Stores profile data, hashed passwords, and preferences.
- **Roadmaps:** Stores AI-generated learning paths linked to specific users.
- **Interviews:** Tracks interview sessions, questions asked, and user transcripts.
- **Reports:** Detailed analytics and feedback generated after sessions.
- **QuestionBank:** A cache of technical questions for various roles to optimize AI performance.

---

## 🚀 Getting Started

### Prerequisites
- Node.js installed on your machine.
- MongoDB Atlas account or local MongoDB instance.
- Google Gemini AI API Key.

### Installation

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd roadmap
   ```

2. **Setup Backend:**
   ```bash
   cd backend
   npm install
   ```
   Create a `.env` file in the `backend` directory and add your credentials:
   ```env
   PORT=5000
   MONGO_URI=your_mongodb_uri
   JWT_SECRET=your_jwt_secret
   GEMINI_API_KEY=your_gemini_api_key
   ```

3. **Setup Frontend:**
   ```bash
   cd ../frontend
   npm install
   ```
   Create a `.env` file in the `frontend` directory:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

### Running the Application

1. **Start the Backend Server:**
   ```bash
   cd backend
   npm run dev
   ```

2. **Start the Frontend Development Server:**
   ```bash
   cd frontend
   npm run dev
   ```

---

## 📁 Project Structure

```text
roadmap/
├── frontend/             # React application
│   ├── src/
│   │   ├── components/   # Reusable UI components
│   │   ├── pages/        # Dashboard, Analytics, Interview, etc.
│   │   └── api/          # Axios configurations
├── backend/              # Express API
│   ├── models/           # Mongoose schemas
│   ├── routes/           # API endpoints
│   ├── controllers/      # Business logic
│   └── middleware/       # Auth & validation
└── README.md
```

---

## 🎨 UI Aesthetics
PrepNavigator features a **Premium Dark Theme** with:
- ✨ Vibrant HSL-tailored colors.
- 🧊 Glassmorphism effects.
- 🌊 Smooth micro-animations.
- 📱 Fully responsive layout for all devices.

---

## 🤝 Contributing
Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License
This project is licensed under the ISC License.

---
Designed & Developed by Khushi Satav.
