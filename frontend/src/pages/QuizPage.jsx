import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../api/api';

const QuizPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const topic = queryParams.get('topic') || 'General';

  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState(null);
  const [msg, setMsg] = useState('');
  const [userAnswers, setUserAnswers] = useState([]);
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Fetch AI-generated questions on mount
  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const res = await api.post('/quiz/generate', { topic });
        setQuestions(res.data.questions);
        if (res.data.message) setMsg(res.data.message);
      } catch (err) {
        console.error('Quiz Fetch Error:', err);
        setError(err.response?.data?.message || 'Failed to load questions. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    fetchQuestions();
  }, [topic]);

  const handleNext = async () => {
    const q = questions[currentQ];
    const newAnswer = {
      question: q.question,
      selectedOption: selected,
      correctAnswer: q.answer,
      concept: q.concept
    };
    const allAnswers = [...userAnswers, newAnswer];
    setUserAnswers(allAnswers);

    if (currentQ + 1 < questions.length) {
      setCurrentQ(currentQ + 1);
      setSelected(null);
    } else {
      // Submit quiz to backend
      setSubmitting(true);
      try {
        const res = await api.post('/quiz/submit', { topic, userAnswers: allAnswers });
        setResult(res.data.result);
      } catch {
        setResult({ score: 0, correct: 0, total: questions.length, feedback: 'Error submitting', weakConcepts: [] });
      } finally {
        setSubmitting(false);
      }
    }
  };

  // ── LOADING ───────────────────────────────────────────────────
  if (loading) return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex items-center justify-center font-sans">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-[#888] text-sm">Generating AI questions for <span className="text-white">{topic}</span>...</p>
      </div>
    </div>
  );

  // ── ERROR ─────────────────────────────────────────────────────
  if (error) return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex items-center justify-center font-sans">
      <div className="text-center">
        <p className="text-red-500 mb-4">{error}</p>
        <button onClick={() => navigate('/practice')} className="text-[#888] hover:text-white text-sm">← Back to Practice</button>
      </div>
    </div>
  );

  // ── RESULT SCREEN ─────────────────────────────────────────────
  if (result) {
    const pct = Math.round(result.score);
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-white flex items-center justify-center p-6 font-sans">
        <div className="bg-[#0c0c0c] border border-[#1f1f1f] p-10 rounded-2xl shadow-2xl max-w-md w-full text-center">
          <div className="text-5xl mb-4">🏆</div>
          <h2 className="text-2xl font-bold mb-1">Quiz Complete!</h2>
          <p className="text-[#888] text-sm mb-6">Topic: <span className="text-white">{topic}</span></p>

          <div className={`text-6xl font-bold mb-2 ${pct >= 70 ? 'text-green-500' : pct >= 40 ? 'text-yellow-500' : 'text-red-500'}`}>
            {pct}%
          </div>
          <p className="text-[#888] text-sm mb-2">{result.correct} / {result.total} correct</p>
          <p className={`text-sm font-semibold mb-6 ${pct >= 70 ? 'text-green-400' : 'text-yellow-400'}`}>{result.feedback}</p>

          {result.weakConcepts?.length > 0 && (
            <div className="bg-[#111] border border-[#222] rounded-xl p-4 mb-6 text-left">
              <h3 className="text-xs uppercase tracking-wider font-semibold text-red-400 mb-2">Weak Areas to Revise</h3>
              <div className="flex flex-wrap gap-2">
                {result.weakConcepts.map((c, i) => (
                  <span key={i} className="text-[10px] bg-red-500/10 text-red-400 border border-red-500/20 px-2 py-1 rounded">{c}</span>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-3">
            <button onClick={() => navigate('/practice')} className="flex-1 bg-[#1a1a1a] border border-[#333] text-white py-3 rounded-lg text-sm font-semibold hover:bg-[#222]">
              More Tests
            </button>
            <button onClick={() => navigate('/analytics')} className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white py-3 rounded-lg text-sm font-semibold">
              View Analytics
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── QUIZ SCREEN ───────────────────────────────────────────────
  const question = questions[currentQ];
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex flex-col font-sans">
      <div className="border-b border-[#1f1f1f] bg-[#0c0c0c] p-4 flex justify-between items-center">
        <button onClick={() => navigate('/practice')} className="text-[#888] hover:text-white text-sm flex items-center gap-2">← Quit</button>
        <div className="font-bold text-cyan-400 text-sm">{topic}</div>
        <div className="text-sm font-medium text-yellow-500">{currentQ + 1} / {questions.length}</div>
      </div>

      {msg && (
        <div className="bg-indigo-600/20 border-b border-indigo-500/30 p-2 text-center text-[10px] text-indigo-400 font-bold uppercase tracking-wider animate-pulse">
           ⚠️ {msg}
        </div>
      )}

      {/* Progress Bar */}
      <div className="w-full bg-[#1a1a1a] h-1">
        <div className="bg-indigo-500 h-1 transition-all" style={{ width: `${((currentQ) / questions.length) * 100}%` }}></div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-2xl">
          <div className="bg-[#0c0c0c] border border-[#1f1f1f] p-8 md:p-12 rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.5)] relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-indigo-500 to-transparent opacity-50"></div>
            
            <p className="text-[10px] text-indigo-400 uppercase tracking-[0.2em] font-bold mb-6 opacity-80">Assessment • Question {currentQ + 1} of {questions.length}</p>
            
            <h2 className="text-xl md:text-2xl font-semibold mb-10 leading-snug text-white/95 tracking-tight whitespace-pre-wrap">
              {question.question}
            </h2>

            <div className="grid gap-4">
              {question.options.map((opt, i) => (
                <div key={i} onClick={() => setSelected(opt)}
                  className={`group p-5 rounded-2xl border transition-all duration-300 cursor-pointer flex items-center gap-5
                    ${selected === opt 
                      ? 'border-indigo-500 bg-indigo-500/10 shadow-[0_0_20px_rgba(99,102,241,0.1)]' 
                      : 'border-[#1f1f1f] bg-[#111] hover:border-[#333] hover:bg-[#151515]'}`}>
                  
                  <div className={`w-8 h-8 rounded-full border flex items-center justify-center text-xs font-bold transition-all
                    ${selected === opt 
                      ? 'border-indigo-500 bg-indigo-500 text-white' 
                      : 'border-[#333] !text-white bg-[#222] group-hover:border-[#555]'}`}>
                    {String.fromCharCode(65 + i)}
                  </div>
                  
                  <span className={`text-sm md:text-base transition-colors ${selected === opt ? 'text-white font-medium' : '!text-white group-hover:text-indigo-400'}`}>
                    {opt}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-8 flex justify-end">
              <button onClick={handleNext} disabled={!selected || submitting}
                className={`py-3 px-8 rounded-lg font-bold text-sm transition-colors
                  ${selected ? 'bg-blue-600 hover:bg-blue-500 text-white' : 'bg-[#222] text-[#555] cursor-not-allowed'}`}>
                {submitting ? 'Submitting...' : currentQ + 1 === questions.length ? 'Finish Quiz' : 'Next →'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuizPage;
