import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  LineChart, Line, Area, AreaChart
} from 'recharts';
import {
  TrendingUp, CheckCircle, Target, Clock, BookOpen, Calendar,
  Sparkles, Download, Lightbulb, ChevronRight, Zap, Award,
  BarChart2, Brain, Flame, Star, ArrowUpRight
} from 'lucide-react';
import api from '../api/api';

/* ─── Circular Progress Ring ───────────────────────────────────── */
const CircleRing = ({ pct = 0, size = 120, stroke = 10, color = '#a78bfa' }) => {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth={stroke} />
      <circle
        cx={size / 2} cy={size / 2} r={r} fill="none"
        stroke={color} strokeWidth={stroke}
        strokeDasharray={circ} strokeDashoffset={offset}
        strokeLinecap="round"
        style={{ transition: 'stroke-dashoffset 1.2s ease' }}
      />
    </svg>
  );
};

/* ─── Stat Card ─────────────────────────────────────────────────── */
const StatCard = ({ label, value, sub, icon: Icon, color, ring, delay = 0 }) => (
  <div
    className="analytics-stat-card"
    style={{ animationDelay: `${delay}ms` }}
  >
    <div className="stat-card-glow" style={{ background: color }} />
    <div className="stat-card-inner">
      <div className="stat-icon-wrap" style={{ background: `${color}22` }}>
        <Icon size={22} style={{ color }} />
      </div>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-sub" style={{ color: `${color}cc` }}>{sub}</div>
    </div>
    {ring !== undefined && (
      <div className="stat-ring-wrap">
        <CircleRing pct={ring} size={80} stroke={7} color={color} />
        <span className="stat-ring-pct" style={{ color }}>{ring}%</span>
      </div>
    )}
  </div>
);

/* ─── Custom Tooltip ─────────────────────────────────────────────── */
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'rgba(15,15,30,0.95)',
      border: '1px solid rgba(167,139,250,0.3)',
      borderRadius: 16, padding: '12px 18px',
      backdropFilter: 'blur(12px)', boxShadow: '0 20px 40px rgba(0,0,0,0.5)'
    }}>
      <p style={{ color: '#a78bfa', fontWeight: 800, fontSize: 11, textTransform: 'uppercase', letterSpacing: 2 }}>{label}</p>
      <p style={{ color: '#fff', fontWeight: 900, fontSize: 22, marginTop: 4 }}>{payload[0].value}%</p>
    </div>
  );
};

/* ─── Main Component ─────────────────────────────────────────────── */
const Analytics = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('Last 30 Days');
  const [data, setData] = useState({
    totalAssessments: 0, avgScore: 0, totalRoadmaps: 0,
    totalQuizzes: 0, totalInterviews: 0,
    quizPerformance: [], topSkills: [], weakConcepts: []
  });

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await api.get('/dashboard/analytics');
        if (res.data.success) setData(res.data.analytics);
      } catch (err) {
        console.error("Failed to fetch analytics:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="analytics-loading">
        <div className="loading-orb" />
        <p>Loading your insights...</p>
      </div>
    );
  }

  const avgScore = data.avgScore || 0;
  const scoreColor = avgScore >= 70 ? '#34d399' : avgScore >= 40 ? '#fbbf24' : '#f87171';
  const scoreLabel = avgScore >= 70 ? '🔥 Excellent!' : avgScore >= 40 ? '📈 Good Progress' : '💪 Keep Going!';

  const radarData = data.quizPerformance?.slice(0, 6).map(q => ({
    subject: q.topic?.split(' ')[0] || q.topic,
    score: q.avgScore || 0,
  })) || [];

  return (
    <div className="analytics-root">
      {/* Ambient blobs */}
      <div className="blob blob-1" />
      <div className="blob blob-2" />
      <div className="blob blob-3" />

      <div className="analytics-container">

        {/* ── HEADER ────────────────────────────────────────────── */}
        <div className="analytics-header">
          <div className="header-left">
            <div className="header-badge">
              <TrendingUp size={14} /> Performance Insights
            </div>
            <h1 className="header-title">Performance<br /><span className="gradient-text">Analytics</span></h1>
            <p className="header-sub">Track your growth, crush your goals 🚀</p>
          </div>
          <div className="header-right">
            <div className="score-hero">
              <CircleRing pct={avgScore} size={160} stroke={12} color={scoreColor} />
              <div className="score-center">
                <span className="score-num" style={{ color: scoreColor }}>{avgScore}%</span>
                <span className="score-lbl">Avg Score</span>
              </div>
            </div>
            <div className="score-badge" style={{ borderColor: `${scoreColor}44`, color: scoreColor }}>
              {scoreLabel}
            </div>
            <select
              className="time-select"
              value={timeRange}
              onChange={e => setTimeRange(e.target.value)}
            >
              <option>Last 30 Days</option>
              <option>All Time</option>
            </select>
          </div>
        </div>

        {/* ── STAT CARDS ───────────────────────────────────────── */}
        <div className="stats-grid">
          <StatCard label="Total Assessments" value={data.totalAssessments} sub={`${data.totalQuizzes} quizzes · ${data.totalInterviews} interviews`} icon={CheckCircle} color="#34d399" delay={0} />
          <StatCard label="Average Score" value={`${avgScore}%`} sub={scoreLabel} icon={Target} color="#a78bfa" ring={avgScore} delay={100} />
          <StatCard label="Roadmaps Created" value={data.totalRoadmaps} sub="Personalized paths" icon={BookOpen} color="#60a5fa" delay={200} />
          <StatCard label="Study Hours" value="12.4h" sub="Estimated active time" icon={Clock} color="#fb923c" delay={300} />
        </div>

        {/* ── CHARTS GRID ──────────────────────────────────────── */}
        <div className="charts-grid">

          {/* Bar Chart */}
          <div className="glass-card chart-card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Assessment Performance</h3>
                <p className="card-sub">Score per topic</p>
              </div>
              <div className="card-icon-wrap violet"><BarChart2 size={20} className="text-violet-400" /></div>
            </div>
            <div style={{ height: 280 }}>
              {data.quizPerformance?.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.quizPerformance} barGap={6}>
                    <defs>
                      <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#a78bfa" />
                        <stop offset="100%" stopColor="#7c3aed" />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="topic" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#6b7280' }} dy={8} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#6b7280' }} domain={[0, 100]} />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(167,139,250,0.08)' }} />
                    <Bar dataKey="avgScore" fill="url(#barGrad)" radius={[8, 8, 0, 0]} barSize={36} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="empty-state">
                  <BarChart2 size={40} className="text-gray-700" />
                  <p>Complete some assessments to see your performance chart!</p>
                </div>
              )}
            </div>
          </div>

          {/* Skills Radar */}
          <div className="glass-card chart-card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Skill Radar</h3>
                <p className="card-sub">Topic-wise strengths</p>
              </div>
              <div className="card-icon-wrap blue"><Brain size={20} className="text-blue-400" /></div>
            </div>
            <div style={{ height: 280 }}>
              {radarData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData} margin={{ top: 10, right: 20, bottom: 10, left: 20 }}>
                    <defs>
                      <linearGradient id="radarFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#60a5fa" stopOpacity={0.5} />
                        <stop offset="100%" stopColor="#60a5fa" stopOpacity={0.05} />
                      </linearGradient>
                    </defs>
                    <PolarGrid stroke="rgba(255,255,255,0.08)" />
                    <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fontWeight: 700, fill: '#9ca3af' }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                    <Radar name="Score" dataKey="score" stroke="#60a5fa" fill="url(#radarFill)" strokeWidth={2} />
                  </RadarChart>
                </ResponsiveContainer>
              ) : (
                <div className="empty-state">
                  <Brain size={40} className="text-gray-700" />
                  <p>Take quizzes to see your skill radar!</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── SKILLS + FOCUS ───────────────────────────────────── */}
        <div className="bottom-grid">

          {/* Top Skills */}
          <div className="glass-card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Identified Skills</h3>
                <p className="card-sub">Your strongest topics</p>
              </div>
              <Sparkles size={20} className="text-yellow-400" />
            </div>
            <div className="skills-list">
              {data.topSkills?.length > 0 ? data.topSkills.map((skill, i) => {
                const colors = ['#34d399', '#60a5fa', '#a78bfa', '#fb923c', '#f472b6'];
                const c = colors[i % colors.length];
                return (
                  <div key={i} className="skill-chip" style={{ borderColor: `${c}33`, background: `${c}0d` }}>
                    <div className="skill-dot" style={{ background: c }} />
                    <span className="skill-name" style={{ color: c }}>{skill.split(':')[0]}</span>
                    <Star size={12} style={{ color: c, marginLeft: 'auto' }} />
                  </div>
                );
              }) : (
                <div className="empty-state small">
                  <Sparkles size={30} className="text-gray-700" />
                  <p>Complete assessments to unlock your skills!</p>
                </div>
              )}
            </div>
          </div>

          {/* Focus Areas */}
          <div className="glass-card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Focus Areas</h3>
                <p className="card-sub">Topics that need attention</p>
              </div>
              <div className="action-badge">
                <Flame size={12} /> Action Required
              </div>
            </div>
            <div className="focus-list">
              {data.weakConcepts?.length > 0 ? data.weakConcepts.map((concept, i) => (
                <div key={i} className="focus-item group">
                  <div className="focus-left">
                    <div className="focus-dot" />
                    <span className="focus-name">{concept.split('(')[0]}</span>
                  </div>
                  <button onClick={() => navigate('/practice')} className="focus-btn">
                    Practice <ArrowUpRight size={12} />
                  </button>
                </div>
              )) : (
                <div className="empty-state small">
                  <Award size={30} className="text-green-500" />
                  <p style={{ color: '#34d399' }}>No weak areas! You're crushing it 🎉</p>
                </div>
              )}
            </div>
          </div>

          {/* Activity Summary */}
          <div className="glass-card activity-card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Activity Summary</h3>
                <p className="card-sub">Your prep journey</p>
              </div>
              <Zap size={20} className="text-yellow-400" />
            </div>
            <div className="activity-list">
              {[
                { label: 'Quizzes Taken', value: data.totalQuizzes, color: '#a78bfa', icon: CheckCircle },
                { label: 'Interviews Done', value: data.totalInterviews, color: '#60a5fa', icon: Brain },
                { label: 'Roadmaps Active', value: data.totalRoadmaps, color: '#34d399', icon: BookOpen },
                { label: 'Active Hours', value: '12.4h', color: '#fb923c', icon: Clock },
              ].map((item, i) => (
                <div key={i} className="activity-row">
                  <div className="activity-icon-wrap" style={{ background: `${item.color}18` }}>
                    <item.icon size={16} style={{ color: item.color }} />
                  </div>
                  <span className="activity-label">{item.label}</span>
                  <span className="activity-value" style={{ color: item.color }}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── ACTION BUTTONS ────────────────────────────────────── */}
        <div className="action-row">
          <button onClick={() => window.print()} className="btn-primary">
            <Download size={18} /> Download Report
          </button>
          <button onClick={() => navigate('/roadmap')} className="btn-secondary">
            <Target size={18} /> Set New Goals
          </button>
          <button onClick={() => navigate('/practice')} className="btn-ghost">
            <Lightbulb size={18} /> Recommendations
          </button>
        </div>

      </div>

      <style>{`
        /* ── Root ── */
        .analytics-root {
          min-height: 100vh;
          background: #09090f;
          position: relative;
          overflow: hidden;
          padding: 80px 24px 60px;
          font-family: 'Inter', sans-serif;
        }

        /* ── Ambient blobs ── */
        .blob {
          position: fixed;
          border-radius: 50%;
          filter: blur(120px);
          pointer-events: none;
          z-index: 0;
          animation: blobFloat 10s ease-in-out infinite alternate;
        }
        .blob-1 { width: 500px; height: 500px; background: rgba(124,58,237,0.18); top: -150px; left: -100px; animation-delay: 0s; }
        .blob-2 { width: 400px; height: 400px; background: rgba(59,130,246,0.14); bottom: 0; right: -100px; animation-delay: 3s; }
        .blob-3 { width: 300px; height: 300px; background: rgba(52,211,153,0.10); top: 40%; left: 50%; animation-delay: 6s; }

        @keyframes blobFloat {
          from { transform: scale(1) translate(0,0); }
          to   { transform: scale(1.15) translate(30px, 30px); }
        }

        .analytics-container {
          max-width: 1280px;
          margin: 0 auto;
          position: relative;
          z-index: 1;
          display: flex;
          flex-direction: column;
          gap: 32px;
        }

        /* ── Loading ── */
        .analytics-loading {
          min-height: 100vh;
          background: #09090f;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 20px;
          color: #9ca3af;
          font-weight: 700;
          font-size: 13px;
          letter-spacing: 2px;
          text-transform: uppercase;
        }
        .loading-orb {
          width: 60px; height: 60px;
          border-radius: 50%;
          border: 3px solid transparent;
          border-top-color: #a78bfa;
          border-right-color: #60a5fa;
          animation: spin 0.8s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        /* ── Header ── */
        .analytics-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 32px;
          flex-wrap: wrap;
        }
        .header-left { flex: 1; min-width: 240px; }
        .header-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 16px;
          background: rgba(167,139,250,0.12);
          border: 1px solid rgba(167,139,250,0.25);
          border-radius: 999px;
          color: #a78bfa;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 2px;
          text-transform: uppercase;
          margin-bottom: 16px;
        }
        .header-title {
          font-size: clamp(36px, 5vw, 60px);
          font-weight: 900;
          color: #fff;
          line-height: 1.1;
          margin-bottom: 12px;
          letter-spacing: -1px;
        }
        .gradient-text {
          background: linear-gradient(135deg, #a78bfa, #60a5fa, #34d399);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .header-sub {
          color: #6b7280;
          font-size: 15px;
          font-weight: 500;
        }
        .header-right {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
        }
        .score-hero {
          position: relative;
          width: 160px;
          height: 160px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .score-center {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        }
        .score-num {
          font-size: 32px;
          font-weight: 900;
          line-height: 1;
        }
        .score-lbl {
          font-size: 10px;
          font-weight: 700;
          color: #6b7280;
          text-transform: uppercase;
          letter-spacing: 1.5px;
          margin-top: 4px;
        }
        .score-badge {
          padding: 6px 18px;
          border: 1px solid;
          border-radius: 999px;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 1px;
        }
        .time-select {
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 12px;
          color: #9ca3af;
          font-size: 12px;
          font-weight: 700;
          padding: 8px 14px;
          cursor: pointer;
          outline: none;
          appearance: none;
          -webkit-appearance: none;
        }

        /* ── Stats Grid ── */
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 20px;
        }
        .analytics-stat-card {
          position: relative;
          border-radius: 24px;
          overflow: hidden;
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.07);
          padding: 28px 24px;
          display: flex;
          align-items: center;
          gap: 16px;
          backdrop-filter: blur(12px);
          animation: fadeUp 0.6s ease both;
          transition: transform 0.3s ease, border-color 0.3s ease;
        }
        .analytics-stat-card:hover {
          transform: translateY(-4px);
          border-color: rgba(255,255,255,0.15);
        }
        .stat-card-glow {
          position: absolute;
          inset: -1px;
          border-radius: inherit;
          opacity: 0.06;
          z-index: 0;
        }
        .stat-card-inner {
          position: relative;
          z-index: 1;
          flex: 1;
        }
        .stat-icon-wrap {
          width: 44px; height: 44px;
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 14px;
        }
        .stat-label {
          font-size: 10px;
          font-weight: 800;
          color: #6b7280;
          text-transform: uppercase;
          letter-spacing: 2px;
          margin-bottom: 6px;
        }
        .stat-value {
          font-size: 36px;
          font-weight: 900;
          color: #fff;
          line-height: 1;
          margin-bottom: 6px;
        }
        .stat-sub {
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 1.5px;
        }
        .stat-ring-wrap {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .stat-ring-pct {
          position: absolute;
          font-size: 13px;
          font-weight: 900;
        }

        /* ── Glass Card ── */
        .glass-card {
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 28px;
          padding: 32px;
          backdrop-filter: blur(16px);
          transition: border-color 0.3s ease;
        }
        .glass-card:hover {
          border-color: rgba(255,255,255,0.13);
        }
        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
        }
        .card-title {
          font-size: 16px;
          font-weight: 800;
          color: #fff;
          letter-spacing: -0.3px;
        }
        .card-sub {
          font-size: 11px;
          color: #6b7280;
          font-weight: 600;
          margin-top: 2px;
        }
        .card-icon-wrap {
          width: 38px; height: 38px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .card-icon-wrap.violet { background: rgba(167,139,250,0.12); }
        .card-icon-wrap.blue   { background: rgba(96,165,250,0.12); }

        /* ── Charts Grid ── */
        .charts-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }
        @media (max-width: 900px) { .charts-grid { grid-template-columns: 1fr; } }

        /* ── Bottom Grid ── */
        .bottom-grid {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          gap: 20px;
        }
        @media (max-width: 1100px) { .bottom-grid { grid-template-columns: 1fr 1fr; } }
        @media (max-width: 700px)  { .bottom-grid { grid-template-columns: 1fr; } }

        /* ── Skills ── */
        .skills-list { display: flex; flex-direction: column; gap: 10px; }
        .skill-chip {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          border-radius: 14px;
          border: 1px solid;
          transition: transform 0.2s ease;
          cursor: default;
        }
        .skill-chip:hover { transform: translateX(4px); }
        .skill-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
        .skill-name { font-size: 13px; font-weight: 700; }

        /* ── Focus Areas ── */
        .focus-list { display: flex; flex-direction: column; gap: 10px; }
        .focus-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 14px 18px;
          border-radius: 14px;
          background: rgba(248,113,113,0.05);
          border: 1px solid rgba(248,113,113,0.15);
          transition: all 0.2s ease;
        }
        .focus-item:hover {
          background: rgba(248,113,113,0.1);
          border-color: rgba(248,113,113,0.3);
        }
        .focus-left { display: flex; align-items: center; gap: 10px; }
        .focus-dot { width: 8px; height: 8px; border-radius: 50%; background: #f87171; }
        .focus-name { font-size: 13px; font-weight: 700; color: #f0abab; }
        .focus-btn {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 10px;
          font-weight: 800;
          color: #a78bfa;
          background: rgba(167,139,250,0.1);
          border: none;
          border-radius: 8px;
          padding: 6px 12px;
          cursor: pointer;
          letter-spacing: 1px;
          text-transform: uppercase;
          transition: background 0.2s;
        }
        .focus-btn:hover { background: rgba(167,139,250,0.2); }

        /* ── Activity ── */
        .activity-list { display: flex; flex-direction: column; gap: 12px; }
        .activity-row {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 0;
          border-bottom: 1px solid rgba(255,255,255,0.04);
        }
        .activity-row:last-child { border-bottom: none; }
        .activity-icon-wrap {
          width: 36px; height: 36px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .activity-label {
          flex: 1;
          font-size: 13px;
          font-weight: 600;
          color: #9ca3af;
        }
        .activity-value {
          font-size: 18px;
          font-weight: 900;
        }

        /* ── Action Badge ── */
        .action-badge {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 5px 12px;
          background: rgba(239,68,68,0.12);
          border: 1px solid rgba(239,68,68,0.25);
          border-radius: 999px;
          color: #f87171;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.5px;
          text-transform: uppercase;
        }

        /* ── Action Buttons ── */
        .action-row {
          display: flex;
          gap: 14px;
          justify-content: center;
          flex-wrap: wrap;
          padding-top: 12px;
        }
        .btn-primary {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 14px 32px;
          background: linear-gradient(135deg, #7c3aed, #6366f1);
          border: none;
          border-radius: 16px;
          color: #fff;
          font-size: 14px;
          font-weight: 800;
          cursor: pointer;
          letter-spacing: 0.5px;
          transition: all 0.25s ease;
          box-shadow: 0 8px 32px rgba(124,58,237,0.35);
        }
        .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 14px 40px rgba(124,58,237,0.45); }
        .btn-primary:active { transform: scale(0.97); }

        .btn-secondary {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 14px 32px;
          background: transparent;
          border: 1.5px solid rgba(167,139,250,0.4);
          border-radius: 16px;
          color: #a78bfa;
          font-size: 14px;
          font-weight: 800;
          cursor: pointer;
          transition: all 0.25s ease;
        }
        .btn-secondary:hover { background: rgba(167,139,250,0.1); border-color: #a78bfa; transform: translateY(-2px); }

        .btn-ghost {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 14px 32px;
          background: transparent;
          border: 1.5px solid rgba(255,255,255,0.1);
          border-radius: 16px;
          color: #6b7280;
          font-size: 14px;
          font-weight: 800;
          cursor: pointer;
          transition: all 0.25s ease;
        }
        .btn-ghost:hover { background: rgba(255,255,255,0.04); border-color: rgba(255,255,255,0.2); color: #9ca3af; transform: translateY(-2px); }

        /* ── Empty States ── */
        .empty-state {
          height: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 12px;
          color: #4b5563;
          font-size: 13px;
          font-weight: 600;
          text-align: center;
          padding: 20px;
        }
        .empty-state.small {
          height: auto;
          padding: 24px;
        }

        /* ── Animation ── */
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        @media print {
          .blob, .action-row, nav, footer { display: none !important; }
          .analytics-root { background: white !important; }
        }
      `}</style>
    </div>
  );
};

export default Analytics;
