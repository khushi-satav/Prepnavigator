import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/api';

const ReportPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const res = await api.get(`/interview/result/${id}`);
        setReport(res.data.report);
      } catch (err) {
        setError('Failed to load report. It might not be ready yet.');
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
  }, [id]);

  if (loading) return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  if (error) return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-6 text-center">
      <p className="text-red-500 mb-6">{error}</p>
      <button onClick={() => navigate('/history')} className="px-6 py-3 bg-[#1a1a1a] border border-[#333] rounded-xl">Back to History</button>
    </div>
  );

  return (
    <div className="min-h-screen bg-black text-white p-6 font-sans relative">
      <div className="absolute inset-0 opacity-[0.02] bg-[linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] bg-[size:60px_60px]"></div>
      
      <div className="max-w-4xl mx-auto py-10 print:p-0 print:my-0">
        <button onClick={() => navigate('/history')} className="mb-8 text-[#888] hover:text-white text-sm flex items-center gap-2 print:hidden">← Back to History</button>
        
        <div className="bg-[#0c0c0c] border border-[#1f1f1f] rounded-3xl p-8 md:p-12 shadow-2xl relative z-10 print:border-none print:shadow-none print:bg-white print:text-black">
          <div className="text-center mb-10">
            <div className="text-6xl mb-4 print:hidden">🎖️</div>
            <h2 className="text-3xl font-bold mb-2">Interview Performance Report</h2>
            <div className="flex items-center justify-center gap-3">
               <span className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider print:border-black print:text-black">{report.overallRating}</span>
               <span className="text-[#555] print:text-black">•</span>
               <span className="text-sm text-[#888] print:text-black">Targeted Role Assessment</span>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="bg-[#111] border border-[#222] rounded-2xl p-6 text-center print:bg-gray-100 print:border-black">
              <div className="text-3xl font-bold text-green-500 print:text-black">{report.totalScore}<span className="text-lg text-[#444] print:text-gray-600">/{report.maxScore || 70}</span></div>
              <div className="text-[#666] text-[10px] uppercase tracking-widest mt-2 font-bold print:text-black">Overall Score</div>
            </div>
            <div className="bg-[#111] border border-[#222] rounded-2xl p-6 text-center print:bg-gray-100 print:border-black">
              <div className="text-2xl font-bold text-blue-400 print:text-black">{report.confidenceLevel}</div>
              <div className="text-[#666] text-[10px] uppercase tracking-widest mt-2 font-bold print:text-black">Confidence</div>
            </div>
            <div className="bg-[#111] border border-[#222] rounded-2xl p-6 text-center print:bg-gray-100 print:border-black">
              <div className="text-2xl font-bold text-purple-400 print:text-black">{report.overallRating}</div>
              <div className="text-[#666] text-[10px] uppercase tracking-widest mt-2 font-bold print:text-black">Rating</div>
            </div>
          </div>

          {/* Summary Section */}
          <div className="mb-8 text-left">
            <h3 className="text-sm font-bold text-[#888] uppercase tracking-widest mb-3 flex items-center gap-2 print:text-black">
               <span className="w-1.5 h-4 bg-indigo-500 rounded-full print:hidden"></span> Executive Summary
            </h3>
            <p className="text-[#aaa] text-sm leading-relaxed bg-[#111] p-5 rounded-2xl border border-[#222] print:bg-white print:text-black print:p-0 print:border-none">
              {report.summary}
            </p>
          </div>

          {/* Strengths & Weaknesses */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 text-left">
             <div>
               <h3 className="text-xs font-bold text-green-500 uppercase tracking-widest mb-3 flex items-center gap-2 print:text-black">
                  ✨ Key Strengths
               </h3>
               <div className="space-y-2">
                 {report.strengths?.map((s, i) => (
                   <div key={i} className="flex gap-3 text-xs text-[#aaa] bg-green-500/5 border border-green-500/10 p-3 rounded-xl print:text-black print:bg-white print:p-1 print:border-none">
                      <span className="text-green-500 font-bold print:hidden">✓</span> {s}
                   </div>
                 ))}
               </div>
             </div>
             <div>
               <h3 className="text-xs font-bold text-yellow-500 uppercase tracking-widest mb-3 flex items-center gap-2 print:text-black">
                  🚩 Areas to Improve
               </h3>
               <div className="space-y-2">
                 {report.improvementAreas?.map((a, i) => (
                   <div key={i} className="flex gap-3 text-xs text-[#aaa] bg-yellow-500/5 border border-yellow-500/10 p-3 rounded-xl print:text-black print:bg-white print:p-1 print:border-none">
                      <span className="text-yellow-500 font-bold print:hidden">!</span> {a}
                   </div>
                 ))}
               </div>
             </div>
          </div>

          {/* Question Breakdown */}
          <div className="mb-8 text-left">
            <h3 className="text-sm font-bold text-[#888] uppercase tracking-widest mb-3 print:text-black">Question Breakdown</h3>
            <div className="space-y-3">
              {report.questionBreakdown?.map((item, i) => (
                <div key={i} className="bg-[#111] border border-[#222] p-4 rounded-xl flex items-center justify-between gap-4 print:bg-white print:border-gray-200 print:text-black">
                   <div className="flex-1">
                      <p className="text-xs text-white font-medium mb-1 print:text-black">{item.question}</p>
                      <p className="text-[10px] text-[#666] print:text-gray-500">{item.remark}</p>
                   </div>
                   <div className={`text-sm font-bold px-3 py-1 rounded-lg ${item.score >= 7 ? 'text-green-400 bg-green-400/10' : 'text-yellow-400 bg-yellow-400/10'} print:text-black print:bg-gray-100`}>
                      {item.score}/10
                   </div>
                </div>
              ))}
            </div>
          </div>

          {/* Final Verdict */}
          <div className="bg-indigo-600/10 border border-indigo-500/20 rounded-2xl p-6 mb-8 text-left print:bg-white print:border-none print:p-0">
            <h3 className="text-sm font-bold text-indigo-400 uppercase tracking-widest mb-2 print:text-black">Final Verdict</h3>
            <p className="text-[#aaa] text-sm italic print:text-black">"{report.finalVerdict}"</p>
          </div>

          <div className="flex gap-4 print:hidden">
             <button onClick={() => window.print()} className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-4 rounded-2xl shadow-[0_0_20px_rgba(79,70,229,0.3)] transition-all">
                Download PDF Report
             </button>
             <button onClick={() => navigate('/history')} className="flex-1 bg-[#1a1a1a] border border-[#333] hover:bg-[#222] text-white font-bold py-4 rounded-2xl transition-all">
                Back to History
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportPage;
