import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../api/api';

const History = () => {
  const navigate = useNavigate();
  const [roadmaps, setRoadmaps] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [roadmapRes, interviewRes, quizRes] = await Promise.all([
          api.get('/roadmap/history'),
          api.get('/interview/history'),
          api.get('/quiz/history')
        ]);
        setRoadmaps(roadmapRes.data.history || []);
        setInterviews(interviewRes.data.history || []);
        setQuizzes(quizRes.data.history || []);
      } catch (err) {
        console.error('Error fetching history:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Prepare chart data from quizzes
  const chartData = quizzes.slice(0, 7).reverse().map(q => ({
    date: new Date(q.createdAt).toLocaleDateString('en-US', { day: 'numeric', month: 'short' }),
    score: q.score
  }));

  if (loading) return (
    <div className="min-h-[400px] flex items-center justify-center text-[#888]">
       <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mr-3"></div>
       Loading history...
    </div>
  );

  return (
    <div className="space-y-10 max-w-5xl mx-auto pb-20">
      
      {/* Performance Trend Chart */}
      <section>
        <div className="flex items-center justify-between mb-6">
           <h2 className="text-xl font-bold text-indigo-400">Performance Analytics</h2>
        </div>
        <div className="bg-[#0a0a0a] border border-[#1f1f1f] rounded-2xl p-6 shadow-2xl relative overflow-hidden">
          <div className="absolute inset-0 opacity-[0.02] bg-[linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] bg-[size:40px_40px]"></div>
          <h3 className="text-center text-[#555] font-bold mb-8 text-xs uppercase tracking-widest">Recent Quiz Trend</h3>
          <div className="h-[250px] w-full">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f1f1f" vertical={false} />
                  <XAxis dataKey="date" stroke="#444" tick={{ fill: '#444', fontSize: 10 }} />
                  <YAxis stroke="#444" tick={{ fill: '#444', fontSize: 10 }} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0c0c0c', border: '1px solid #222', borderRadius: '12px', fontSize: '12px' }}
                    itemStyle={{ color: '#6366f1' }}
                  />
                  <Line type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={3} dot={{ fill: '#6366f1', r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-[#333] text-sm">No assessment data yet.</div>
            )}
          </div>
        </div>
      </section>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Interview History */}
        <section>
          <h2 className="text-lg font-bold text-yellow-500 mb-6 flex items-center gap-2">
             <span className="w-1 h-5 bg-yellow-500 rounded-full"></span> Mock Interviews
          </h2>
          <div className="bg-[#0a0a0a] border border-[#1f1f1f] rounded-2xl overflow-hidden shadow-2xl">
            {interviews.length > 0 ? (
              <div className="divide-y divide-[#1f1f1f]">
                {interviews.map((item, idx) => (
                  <div key={idx} className="p-5 hover:bg-[#111] transition-colors flex justify-between items-center group">
                    <div>
                      <div className="text-white text-sm font-semibold group-hover:text-yellow-500 transition-colors">{item.role}</div>
                      <div className="text-[#555] text-[10px] mt-1">
                        {new Date(item.createdAt).toLocaleString()} · <span className={item.status === 'completed' ? 'text-green-500' : 'text-yellow-500'}>{item.status}</span>
                        {item.status === 'completed' && <span className="ml-2 text-indigo-400 group-hover:underline cursor-pointer" onClick={() => navigate(`/report/${item._id}`)}>View Report →</span>}
                      </div>
                    </div>
                    {item.overallStats && (
                      <div className="text-right text-xs font-bold text-white bg-[#1a1a1a] px-3 py-1.5 rounded-lg border border-[#333]">
                         {item.overallStats.totalScore}/70
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-10 text-center text-[#444] text-sm">No interviews recorded.</div>
            )}
          </div>
        </section>

        {/* Roadmap History List */}
        <section>
          <h2 className="text-lg font-bold text-blue-400 mb-6 flex items-center gap-2">
             <span className="w-1 h-5 bg-blue-400 rounded-full"></span> Your Roadmaps
          </h2>
          <div className="bg-[#0a0a0a] border border-[#1f1f1f] rounded-2xl overflow-hidden shadow-2xl">
            {roadmaps.length > 0 ? (
              <div className="divide-y divide-[#1f1f1f]">
                {roadmaps.map((item, idx) => (
                  <div key={idx} className="p-5 hover:bg-[#111] transition-colors flex flex-col gap-1 cursor-pointer group">
                    <div className="text-white text-sm font-semibold group-hover:text-blue-400 transition-colors">{item.title || item.topic}</div>
                    <div className="text-[#555] text-[10px]">{new Date(item.createdAt).toLocaleString()}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-10 text-center text-[#444] text-sm">No roadmaps generated.</div>
            )}
          </div>
        </section>
      </div>

    </div>
  );
};

export default History;
