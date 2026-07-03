import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  BookOpen, Clock, HelpCircle, Play, ChevronLeft, ChevronRight, 
  CheckCircle, XCircle, Circle, Database, Terminal, Globe, 
  BrainCircuit, RotateCcw, BarChart2, Loader2, Code2, Sparkles
} from 'lucide-react';
import api from '../api/api';

const Practice = () => {
  const navigate = useNavigate();
  const [currentView, setCurrentView] = useState('hub');
  const [activeCategory, setActiveCategory] = useState('DBMS');
  const [activeTest, setActiveTest] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [loadingId, setLoadingId] = useState(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [testResult, setTestResult] = useState(null);
  const timerRef = useRef(null);

  const categories = [
    { id: 'DBMS', icon: <Database size={18} /> },
    { id: 'Operating Systems', icon: <Terminal size={18} /> },
    { id: 'Networks', icon: <Globe size={18} /> },
    { id: 'OOPS', icon: <Code2 size={18} /> },
    { id: 'Aptitude', icon: <BrainCircuit size={18} /> },
  ];

  const testsData = {
    DBMS: [
      { id: 'sql-1', name: 'SQL Fundamentals', qCount: 5, duration: 10, difficulty: 'Easy', color: 'bg-green-500', icon: <Database /> },
      { id: 'db-design', name: 'Database Design', qCount: 5, duration: 10, difficulty: 'Medium', color: 'bg-blue-500', icon: <Database /> },
    ],
    'Operating Systems': [
      { id: 'proc-1', name: 'Process Management', qCount: 5, duration: 10, difficulty: 'Medium', color: 'bg-purple-500', icon: <Terminal /> },
      { id: 'thrd-1', name: 'Process vs Thread', qCount: 5, duration: 10, difficulty: 'Medium', color: 'bg-blue-500', icon: <Terminal /> },
      { id: 'cpu-1', name: 'CPU Scheduling', qCount: 5, duration: 10, difficulty: 'Hard', color: 'bg-indigo-500', icon: <Terminal /> },
      { id: 'dead-1', name: 'Deadlock', qCount: 5, duration: 10, difficulty: 'Hard', color: 'bg-red-500', icon: <Terminal /> },
      { id: 'sync-1', name: 'Synchronization', qCount: 5, duration: 10, difficulty: 'Hard', color: 'bg-orange-500', icon: <Terminal /> },
    ],
    Networks: [
      { id: 'net-1', name: 'Network Fundamentals', qCount: 5, duration: 10, difficulty: 'Easy', color: 'bg-green-500', icon: <Globe /> },
      { id: 'osi-1', name: 'OSI Model', qCount: 5, duration: 10, difficulty: 'Medium', color: 'bg-blue-500', icon: <Globe /> },
      { id: 'tcp-1', name: 'TCP/IP Suite', qCount: 5, duration: 10, difficulty: 'Medium', color: 'bg-indigo-500', icon: <Globe /> },
      { id: 'topo-1', name: 'Network Topologies', qCount: 5, duration: 10, difficulty: 'Easy', color: 'bg-purple-500', icon: <Globe /> },
      { id: 'ip-1', name: 'IP Addressing Basics', qCount: 5, duration: 10, difficulty: 'Medium', color: 'bg-pink-500', icon: <Globe /> },
    ],
    OOPS: [
      { id: 'oops-1', name: 'Classes & Objects', qCount: 5, duration: 10, difficulty: 'Easy', color: 'bg-indigo-500', icon: <Code2 /> },
      { id: 'oops-2', name: 'Inheritance & Polymorphism', qCount: 5, duration: 12, difficulty: 'Medium', color: 'bg-purple-500', icon: <Code2 /> },
      { id: 'oops-3', name: 'Abstraction & Encapsulation', qCount: 5, duration: 10, difficulty: 'Medium', color: 'bg-blue-500', icon: <Code2 /> },
    ],
    Aptitude: [
      { id: 'log-1', name: 'Logical Reasoning', qCount: 5, duration: 10, difficulty: 'Medium', color: 'bg-blue-500', icon: <BrainCircuit /> },
      { id: 'quant-1', name: 'Quantitative Aptitude', qCount: 5, duration: 10, difficulty: 'Hard', color: 'bg-orange-500', icon: <BrainCircuit /> },
      { id: 'verbal-1', name: 'Verbal Ability', qCount: 5, duration: 10, difficulty: 'Medium', color: 'bg-indigo-500', icon: <BrainCircuit /> },
      { id: 'di-1', name: 'Data Interpretation', qCount: 5, duration: 10, difficulty: 'Medium', color: 'bg-pink-500', icon: <BrainCircuit /> },
      { id: 'puzzle-1', name: 'Puzzle Solving', qCount: 5, duration: 10, difficulty: 'Hard', color: 'bg-yellow-500', icon: <BrainCircuit /> },
    ]
  };

  useEffect(() => {
    if (currentView === 'active' && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && currentView === 'active') {
      submitTest();
    }
    return () => clearInterval(timerRef.current);
  }, [timeLeft, currentView]);

  const startTest = async (test) => {
    setLoadingId(test.id);
    try {
      const res = await api.post('/quiz/generate', { topic: test.name });
      if (res.data.success) {
        setQuestions(res.data.questions);
        setActiveTest(test);
        setCurrentQuestionIndex(0);
        setSelectedAnswers({});
        setTimeLeft(test.duration * 60);
        setCurrentView('active');
      }
    } catch (err) {
      console.error("Failed to generate quiz:", err);
      alert("AI is currently busy. Showing general technical questions instead.");
    } finally {
      setLoadingId(null);
    }
  };

  const submitTest = async () => {
    clearInterval(timerRef.current);
    setLoadingId('submitting');

    const userAnswers = questions.map((q, i) => ({
      question: q.question,
      selectedOption: selectedAnswers[i],
      correctAnswer: q.answer,
      concept: q.concept
    }));

    try {
      const res = await api.post('/quiz/submit', { 
        topic: activeTest.name, 
        userAnswers 
      });
      
      if (res.data.success) {
        setTestResult(res.data.result);
        setCurrentView('results');
      }
    } catch (err) {
      console.error("Failed to submit quiz:", err);
    } finally {
      setLoadingId(null);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-gray-50 py-16 px-6 font-sans">
      <div className="max-w-7xl mx-auto space-y-12">
        
        {/* HEADER SECTION */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-blue-100 text-blue-700 text-xs font-black uppercase tracking-widest shadow-sm">
            <BookOpen size={16} /> Comprehensive Practice Platform
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tight">Practice & Assessments Hub</h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto font-medium">Master core CS concepts with real-time AI assessments</p>
        </div>

        {/* HUB VIEW */}
        {currentView === 'hub' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex overflow-x-auto pb-4 gap-3 no-scrollbar scroll-smooth">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`flex items-center gap-3 px-8 py-4 rounded-2xl font-black text-sm uppercase tracking-widest transition-all shrink-0 ${
                    activeCategory === cat.id ? 'bg-indigo-600 text-white shadow-xl scale-105' : 'bg-white text-gray-500 border border-gray-200 hover:border-indigo-300'
                  }`}
                >
                  {cat.icon} {cat.id}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
              {testsData[activeCategory]?.map((test) => (
                <div key={test.id} className="bg-white rounded-[2.5rem] border border-gray-100 p-8 shadow-sm hover:shadow-2xl hover:scale-[1.02] transition-all duration-500 group">
                  <div className="flex justify-between items-start mb-8">
                    <div className="flex items-center gap-5">
                      <div className={`${test.color} w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-lg group-hover:rotate-6 transition-transform`}>
                        {test.icon}
                      </div>
                      <div>
                        <h3 className="text-2xl font-black text-gray-900 leading-tight">{test.name}</h3>
                        <div className="flex items-center gap-4 mt-2">
                           <div className="flex items-center gap-1.5 text-xs font-bold text-gray-400 uppercase tracking-widest">
                             <Clock size={14} /> {test.duration}m
                           </div>
                           <div className="flex items-center gap-1.5 text-xs font-bold text-gray-400 uppercase tracking-widest">
                             <HelpCircle size={14} /> {test.qCount}Q
                           </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <button 
                    disabled={loadingId !== null}
                    onClick={() => startTest(test)}
                    className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black text-sm uppercase tracking-widest flex items-center justify-center gap-3 shadow-lg hover:bg-indigo-700 active:scale-95 transition-all disabled:opacity-50"
                  >
                    {loadingId === test.id ? <Loader2 className="animate-spin" /> : <Play size={18} fill="white" />}
                    {loadingId === test.id ? "GENERATING QUIZ..." : "Start Test"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ACTIVE TEST VIEW */}
        {currentView === 'active' && activeTest && questions.length > 0 && (
          <div className="max-w-4xl mx-auto space-y-10 animate-in fade-in duration-500">
            <div className="bg-white rounded-3xl p-8 border border-gray-200 shadow-xl space-y-6">
              <div className="flex justify-between items-center">
                <div className="text-lg font-black text-gray-900 uppercase tracking-tight">
                  Question <span className="text-indigo-600">{currentQuestionIndex + 1}</span> of {questions.length}
                </div>
                <div className={`flex items-center gap-3 font-black text-xl ${timeLeft < 60 ? 'text-red-600' : 'text-indigo-600'}`}>
                  <Clock size={24} /> {formatTime(timeLeft)}
                </div>
              </div>
              <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 transition-all duration-300" 
                  style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
                ></div>
              </div>
            </div>

            <div className="bg-white rounded-[2.5rem] p-12 border border-gray-200 shadow-xl space-y-10">
              <div className="space-y-6">
                <h2 className="text-2xl font-black text-gray-900 leading-tight">
                  {questions[currentQuestionIndex].question}
                </h2>
              </div>

              <div className="grid gap-4">
                {questions[currentQuestionIndex].options.map((opt) => (
                  <div 
                    key={opt}
                    onClick={() => setSelectedAnswers({ ...selectedAnswers, [currentQuestionIndex]: opt })}
                    className={`p-6 rounded-2xl border-2 cursor-pointer transition-all flex items-center gap-4 ${
                      selectedAnswers[currentQuestionIndex] === opt ? 'border-indigo-600 bg-indigo-50 shadow-md' : 'border-gray-100 bg-gray-50 hover:border-gray-300'
                    }`}
                  >
                    <span className={`font-bold text-lg ${selectedAnswers[currentQuestionIndex] === opt ? 'text-indigo-700' : 'text-gray-700'}`}>
                      {opt}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex justify-between items-center pt-8 border-t border-gray-50">
                <button 
                  disabled={currentQuestionIndex === 0}
                  onClick={() => setCurrentQuestionIndex(prev => prev - 1)}
                  className="px-8 py-4 border-2 border-gray-200 text-gray-500 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-gray-100 disabled:opacity-30 transition-all"
                >
                  Previous
                </button>
                
                {currentQuestionIndex === questions.length - 1 ? (
                  <button 
                    disabled={loadingId !== null}
                    onClick={submitTest}
                    className="px-10 py-4 bg-green-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl hover:bg-green-700 active:scale-95 transition-all flex items-center gap-2"
                  >
                    {loadingId === 'submitting' && <Loader2 className="animate-spin" />} SUBMIT TEST
                  </button>
                ) : (
                  <button 
                    onClick={() => setCurrentQuestionIndex(prev => prev + 1)}
                    className="px-10 py-4 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl hover:bg-indigo-700 active:scale-95 transition-all"
                  >
                    Next
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* RESULTS VIEW */}
        {currentView === 'results' && testResult && (
          <div className="max-w-5xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-1000">
            <div className="bg-gradient-to-br from-green-600 to-indigo-700 rounded-[3.5rem] p-16 md:p-24 text-center text-white shadow-2xl relative overflow-hidden">
               <div className="relative z-10 space-y-8">
                 <h2 className="text-4xl font-black tracking-tight">{testResult.feedback}</h2>
                 <div className="inline-block bg-white/20 backdrop-blur-xl border border-white/30 rounded-[3rem] px-20 py-12 shadow-inner">
                    <div className="text-8xl font-black mb-2 tracking-tighter">{testResult.score}%</div>
                    <div className="text-xs font-black text-green-100 uppercase tracking-widest">Accuracy Score</div>
                 </div>
               </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               <div className="bg-white p-10 rounded-[2.5rem] border border-gray-100 shadow-xl flex items-center gap-6">
                  <div className="bg-green-100 p-5 rounded-2xl text-green-600"><CheckCircle size={32} /></div>
                  <div>
                    <div className="text-4xl font-black text-gray-900">{testResult.correct}</div>
                    <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Correct</div>
                  </div>
               </div>
               <div className="bg-white p-10 rounded-[2.5rem] border border-gray-100 shadow-xl flex items-center gap-6">
                  <div className="bg-red-100 p-5 rounded-2xl text-red-600"><XCircle size={32} /></div>
                  <div>
                    <div className="text-4xl font-black text-gray-900">{testResult.total - testResult.correct}</div>
                    <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Incorrect</div>
                  </div>
               </div>
            </div>

            {/* Detailed Question Review */}
            <div className="bg-white rounded-[2.5rem] p-10 border border-gray-100 shadow-xl space-y-8">
               <h3 className="text-2xl font-black text-gray-900 tracking-tight">Question Analysis & Explanations</h3>
               <div className="space-y-6">
                  {questions.map((q, idx) => {
                     const selected = selectedAnswers[idx];
                     const isCorrect = selected === q.answer;
                     return (
                        <div key={idx} className={`p-6 md:p-8 rounded-3xl border-2 transition-all ${isCorrect ? 'border-green-100 bg-green-50/20' : 'border-red-100 bg-red-50/20'}`}>
                           <div className="flex justify-between items-start gap-4 mb-4">
                              <div className="space-y-2">
                                 <span className="text-[10px] font-black text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-md uppercase tracking-wider">Question {idx + 1}</span>
                                 <h4 className="text-lg font-bold text-gray-900 leading-snug">{q.question}</h4>
                              </div>
                              <div className={`p-2 rounded-xl shrink-0 ${isCorrect ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                 {isCorrect ? <CheckCircle size={20} /> : <XCircle size={20} />}
                              </div>
                           </div>
                           
                           <div className="grid gap-3 mb-6">
                              {q.options.map((opt) => {
                                 const isOptionCorrect = opt === q.answer;
                                 const isOptionSelected = opt === selected;
                                 let optStyle = 'border-gray-150 bg-white text-gray-700';
                                 if (isOptionCorrect) {
                                    optStyle = 'border-green-500 bg-green-100/50 text-green-900 font-bold';
                                 } else if (isOptionSelected) {
                                    optStyle = 'border-red-500 bg-red-100/50 text-red-900 font-bold';
                                 }
                                 return (
                                    <div key={opt} className={`p-4 rounded-xl border flex items-center justify-between text-sm ${optStyle}`}>
                                       <span>{opt}</span>
                                       {isOptionCorrect && <span className="text-[10px] font-black uppercase text-green-700 bg-green-100 px-2 py-0.5 rounded tracking-wider">Correct Answer</span>}
                                       {isOptionSelected && !isOptionCorrect && <span className="text-[10px] font-black uppercase text-red-700 bg-red-100 px-2 py-0.5 rounded tracking-wider">Your Answer</span>}
                                    </div>
                                 );
                              })}
                           </div>

                           {/* Explanation */}
                           <div className="p-6 rounded-2xl bg-indigo-50/30 border border-indigo-100 space-y-3 shadow-sm mt-2">
                              <h5 className="text-xs font-black text-indigo-600 uppercase tracking-widest flex items-center gap-1.5 pb-2 border-b border-indigo-100/50">
                                 <Sparkles size={14} className="text-indigo-500" /> Explanation & Solution
                              </h5>
                              <div className="text-[15px] text-gray-700 font-medium leading-[1.8] whitespace-pre-wrap">
                                 {q.explanation || "No detailed explanation provided for this question."}
                              </div>
                           </div>
                        </div>
                     );
                  })}
               </div>
            </div>

            <div className="flex flex-col md:flex-row justify-center gap-6 pt-10">
               <button onClick={() => setCurrentView('hub')} className="px-12 py-5 bg-indigo-600 text-white rounded-2xl font-black text-lg shadow-2xl hover:opacity-90 active:scale-95 transition-all">
                  BACK TO HUB
               </button>
               <button onClick={() => navigate('/analytics')} className="px-12 py-5 border-2 border-indigo-600 text-indigo-600 rounded-2xl font-black text-lg hover:bg-indigo-50 active:scale-95 transition-all">
                  VIEW ANALYTICS
               </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Practice;
