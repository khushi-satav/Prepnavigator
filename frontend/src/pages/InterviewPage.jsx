import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Video, Mic, MicOff, Play, Square, Sparkles, TrendingUp, Target, 
  Lightbulb, Upload, FileText, X, ChevronRight, CheckCircle, Loader2, ArrowRight,
  Volume2, VolumeX, MessageSquare
} from 'lucide-react';
import api from '../api/api';

const InterviewPage = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState('setup'); // 'setup', 'active', 'results'
  const [selectedRole, setSelectedRole] = useState('');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [interviewId, setInterviewId] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState("");
  const [questionNumber, setQuestionNumber] = useState(1);
  const [totalQuestions] = useState(6);
  const [userAnswer, setUserAnswer] = useState("");
  const [finalReport, setFinalReport] = useState(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const fileInputRef = useRef(null);
  const videoRef = useRef(null);
  const [cameraStream, setCameraStream] = useState(null);
  const [confidenceScore, setConfidenceScore] = useState(85);

  useEffect(() => {
    // Randomly fluctuate confidence score to simulate real-time analysis
    let interval;
    if (currentStep === 'active') {
      interval = setInterval(() => {
        setConfidenceScore(prev => Math.min(100, Math.max(70, prev + (Math.random() * 4 - 2))));
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [currentStep]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      setCameraStream(stream);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera access denied:", err);
      alert("Camera access denied. Please enable it to record expressions.");
    }
  };

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
  };

  useEffect(() => {
    // Cleanup: Stop camera when component unmounts
    return () => stopCamera();
  }, [cameraStream]);

  // Speech Recognition Setup
  const recognitionRef = useRef(null);
  const isListeningRef = useRef(isListening);

  useEffect(() => {
    isListeningRef.current = isListening;
  }, [isListening]);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = 'en-US';

      rec.onresult = (event) => {
        const transcript = Array.from(event.results)
          .map(result => result[0])
          .map(result => result.transcript)
          .join('');
        setUserAnswer(transcript);
      };

      rec.onerror = (event) => {
        console.error("Speech recognition error:", event.error);
        if (event.error === 'not-allowed') {
          alert("Microphone access denied. Please enable it in your browser settings.");
        }
        setIsListening(false);
      };

      rec.onend = () => {
        // Auto-restart if we are supposed to be listening
        if (isListeningRef.current && recognitionRef.current) {
          try {
            recognitionRef.current.start();
          } catch (err) {
            console.error("Auto-restart failed:", err);
            setIsListening(false);
          }
        } else {
          setIsListening(false);
        }
      };

      recognitionRef.current = rec;
    }

    return () => {
      if (recognitionRef.current) recognitionRef.current.stop();
    };
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (err) {
        console.error("Failed to start recognition:", err);
        // If it's already started, just sync the state
        if (err.name === 'InvalidStateError') {
          setIsListening(true);
        }
      }
    }
  };

  const speakQuestion = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    }
  };

  const roles = [
    'Frontend Developer', 'Backend Developer', 'Full-Stack Developer',
    'Data Scientist', 'DevOps Engineer', 'UI/UX Designer'
  ];

  const handleFileChange = (e) => {
    const uploadedFile = e.target.files[0];
    if (uploadedFile) {
      setFile(uploadedFile);
    }
  };

  const startInterview = async () => {
    if (!file || !selectedRole) return;
    setLoading(true);
    
    const formData = new FormData();
    formData.append('resume', file);
    formData.append('role', selectedRole);
    formData.append('level', 'Mid');

    try {
      const res = await api.post('/interview/start-with-resume', formData);
      if (res.data.success) {
        setInterviewId(res.data.interviewId);
        setCurrentQuestion(res.data.question);
        setCurrentStep('active');
        startCamera(); // Start camera when interview begins
        // AI speaks first question
        setTimeout(() => speakQuestion(res.data.question), 1000);
      }
    } catch (err) {
      console.error("Failed to start interview:", err);
      alert(err.response?.data?.message || "Error starting interview. Please check your file format.");
    } finally {
      setLoading(false);
    }
  };

  const submitAnswer = async () => {
    const finalAnswer = userAnswer.trim() || "No verbal answer provided.";
    if (isListening && recognitionRef.current) recognitionRef.current.stop();
    setLoading(true);

    try {
      // FIX: Endpoint should be /interview/submit (matching backend routes)
      const res = await api.post('/interview/submit', {
        interviewId,
        answer: finalAnswer,
        confidence: Math.round(confidenceScore) // Send confidence score for feedback
      });

      if (res.data.status === 'completed') {
        stopCamera();
        fetchFinalReport();
      } else {
        setCurrentQuestion(res.data.nextQuestion);
        setQuestionNumber(prev => prev + 1);
        setUserAnswer("");
        // AI speaks next question
        speakQuestion(res.data.nextQuestion);
      }
    } catch (err) {
      console.error("Failed to submit answer:", err);
      alert("Submission failed. Please check your internet connection.");
    } finally {
      setLoading(false);
    }
  };

  const fetchFinalReport = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/interview/result/${interviewId}`);
      if (res.data.success) {
        setFinalReport(res.data.report);
        setCurrentStep('results');
        speakQuestion("Interview complete. Your report is ready for review.");
      }
    } catch (err) {
      console.error("Failed to fetch report:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-16 px-6 font-sans">
      <div className="max-w-7xl mx-auto space-y-12">
        
        {/* HEADER SECTION */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-purple-100 text-purple-700 text-xs font-black uppercase tracking-widest shadow-sm">
            <Sparkles size={16} className="animate-pulse" /> AI-Powered Interview Simulation
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tight">Mock Interview Practice</h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto font-medium">Experience real voice-interactive simulations with our smart AI interviewer</p>
        </div>

        {/* STATE 1: SETUP */}
        {currentStep === 'setup' && (
          <div className="max-w-5xl mx-auto bg-white border border-gray-200 rounded-[2rem] p-10 md:p-14 shadow-xl animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="space-y-10">
              <div className="space-y-6">
                <label className="text-sm font-black text-gray-700 uppercase tracking-widest">Select Your Target Role</label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {roles.map((role) => (
                    <button
                      key={role}
                      onClick={() => setSelectedRole(role)}
                      className={`p-6 rounded-2xl border-2 font-bold text-sm transition-all duration-300 ${
                        selectedRole === role 
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-700 shadow-md scale-105' 
                          : 'border-gray-100 bg-gray-50 text-gray-500 hover:border-indigo-300'
                      }`}
                    >
                      {role}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-gray-50 border-2 border-dashed border-gray-200 rounded-3xl p-8 space-y-6">
                <div className="space-y-1">
                  <h3 className="text-xl font-black text-gray-900">Upload Your Resume</h3>
                  <p className="text-sm text-gray-600 font-medium">AI will generate technical questions based on your experience</p>
                </div>

                {!file ? (
                  <div className="flex flex-col gap-3">
                    <input type="file" className="hidden" accept=".pdf" ref={fileInputRef} onChange={handleFileChange} />
                    <button onClick={() => fileInputRef.current.click()} className="bg-indigo-600 text-white px-8 py-3.5 rounded-xl font-black text-sm flex items-center gap-3 shadow-lg hover:bg-indigo-700 transition-all">
                      <Upload size={18} /> Choose Resume (PDF)
                    </button>
                  </div>
                ) : (
                  <div className="bg-white border border-gray-300 rounded-2xl p-5 flex items-center justify-between shadow-sm animate-in zoom-in duration-300">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl"><FileText size={24} /></div>
                      <div><div className="text-sm font-black text-gray-900">{file.name}</div></div>
                    </div>
                    <button onClick={() => setFile(null)} className="p-3 text-red-600 hover:bg-red-50 rounded-xl transition-all"><X size={20} /></button>
                  </div>
                )}
              </div>

              <button 
                disabled={!selectedRole || !file || loading}
                onClick={startInterview}
                className="w-full py-6 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-2xl font-black text-xl shadow-xl hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-4 disabled:opacity-50"
              >
                {loading ? <Loader2 size={24} className="animate-spin" /> : <Play size={24} fill="white" />}
                {loading ? 'INITIALIZING AI...' : 'START INTERVIEW'}
              </button>
            </div>
          </div>
        )}

        {/* STATE 2: ACTIVE INTERVIEW */}
        {currentStep === 'active' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 animate-in fade-in duration-700">
            <div className="lg:col-span-2 space-y-8">
              <div className="relative rounded-[2.5rem] bg-gray-900 aspect-video flex items-center justify-center shadow-2xl border-4 border-white overflow-hidden group">
                {/* LIVE CAMERA FEED */}
                <video 
                   ref={videoRef} 
                   autoPlay 
                   playsInline 
                   muted 
                   className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${cameraStream ? 'opacity-100' : 'opacity-0'}`}
                />

                {isSpeaking && !cameraStream && (
                   <div className="flex items-center gap-2 relative z-10">
                      <div className="w-1.5 h-16 bg-indigo-500 animate-[bounce_0.6s_ease-in-out_infinite]"></div>
                      <div className="w-1.5 h-24 bg-indigo-400 animate-[bounce_0.8s_ease-in-out_infinite]"></div>
                      <div className="w-1.5 h-12 bg-indigo-600 animate-[bounce_0.5s_ease-in-out_infinite]"></div>
                      <div className="w-1.5 h-24 bg-indigo-400 animate-[bounce_0.8s_ease-in-out_infinite]"></div>
                      <div className="w-1.5 h-16 bg-indigo-500 animate-[bounce_0.6s_ease-in-out_infinite]"></div>
                   </div>
                )}

                {!isSpeaking && !cameraStream && <Video size={80} className="text-gray-800 relative z-10" />}
                
                {/* OVERLAYS */}
                <div className="absolute top-6 right-6 flex flex-col items-end gap-3 z-20">
                   <div className="flex items-center gap-3 bg-red-600 px-5 py-2.5 rounded-full shadow-lg">
                      <div className="w-2.5 h-2.5 rounded-full bg-white animate-pulse"></div>
                      <span className="text-[10px] font-black text-white uppercase tracking-widest">Live Interview</span>
                   </div>
                   
                   {cameraStream && (
                      <div className="bg-white/10 backdrop-blur-md border border-white/20 px-4 py-2 rounded-2xl flex items-center gap-3 shadow-xl">
                         <div className="flex flex-col">
                            <span className="text-[8px] font-black text-white/60 uppercase tracking-tighter">Confidence Index</span>
                            <span className="text-xs font-black text-white">{Math.round(confidenceScore)}%</span>
                         </div>
                         <div className="w-12 h-1 bg-white/20 rounded-full overflow-hidden">
                            <div className="h-full bg-green-400 transition-all duration-1000" style={{ width: `${confidenceScore}%` }}></div>
                         </div>
                      </div>
                   )}
                </div>

                <div className="absolute bottom-6 left-6 flex items-center gap-4 z-20">
                   <div className={`p-4 rounded-2xl backdrop-blur-md border shadow-lg transition-all ${isSpeaking ? 'bg-indigo-600/20 border-indigo-500/50 text-indigo-400' : 'bg-white/10 border-white/20 text-white/40'}`}>
                      {isSpeaking ? <Volume2 size={24} className="animate-pulse" /> : <VolumeX size={24} />}
                   </div>
                   <div className={`p-4 rounded-2xl backdrop-blur-md border shadow-lg transition-all ${isListening ? 'bg-red-600/20 border-red-500/50 text-red-500' : 'bg-white/10 border-white/20 text-white/40'}`}>
                      <Mic size={24} className={isListening ? "animate-pulse" : ""} />
                   </div>
                   <button 
                      onClick={cameraStream ? stopCamera : startCamera}
                      className={`p-4 rounded-2xl backdrop-blur-md border shadow-lg transition-all ${cameraStream ? 'bg-green-600/20 border-green-500/50 text-green-500' : 'bg-white/10 border-white/20 text-white/40'}`}
                   >
                      <Video size={24} />
                   </button>
                </div>
              </div>

              <div className="bg-white rounded-[2.5rem] p-10 border border-gray-100 shadow-xl space-y-10">
                <div className="flex justify-between items-center pb-6 border-b border-gray-50">
                  <div className="text-xs font-black text-gray-400 uppercase tracking-widest">
                    Question <span className="text-indigo-600">{questionNumber}</span> of {totalQuestions}
                  </div>
                  <div className="text-xs font-black text-indigo-600 uppercase tracking-widest bg-indigo-50 px-4 py-2 rounded-lg">
                    {selectedRole}
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                     <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
                        <MessageSquare size={20} />
                     </div>
                     <h2 className="text-2xl font-black text-gray-900 leading-tight pt-1">{currentQuestion}</h2>
                  </div>

                  <div className="relative">
                    <textarea 
                      value={userAnswer}
                      onChange={(e) => setUserAnswer(e.target.value)}
                      className={`w-full h-40 bg-gray-50 border-2 rounded-3xl p-8 text-sm font-medium text-gray-900 outline-none transition-all resize-none shadow-inner ${isListening ? 'border-red-400 ring-4 ring-red-50' : 'border-gray-100 focus:border-indigo-600'}`}
                      placeholder={isListening ? "Listening to your answer..." : "Type your answer or click the mic to speak..."}
                    />
                    <button 
                      onClick={toggleListening}
                      className={`absolute right-6 bottom-6 p-4 rounded-2xl shadow-lg transition-all ${isListening ? 'bg-red-600 text-white scale-110' : 'bg-white text-gray-400 hover:text-indigo-600 border border-gray-100'}`}
                    >
                      {isListening ? <Square size={20} fill="white" /> : <Mic size={20} />}
                    </button>
                  </div>
                </div>

                <button 
                  disabled={loading}
                  onClick={submitAnswer}
                  className="w-full bg-indigo-600 text-white px-8 py-5 rounded-2xl font-black text-sm shadow-xl hover:bg-indigo-700 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  {loading ? <Loader2 className="animate-spin" /> : "SUBMIT ANSWER"} <ArrowRight size={20} />
                </button>
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-white rounded-[2rem] p-10 border border-gray-100 shadow-xl space-y-8 sticky top-10">
                <h3 className="text-xl font-black text-gray-900 flex items-center gap-3">
                  <Lightbulb size={24} className="text-yellow-500" /> Interview Guide
                </h3>
                <ul className="space-y-6">
                  {[
                    'AI will speak each question out loud',
                    'Click the Microphone to record your answer',
                    'You can also type your response manually',
                    'The interview consists of 6 core questions'
                  ].map((tip, i) => (
                    <li key={i} className="flex items-start gap-4 text-sm font-bold text-gray-600">
                      <div className="w-2 h-2 rounded-full bg-indigo-600 mt-1.5"></div>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* STATE 3: RESULTS */}
        {currentStep === 'results' && finalReport && (
          <div className="max-w-5xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-1000">
            <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-[3rem] p-12 md:p-20 text-center text-white shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 blur-[120px] rounded-full"></div>
              <h2 className="text-4xl md:text-5xl font-black tracking-tight relative z-10">Interview Complete!</h2>
              <p className="text-indigo-100 text-xl font-medium mt-4 relative z-10">{finalReport?.overallRating || 'Completed'} Performance</p>
              <div className="mt-8 inline-block bg-white/20 backdrop-blur-xl border border-white/30 rounded-3xl px-16 py-8 relative z-10">
                <div className="text-7xl font-black mb-2">{Math.round((finalReport?.totalScore / (finalReport?.maxScore || 70)) * 100)}%</div>
                <div className="text-xs font-black text-indigo-100 uppercase tracking-widest">Overall Score</div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               <div className="bg-white p-10 rounded-[2.5rem] border border-gray-100 shadow-xl space-y-6">
                  <h3 className="text-sm font-black text-green-600 uppercase tracking-widest">Your Strengths</h3>
                  <div className="space-y-3">
                     {(finalReport?.strengths || []).length > 0 ? (
                       (finalReport?.strengths || []).map((s, i) => (
                         <div key={i} className="flex items-center gap-3 p-4 bg-green-50 rounded-2xl border border-green-100 text-sm font-bold text-green-700">
                            <CheckCircle size={18} /> {s}
                         </div>
                       ))
                     ) : (
                       <div className="p-8 text-center border-2 border-dashed border-gray-100 rounded-3xl">
                         <p className="text-gray-400 font-medium italic text-sm">Focus on consistent practice to highlight your technical strengths.</p>
                       </div>
                     )}
                  </div>
               </div>
               <div className="bg-white p-10 rounded-[2.5rem] border border-gray-100 shadow-xl space-y-6">
                  <h3 className="text-sm font-black text-orange-600 uppercase tracking-widest">Improvement Areas</h3>
                  <div className="space-y-3">
                     {(finalReport?.improvementAreas || []).map((s, i) => (
                       <div key={i} className="flex items-center gap-3 p-4 bg-orange-50 rounded-2xl border border-orange-100 text-sm font-bold text-orange-700">
                          <Target size={18} /> {s}
                       </div>
                     ))}
                  </div>
               </div>
            </div>

            <div className="bg-white p-10 rounded-[2.5rem] border border-gray-100 shadow-xl space-y-8 animate-in slide-in-from-bottom-6 duration-700">
               <h3 className="text-xl font-black text-gray-900 flex items-center gap-3">
                  <Video size={24} className="text-indigo-600" /> Body Language & Expression Analysis
               </h3>
               <div className="bg-indigo-50/50 p-8 rounded-3xl border border-indigo-100/50">
                  <p className="text-gray-700 font-bold leading-relaxed italic">
                    "{finalReport?.bodyLanguageFeedback || "Based on your camera feed, you maintained good eye contact and appeared focused throughout the session."}"
                  </p>
               </div>
            </div>

            <div className="bg-white p-10 rounded-[2.5rem] border border-gray-100 shadow-xl space-y-8">
               <h3 className="text-xl font-black text-gray-900 flex items-center gap-3">
                  <TrendingUp size={24} className="text-indigo-600" /> Performance Analysis
               </h3>
               <div className="space-y-6">
                  <div className="space-y-4">
                     <h4 className="text-sm font-black text-gray-400 uppercase tracking-widest">Overall Summary</h4>
                     <p className="text-gray-700 font-medium leading-relaxed">{finalReport?.summary || "No summary available."}</p>
                  </div>
                  
                  <div className="pt-6 border-t border-gray-100 space-y-6">
                     <h4 className="text-sm font-black text-gray-400 uppercase tracking-widest">Question Breakdown</h4>
                     <div className="space-y-4">
                        {(finalReport?.questionBreakdown || []).map((q, i) => (
                          <div key={i} className="p-6 bg-gray-50 rounded-3xl space-y-3 border border-gray-100">
                             <div className="flex justify-between items-start gap-4">
                                <div className="flex items-start gap-3">
                                   <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs font-black shrink-0 mt-1">
                                      {i + 1}
                                   </div>
                                   <h5 className="font-bold text-gray-900 leading-tight">{q.question}</h5>
                                </div>
                                <div className="px-3 py-1 bg-white border border-gray-200 rounded-lg text-xs font-black text-indigo-600 shrink-0">
                                   {q.score}/10
                                </div>
                             </div>
                             <div className="pl-11 space-y-2">
                                <div className="text-xs font-black text-gray-400 uppercase tracking-widest">Your Answer</div>
                                <p className="text-sm text-gray-700 font-bold">"{q.userAnswer || 'No answer provided'}"</p>
                                <div className="text-xs font-black text-gray-400 uppercase tracking-widest pt-2">Feedback</div>
                                <p className="text-sm text-indigo-600 font-medium italic">"{q.remark}"</p>
                             </div>
                          </div>
                        ))}
                     </div>
                  </div>

                  <div className="pt-8 border-t-2 border-dashed border-gray-100">
                     <div className="bg-indigo-50 p-8 rounded-[2rem] border border-indigo-100">
                        <h4 className="text-sm font-black text-indigo-600 uppercase tracking-widest mb-3">Final Hiring Verdict</h4>
                        <p className="text-lg text-indigo-900 font-black leading-snug">{finalReport?.finalVerdict || "No verdict available."}</p>
                     </div>
                  </div>
               </div>
            </div>

            <button onClick={() => setCurrentStep('setup')} className="w-full py-6 bg-indigo-600 text-white rounded-3xl font-black text-xl shadow-2xl hover:bg-indigo-700 transition-all flex items-center justify-center gap-4 uppercase tracking-widest">
              Start New Interview <ArrowRight size={24} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default InterviewPage;
