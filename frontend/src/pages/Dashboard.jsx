import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Rocket, Map, Video, ArrowRight, Sparkles, 
  BookOpen, FileText, ChevronRight
} from 'lucide-react';
import api from '../api/api';

const Dashboard = () => {
  const navigate = useNavigate();
  const [planner, setPlanner] = useState(null);
  const [plannerLoading, setPlannerLoading] = useState(true);
  const [updatingTaskId, setUpdatingTaskId] = useState(null);
  const [regenerating, setRegenerating] = useState(false);

  useEffect(() => {
    fetchPlanner();
  }, []);

  const fetchPlanner = async () => {
    try {
      setPlannerLoading(true);
      const res = await api.get('/dashboard/planner');
      if (res.data && res.data.success) {
        setPlanner(res.data.planner);
      }
    } catch (err) {
      console.error("Error fetching planner:", err);
    } finally {
      setPlannerLoading(false);
    }
  };

  const handleToggleTask = async (taskId) => {
    try {
      setUpdatingTaskId(taskId);
      const res = await api.post('/dashboard/planner/toggle', { taskId });
      if (res.data && res.data.success) {
        setPlanner(res.data.planner);
      }
    } catch (err) {
      console.error("Error toggling task:", err);
    } finally {
      setUpdatingTaskId(null);
    }
  };

  const handleRegenerate = async () => {
    try {
      setRegenerating(true);
      const res = await api.post('/dashboard/planner/regenerate');
      if (res.data && res.data.success) {
        setPlanner(res.data.planner);
      }
    } catch (err) {
      console.error("Error regenerating planner:", err);
    } finally {
      setRegenerating(false);
    }
  };


  const featureCards = [
    {
      title: 'AI Career Roadmap',
      desc: 'Get personalized, step-by-step learning paths tailored to your target role',
      icon: <Map size={28} className="text-white" />,
      color: 'bg-blue-500',
      path: '/roadmap'
    },
    {
      title: 'Mock Interview',
      desc: 'Practice with AI-powered interviews and get instant feedback on your performance',
      icon: <Video size={28} className="text-white" />,
      color: 'bg-purple-500',
      path: '/interview'
    },
    {
      title: 'Practice Hub',
      desc: 'Master technical concepts with assessments in DBMS, OS, Networks & Aptitude',
      icon: <BookOpen size={28} className="text-white" />,
      color: 'bg-green-500',
      path: '/practice'
    },
    {
      title: 'Resume Builder',
      desc: 'Create professional resumes that follow industry standards and ATS requirements',
      icon: <FileText size={28} className="text-white" />,
      color: 'bg-orange-500',
      path: '/resume-builder'
    }
  ];

  return (
    <div className="space-y-12 animate-in fade-in duration-700 max-w-7xl mx-auto pb-20">
      
      {/* Hero Section (Figma Style) */}
      <div className="text-center space-y-8 pt-10 pb-16">
        <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-indigo-50 text-indigo-600 text-[10px] font-black uppercase tracking-[0.2em] shadow-sm">
           <Sparkles size={16} /> AI-Powered Career Readiness
        </div>
        
        <h1 className="text-5xl md:text-7xl font-black text-gray-900 tracking-tight leading-tight max-w-5xl mx-auto">
          Your Complete Journey from <br/>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">Learning to Hiring</span>
        </h1>
        
        <p className="text-gray-500 text-xl font-medium max-w-3xl mx-auto leading-relaxed">
          PrepNavigator uses Gemini AI to create personalized roadmaps, conduct realistic interviews, and provide comprehensive analytics to optimize your job readiness.
        </p>

        <div className="flex flex-col sm:flex-row justify-center items-center gap-6 pt-4">
           <button onClick={() => navigate('/practice')} className="w-full sm:w-auto px-12 py-5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-2xl font-black text-lg shadow-2xl hover:scale-105 active:scale-95 transition-all">
              Start Your Journey
           </button>
           <button onClick={() => navigate('/analytics')} className="w-full sm:w-auto px-12 py-5 bg-white border-2 border-gray-100 text-gray-600 rounded-2xl font-black text-lg hover:bg-gray-50 active:scale-95 transition-all">
              View Analytics
           </button>
        </div>
      </div>

      {/* AI Daily Study Planner Card */}
      <div className="bg-white p-10 rounded-[2.5rem] border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-gray-50">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50 text-indigo-600 text-[10px] font-black uppercase tracking-wider">
              <Sparkles size={12} className="animate-pulse" /> AI Daily Planner
            </div>
            <h2 className="text-2xl font-black text-gray-900 tracking-tight">Focus Goals for Today</h2>
            <p className="text-sm font-medium text-gray-400">
              Personalized tasks based on your weak concepts and active learning roadmap
            </p>
          </div>
          <button
            onClick={handleRegenerate}
            disabled={regenerating || plannerLoading}
            className="flex items-center justify-center gap-2 px-5 py-3 border border-gray-100 hover:border-indigo-100 text-gray-600 hover:text-indigo-600 rounded-2xl font-bold text-sm bg-white hover:bg-indigo-50/30 transition-all disabled:opacity-50 active:scale-95"
          >
            <Sparkles size={16} className={regenerating ? "animate-spin" : ""} />
            {regenerating ? "Regenerating..." : "Regenerate Plan"}
          </button>
        </div>

        {plannerLoading ? (
          <div className="flex flex-col items-center justify-center py-12 space-y-3">
            <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-sm font-bold text-gray-400">Loading daily study planner...</p>
          </div>
        ) : planner && planner.tasks && planner.tasks.length > 0 ? (
          <div className="pt-6 space-y-6">
            {/* Progress bar */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-bold text-gray-500">Progress</span>
                <span className="text-sm font-black text-indigo-600">
                  {(() => {
                    const completedCount = planner.tasks.filter(t => t.completed).length;
                    const totalCount = planner.tasks.length;
                    const percent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
                    return `Completed ${completedCount} of ${totalCount} (${percent}%)`;
                  })()}
                </span>
              </div>
              <div className="w-full h-2.5 bg-gray-50 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-500"
                  style={{
                    width: `${(() => {
                      const completedCount = planner.tasks.filter(t => t.completed).length;
                      const totalCount = planner.tasks.length;
                      return totalCount > 0 ? (completedCount / totalCount) * 100 : 0;
                    })()}%`
                  }}
                ></div>
              </div>
            </div>

            {/* Checklist */}
            <div className="grid grid-cols-1 gap-4">
              {planner.tasks.map((task) => {
                const isCompleted = task.completed;
                const isUpdating = updatingTaskId === task._id;

                // Icons and badges based on task type
                let typeLabel = "Revision";
                let typeColor = "bg-blue-50 text-blue-600";
                if (task.type === "practice") {
                  typeLabel = "Practice";
                  typeColor = "bg-green-50 text-green-600";
                } else if (task.type === "roadmap") {
                  typeLabel = "Roadmap";
                  typeColor = "bg-purple-50 text-purple-600";
                }

                return (
                  <div
                    key={task._id}
                    className={`flex items-start gap-4 p-5 rounded-3xl border transition-all duration-300 ${
                      isCompleted 
                        ? "bg-gray-50/50 border-gray-100" 
                        : "bg-white border-gray-100 hover:border-indigo-100 hover:shadow-sm"
                    }`}
                  >
                    <button
                      onClick={() => handleToggleTask(task._id)}
                      disabled={isUpdating}
                      className={`mt-1 flex items-center justify-center w-6 h-6 rounded-lg border-2 transition-all ${
                        isCompleted
                          ? "bg-indigo-600 border-indigo-600 text-white"
                          : "border-gray-200 hover:border-indigo-400 bg-white"
                      } ${isUpdating ? "opacity-50 cursor-wait" : ""}`}
                    >
                      {isCompleted && (
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </button>

                    <div className="flex-1 space-y-1.5">
                      <div className="flex items-center gap-2.5">
                        <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider ${typeColor}`}>
                          {typeLabel}
                        </span>
                      </div>
                      <p className={`text-base font-bold transition-all ${
                        isCompleted ? "text-gray-400 line-through font-medium" : "text-gray-800"
                      }`}>
                        {task.text}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 space-y-4">
            <p className="text-sm font-bold text-gray-400">No focus tasks found for today.</p>
            <button
              onClick={handleRegenerate}
              disabled={regenerating}
              className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-black text-sm transition-all"
            >
              Generate Daily Plan
            </button>
          </div>
        )}
      </div>

      {/* 2x2 Feature Grid (Based on Figma Design) */}
      <div className="space-y-8">
        <div className="flex items-center justify-between">
           <h2 className="text-2xl font-black text-gray-900 tracking-tight">Core Features</h2>
           <p className="text-sm font-bold text-gray-400">Personalized for your career growth</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {featureCards.map((card, i) => (
            <div 
              key={i} 
              className="bg-white p-10 rounded-[2.5rem] border border-gray-100 shadow-sm hover:shadow-xl hover:border-indigo-100 transition-all duration-500 group flex flex-col justify-between min-h-[280px]"
            >
              <div className="space-y-6">
                <div className={`w-14 h-14 rounded-2xl ${card.color} flex items-center justify-center shadow-lg shadow-gray-100 group-hover:scale-110 transition-transform`}>
                  {card.icon}
                </div>
                <div className="space-y-3">
                  <h3 className="text-2xl font-black text-gray-900">{card.title}</h3>
                  <p className="text-gray-500 font-medium leading-relaxed">
                    {card.desc}
                  </p>
                </div>
              </div>
              
              <button 
                onClick={() => navigate(card.path)}
                className="mt-8 flex items-center gap-2 text-indigo-600 font-black text-sm uppercase tracking-widest hover:gap-4 transition-all w-fit"
              >
                Get Started <ChevronRight size={18} />
              </button>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};

export default Dashboard;
