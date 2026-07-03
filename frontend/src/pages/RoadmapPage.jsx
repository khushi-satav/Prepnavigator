import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Sparkles, 
  Link as LinkIcon, 
  Download, 
  Route as RouteIcon, 
  ChevronRight,
  ArrowLeft,
  Loader2,
  BookOpen,
  Clock,
  Check,
  Send,
  User,
  MessageSquare
} from 'lucide-react';
import api from '../api/api';
import RoadmapFlow from '../components/RoadmapFlow';

const RoadmapPage = () => {
  const navigate = useNavigate();
  const [generated, setGenerated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [roadmap, setRoadmap] = useState(null);
  const [history, setHistory] = useState([]);
  const [selectedNode, setSelectedNode] = useState(null);
  const [activeTab, setActiveTab] = useState('resources');
  const [messages, setMessages] = useState([]);
  const [tutorQuery, setTutorQuery] = useState('');
  const [tutorLoading, setTutorLoading] = useState(false);
  const [role, setRole] = useState('Frontend Developer');

  // Custom node state
  const [showAddModal, setShowAddModal] = useState(false);
  const [customNodeLabel, setCustomNodeLabel] = useState('');
  const [customNodeDesc, setCustomNodeDesc] = useState('');
  const [customNodeVideo, setCustomNodeVideo] = useState('');

  // Mini quiz state
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [quizLoading, setQuizLoading] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizResult, setQuizResult] = useState(null);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await api.get('/roadmap/history');
      if (res.data.success) {
        setHistory(res.data.history);
      }
    } catch (err) {
      console.error("Failed to fetch roadmap history:", err);
    }
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/roadmap/generate', { topic: role });
      if (res.data.success) {
        setRoadmap(res.data.data);
        setGenerated(true);
        fetchHistory();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (err) {
      console.error("Roadmap generation failed:", err);
      alert("AI is currently busy. Please try again in a few moments.");
    } finally {
      setLoading(false);
    }
  };

  const handleAskTutor = async (e) => {
    e.preventDefault();
    const query = tutorQuery.trim();
    if (!query) return;
    
    const userMsg = { role: 'user', text: query };
    setMessages(prev => [...prev, userMsg]);
    setTutorQuery('');
    setTutorLoading(true);

    try {
      const res = await api.post('/roadmap/ask-tutor', { 
        topic: selectedNode.label, 
        question: query 
      });
      if (res.data.success) {
        const aiMsg = { role: 'ai', text: res.data.answer };
        setMessages(prev => [...prev, aiMsg]);
      }
    } catch (err) {
      console.error("AI Tutor failed:", err);
      setMessages(prev => [...prev, { role: 'ai', text: "Sorry, I'm having trouble connecting right now. Please try again." }]);
    } finally {
      setTutorLoading(false);
    }
  };

  // 1. Update Node Status on Server & State
  const handleUpdateStatus = async (nodeId, status) => {
    if (!roadmap) return;
    try {
      const res = await api.put(`/roadmap/${roadmap._id}/node/${nodeId}`, { status });
      if (res.data.success) {
        setRoadmap(res.data.data);
        setSelectedNode(prev => prev ? { ...prev, status } : null);
      }
    } catch (err) {
      console.error("Failed to update status:", err);
    }
  };

  // 2. Add Custom Node to active roadmap
  const handleAddCustomNode = async (e) => {
    e.preventDefault();
    if (!roadmap || !customNodeLabel.trim()) return;

    try {
      const resources = [];
      if (customNodeVideo.trim()) {
        resources.push({ name: "YouTube Reference", url: customNodeVideo.trim() });
      }

      const res = await api.post(`/roadmap/${roadmap._id}/node`, {
        label: customNodeLabel,
        description: customNodeDesc || "Custom topic added by student.",
        resources
      });

      if (res.data.success) {
        setRoadmap(res.data.data);
        setShowAddModal(false);
        setCustomNodeLabel('');
        setCustomNodeDesc('');
        setCustomNodeVideo('');
      }
    } catch (err) {
      console.error("Failed to add custom node:", err);
    }
  };

  // 3. Delete Node from active roadmap
  const handleDeleteNode = async (nodeId) => {
    if (!roadmap || !window.confirm("Are you sure you want to delete this topic from your roadmap?")) return;
    try {
      const res = await api.delete(`/roadmap/${roadmap._id}/node/${nodeId}`);
      if (res.data.success) {
        setRoadmap(res.data.data);
        setSelectedNode(null);
      }
    } catch (err) {
      console.error("Failed to delete node:", err);
    }
  };

  // 4. Start Mini Quiz
  const startMiniQuiz = async () => {
    if (!selectedNode) return;
    setQuizLoading(true);
    setQuizResult(null);
    setQuizAnswers({});
    setQuizQuestions([]);

    try {
      const res = await api.post('/roadmap/mini-quiz', { topic: selectedNode.label });
      if (res.data.success) {
        setQuizQuestions(res.data.questions);
      }
    } catch (err) {
      console.error("Failed to generate mini quiz:", err);
    } finally {
      setQuizLoading(false);
    }
  };

  // 5. Submit Mini Quiz
  const handleSubmitMiniQuiz = () => {
    let score = 0;
    quizQuestions.forEach((q, idx) => {
      if (quizAnswers[idx] === q.answer) {
        score++;
      }
    });

    const passed = score >= 2; // Pass mark is 2 out of 3 questions
    setQuizResult({ score, passed });

    if (passed) {
      handleUpdateStatus(selectedNode.id, 'completed');
    }
  };

  const handleDownload = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-gray-50 py-16 px-6 font-sans relative">
      <div className="max-w-7xl mx-auto">
        {/* HEADER SECTION */}
        <div className="text-center space-y-4 mb-12 print:hidden">
          <h1 className="text-5xl md:text-7xl font-black text-gray-900 tracking-tight">Pathfinder</h1>
          <p className="text-sm font-bold text-gray-400 uppercase tracking-[0.4em]">Interactive Learning Architecture</p>
        </div>

        {!generated ? (
          /* FORM SECTION */
          <div className="max-w-3xl mx-auto bg-white border border-gray-200 rounded-[3rem] p-10 md:p-14 shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-700">
            <form onSubmit={handleGenerate} className="space-y-10">
              <div className="space-y-3">
                <label className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] flex items-center gap-2">
                  <RouteIcon size={16} className="text-indigo-600" /> Choose Your Career Goal
                </label>
                <select 
                  value={role} 
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl p-5 text-sm font-bold text-gray-900 focus:border-indigo-600 outline-none transition-all appearance-none cursor-pointer"
                >
                  <option>Frontend Developer</option>
                  <option>Backend Developer</option>
                  <option>Full-Stack Developer</option>
                  <option>Data Scientist</option>
                  <option>DevOps Engineer</option>
                  <option>UI/UX Designer</option>
                </select>
              </div>

              <button 
                disabled={loading}
                className="w-full bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 bg-[length:200%_auto] hover:bg-right text-white py-6 rounded-2xl font-black text-lg shadow-2xl shadow-indigo-200 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
              >
                {loading ? <Loader2 className="animate-spin" /> : <Sparkles size={22} />}
                {loading ? 'BUILDING YOUR FLOW...' : 'GENERATE INTERACTIVE ROADMAP'}
              </button>
            </form>
          </div>
        ) : (
          /* INTERACTIVE FLOW VIEW */
          <div className="space-y-12 animate-in fade-in duration-1000">
            <div className="flex flex-col md:flex-row justify-between items-center gap-6 print:hidden">
              <button onClick={() => setGenerated(false)} className="flex items-center gap-2 text-gray-400 hover:text-indigo-600 font-black text-xs uppercase tracking-widest transition-colors">
                <ArrowLeft size={16} /> New Roadmap
              </button>
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => setShowAddModal(true)} 
                  className="flex items-center gap-2 bg-indigo-600 text-white hover:bg-indigo-700 px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all shadow-lg"
                >
                  Add Custom Step
                </button>
                <button onClick={handleDownload} className="flex items-center gap-2 bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all shadow-sm">
                  <Download size={18} /> Export PDF
                </button>
              </div>
            </div>

            <div className="text-center mb-8">
              <h2 className="text-3xl font-black text-gray-900 tracking-tight">{roadmap?.title}</h2>
              <p className="text-gray-400 font-bold text-sm uppercase tracking-widest mt-2">Interactive Visual Path</p>
            </div>

            <div className="relative">
              {/* Main Flow Canvas */}
              <div className="w-full">
                <RoadmapFlow nodes={roadmap?.nodes || []} onNodeClick={(node) => { setSelectedNode(node); setActiveTab('resources'); setMessages([]); setQuizResult(null); }} />
              </div>

              {/* Side Drawer (roadmap.sh Style) */}
              {selectedNode && (
                <div className="fixed inset-y-0 right-0 w-full sm:w-[500px] bg-white shadow-2xl z-50 animate-in slide-in-from-right duration-500 border-l border-gray-100 flex flex-col">
                  {/* Drawer Header */}
                  <div className="p-6 border-b border-gray-50 flex items-center justify-between bg-white sticky top-0 z-10">
                    <div className="flex gap-2">
                      <button 
                        onClick={() => setActiveTab('resources')}
                        className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                          activeTab === 'resources' ? 'bg-gray-900 text-white shadow-lg' : 'text-gray-400 hover:text-indigo-600'
                        }`}
                      >
                        Resources
                      </button>
                      <button 
                        onClick={() => { setActiveTab('quiz'); startMiniQuiz(); }}
                        className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                          activeTab === 'quiz' ? 'bg-green-600 text-white shadow-lg' : 'text-gray-400 hover:text-indigo-600'
                        }`}
                      >
                        Mini Quiz
                      </button>
                      <button 
                        onClick={() => setActiveTab('tutor')}
                        className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                          activeTab === 'tutor' ? 'bg-indigo-600 text-white shadow-lg' : 'text-gray-400 hover:text-indigo-600'
                        }`}
                      >
                        AI Tutor
                      </button>
                    </div>
                    <button 
                      onClick={() => setSelectedNode(null)}
                      className="p-2 hover:bg-gray-100 rounded-full text-gray-400 transition-colors"
                    >
                      <ArrowLeft className="rotate-180" size={20} />
                    </button>
                  </div>

                  {/* Drawer Content */}
                  <div className="flex-1 overflow-y-auto p-10 space-y-8">
                    {activeTab === 'resources' ? (
                      <>
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${
                              selectedNode.status === 'completed' 
                                ? 'bg-green-100 text-green-700' 
                                : selectedNode.status === 'in-progress' 
                                  ? 'bg-amber-100 text-amber-700' 
                                  : 'bg-gray-100 text-gray-600'
                            }`}>
                              {selectedNode.status || 'pending'}
                            </span>
                            
                            {/* Delete Node Option */}
                            <button 
                              onClick={() => handleDeleteNode(selectedNode.id)}
                              className="text-red-500 hover:text-red-700 font-bold text-xs uppercase tracking-widest"
                            >
                              Delete Topic
                            </button>
                          </div>
                          <h2 className="text-3xl font-black text-gray-900 leading-tight">
                            {selectedNode.label}
                          </h2>
                          <p className="text-xs font-semibold text-gray-500 leading-relaxed">
                            {selectedNode.description}
                          </p>
                        </div>

                        {/* Interactive Status Selector Checklist */}
                        <div className="p-6 bg-gray-50 rounded-2xl space-y-4 border border-gray-100">
                          <h4 className="text-xs font-black text-gray-700 uppercase tracking-widest">Update Your Progress</h4>
                          <div className="grid grid-cols-3 gap-2">
                            <button
                              onClick={() => handleUpdateStatus(selectedNode.id, 'pending')}
                              className={`py-3.5 px-2 rounded-xl text-[10px] font-black uppercase tracking-wider text-center transition-all ${
                                selectedNode.status === 'pending' || !selectedNode.status
                                  ? 'bg-gray-800 text-white shadow-md' 
                                  : 'bg-white border border-gray-200 text-gray-500 hover:bg-gray-100'
                              }`}
                            >
                              Pending
                            </button>
                            <button
                              onClick={() => handleUpdateStatus(selectedNode.id, 'in-progress')}
                              className={`py-3.5 px-2 rounded-xl text-[10px] font-black uppercase tracking-wider text-center transition-all ${
                                selectedNode.status === 'in-progress'
                                  ? 'bg-amber-500 text-white shadow-md' 
                                  : 'bg-white border border-gray-200 text-gray-500 hover:bg-gray-100'
                              }`}
                            >
                              In Progress
                            </button>
                            <button
                              onClick={() => handleUpdateStatus(selectedNode.id, 'completed')}
                              className={`py-3.5 px-2 rounded-xl text-[10px] font-black uppercase tracking-wider text-center transition-all ${
                                selectedNode.status === 'completed'
                                  ? 'bg-green-600 text-white shadow-md' 
                                  : 'bg-white border border-gray-200 text-gray-500 hover:bg-gray-100'
                              }`}
                            >
                              Completed
                            </button>
                          </div>
                        </div>

                        <div className="space-y-6 pt-6 border-t border-gray-100">
                          <div className="flex items-center gap-2">
                            <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center text-white">
                              <Check size={12} />
                            </div>
                            <h4 className="text-sm font-black text-gray-900 uppercase tracking-widest">Free Resources</h4>
                          </div>

                          <div className="space-y-3">
                            {selectedNode.resources && selectedNode.resources.length > 0 ? (
                              selectedNode.resources.map((res, i) => {
                                const isVideo = res.url.includes('youtube') || res.url.includes('youtu.be');
                                return (
                                  <a 
                                    key={i} 
                                    href={res.url} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-4 p-4 hover:bg-gray-50 rounded-2xl transition-all group border border-transparent hover:border-gray-150 bg-gray-50/50"
                                  >
                                    <div className={`px-2.5 py-1 rounded-md text-[9px] font-black uppercase tracking-tighter ${
                                      isVideo ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'
                                    }`}>
                                      {isVideo ? 'Video' : 'Article'}
                                    </div>
                                    <span className="text-sm font-bold text-gray-800 border-b border-transparent group-hover:border-indigo-600 transition-all flex-1 leading-snug">
                                      {res.name}
                                    </span>
                                  </a>
                                );
                              })
                            ) : (
                              <p className="text-xs text-gray-400 font-medium">No references provided for this custom node.</p>
                            )}
                          </div>
                        </div>
                      </>
                    ) : activeTab === 'quiz' ? (
                      /* Mini Quiz Tab */
                      <div className="space-y-6 animate-in fade-in duration-300">
                        <div className="space-y-2">
                          <h3 className="text-2xl font-black text-gray-900 tracking-tight">Mini Assessment</h3>
                          <p className="text-xs text-gray-500 font-bold uppercase tracking-wide">Test your understanding of {selectedNode.label}</p>
                        </div>

                        {quizLoading ? (
                          <div className="py-20 flex flex-col items-center justify-center gap-4">
                            <Loader2 className="animate-spin text-indigo-600" size={32} />
                            <span className="text-xs font-black text-gray-400 uppercase tracking-widest">Preparing placement questions...</span>
                          </div>
                        ) : quizResult ? (
                          <div className="space-y-6 text-center py-8">
                            <div className={`inline-flex p-6 rounded-full ${quizResult.passed ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                              {quizResult.passed ? <Check size={48} /> : <span className="text-3xl font-black">!</span>}
                            </div>
                            <h4 className="text-2xl font-black text-gray-900">
                              {quizResult.passed ? "Congratulations!" : "Keep Practicing!"}
                            </h4>
                            <p className="text-sm text-gray-600 font-medium">
                              {quizResult.passed 
                                ? `You passed the test with ${quizResult.score}/3 correct. This topic has been marked as Completed!` 
                                : `You scored ${quizResult.score}/3. You need at least 2/3 correct to complete this topic.`}
                            </p>
                            <button
                              onClick={startMiniQuiz}
                              className="px-8 py-3.5 bg-gray-900 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-gray-800"
                            >
                              Retry Test
                            </button>
                          </div>
                        ) : quizQuestions.length > 0 ? (
                          <div className="space-y-8">
                            {quizQuestions.map((q, idx) => (
                              <div key={idx} className="space-y-3">
                                <h5 className="text-sm font-bold text-gray-900 leading-snug">{idx + 1}. {q.question}</h5>
                                <div className="grid gap-2">
                                  {q.options.map((opt) => (
                                    <button
                                      key={opt}
                                      onClick={() => setQuizAnswers({ ...quizAnswers, [idx]: opt })}
                                      className={`p-4 text-left rounded-xl border text-xs font-semibold transition-all ${
                                        quizAnswers[idx] === opt
                                          ? 'border-indigo-600 bg-indigo-50 text-indigo-900 font-black'
                                          : 'border-gray-200 bg-white hover:border-gray-400 text-gray-700'
                                      }`}
                                    >
                                      {opt}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            ))}

                            <button
                              onClick={handleSubmitMiniQuiz}
                              disabled={Object.keys(quizAnswers).length < quizQuestions.length}
                              className="w-full py-4.5 bg-green-600 hover:bg-green-700 text-white rounded-xl text-xs font-black uppercase tracking-widest disabled:opacity-50 shadow-lg shadow-green-100"
                            >
                              Submit Answers
                            </button>
                          </div>
                        ) : (
                          <p className="text-xs text-gray-400 py-10 text-center">Unable to load quiz. Please try again later.</p>
                        )}
                      </div>
                    ) : (
                      /* AI Tutor Tab */
                      <div className="space-y-8 animate-in fade-in duration-500 h-full flex flex-col">
                        <div className="space-y-4">
                          <h3 className="text-2xl font-black text-gray-900 tracking-tight">AI Technical Tutor</h3>
                          <p className="text-sm text-gray-500 font-medium">Ask any technical question about <span className="text-indigo-600 font-bold">{selectedNode.label}</span>.</p>
                        </div>

                        {/* Chat Display */}
                        <div className="flex-1 space-y-6">
                          {messages.map((msg, i) => (
                            <div key={i} className={`flex gap-4 animate-in ${msg.role === 'ai' ? 'slide-in-from-left-4' : 'slide-in-from-right-4 justify-end'} duration-500`}>
                              {msg.role === 'ai' && (
                                <div className="w-10 h-10 rounded-2xl bg-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
                                  <Sparkles size={20} />
                                </div>
                              )}
                              <div className={`p-6 rounded-[2rem] border border-gray-100 max-w-[85%] ${
                                msg.role === 'ai' 
                                  ? 'bg-gray-50 rounded-tl-none' 
                                  : 'bg-indigo-600 text-white rounded-tr-none border-none shadow-xl shadow-indigo-100'
                              }`}>
                                <p className={`text-sm leading-relaxed font-medium ${msg.role === 'user' ? 'text-white' : 'text-gray-800'}`}>{msg.text}</p>
                              </div>
                              {msg.role === 'user' && (
                                <div className="w-10 h-10 rounded-2xl bg-gray-900 flex items-center justify-center text-white shrink-0">
                                  <User size={20} />
                                </div>
                              )}
                            </div>
                          ))}

                          {tutorLoading && (
                            <div className="flex items-center gap-3 text-gray-400 font-black text-[10px] uppercase tracking-widest pl-14">
                              <Loader2 size={14} className="animate-spin" /> Mentor is thinking...
                            </div>
                          )}
                        </div>

                        {/* Chat Input */}
                        <div className="pt-8 sticky bottom-0 bg-white">
                          <form onSubmit={handleAskTutor} className="relative">
                            <input 
                              type="text"
                              value={tutorQuery}
                              onChange={(e) => setTutorQuery(e.target.value)}
                              placeholder="What do you want to learn?"
                              className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl p-5 pr-16 text-sm font-bold text-gray-900 focus:border-indigo-600 outline-none transition-all"
                            />
                            <button 
                              type="submit"
                              disabled={tutorLoading}
                              className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-gray-900 text-white rounded-xl flex items-center justify-center hover:scale-105 active:scale-95 transition-all disabled:opacity-50"
                            >
                              <Send size={18} />
                            </button>
                          </form>
                          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest text-center mt-4">Powered by Gemini AI</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Add Custom Step Modal Popup overlay */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[999] flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="bg-white border border-gray-150 rounded-[2.5rem] w-full max-w-xl p-10 md:p-12 space-y-8 shadow-2xl relative animate-in zoom-in-95 duration-300">
            <div className="space-y-2">
              <h3 className="text-3xl font-black text-gray-900 tracking-tight">Add Custom Step</h3>
              <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Customize your placement learning roadmap</p>
            </div>
            
            <form onSubmit={handleAddCustomNode} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Step Label / Title</label>
                <input 
                  type="text"
                  required
                  placeholder="e.g., Logical Reasoning Advanced Techniques"
                  value={customNodeLabel}
                  onChange={(e) => setCustomNodeLabel(e.target.value)}
                  className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl p-4 text-sm font-bold text-gray-900 focus:border-indigo-600 outline-none"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Description</label>
                <textarea 
                  placeholder="Brief summary of what you want to study."
                  value={customNodeDesc}
                  onChange={(e) => setCustomNodeDesc(e.target.value)}
                  className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl p-4 text-sm font-bold text-gray-900 focus:border-indigo-600 outline-none h-24 resize-none"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">YouTube Video URL (Optional)</label>
                <input 
                  type="url"
                  placeholder="e.g., https://www.youtube.com/watch?v=..."
                  value={customNodeVideo}
                  onChange={(e) => setCustomNodeVideo(e.target.value)}
                  className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl p-4 text-sm font-bold text-gray-900 focus:border-indigo-600 outline-none"
                />
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="w-1/2 py-4 border-2 border-gray-200 hover:bg-gray-50 rounded-xl text-xs font-black uppercase tracking-widest text-gray-500 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-lg"
                >
                  Add Step
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        @media print {
          @page { margin: 10mm; }
          .print\\:hidden { display: none !important; }
        }
      `}</style>
    </div>
  );
};

export default RoadmapPage;
