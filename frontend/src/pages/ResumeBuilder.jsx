import React, { useState } from 'react';
import { 
  FileText, User, Mail, Phone, Link as LinkIcon, Globe, MapPin, Briefcase, 
  GraduationCap, Code, FolderGit, Award, Plus, X, Download, Save, Trash2, 
  Lightbulb, Zap, ChevronRight, Sparkles, Check, Link as LinkIcon2, ExternalLink,
  Loader2, Cpu, Wand, RefreshCw
} from 'lucide-react';
import api from '../api/api';

const ResumeBuilder = () => {
  const [loading, setLoading] = useState(false);
  const [userJDText, setUserJDText] = useState('');
  const [optimizedPreview, setOptimizedPreview] = useState(null);
  const [aiInsights, setAiInsights] = useState(null);



  const [atsLoading, setAtsLoading] = useState(false);
  const [atsScore, setAtsScore] = useState(null);
  const [missingKeywords, setMissingKeywords] = useState([]);
  const [atsRecommendation, setAtsRecommendation] = useState('');

  const [isSyncingGitHub, setIsSyncingGitHub] = useState(false);
  const [githubUsername, setGithubUsername] = useState('');

  const [enhancingField, setEnhancingField] = useState({ section: null, id: null, field: null });

  const [resumeData, setResumeData] = useState({
    personal: {
      fullName: 'Aman Wairagkar',
      email: 'amanwairagkar@gmail.com',
      phone: '+91 9111223344',
      linkedin: 'linkedin.com/in/aman',
      github: 'github.com/aman',
      portfolio: 'aman.dev',
      location: 'Indore, India'
    },
    summary: '',
    technicalSkills: [
      { category: 'Languages', list: 'C, C++, Java, Python' },
      { category: 'Web Technologies', list: 'JavaScript, TypeScript, Node.js, React.js, HTML5, CSS3' },
      { category: 'Frameworks', list: 'Next.js, Gin, Express.js, Tailwind CSS, Shadcn UI' },
      { category: 'Databases', list: 'MySQL, MongoDB, PostgreSQL' },
      { category: 'Cloud & DevOps', list: 'AWS (EC2, S3, RDS), Docker, Kubernetes' }
    ],
    experience: [
      { id: 1, title: 'Full Stack Developer', company: 'Innovation Lab', location: 'Remote', start: 'July 2023', end: 'Present', desc: 'Developed a scalable media microservice using Node.js and AWS.\nImplemented real-time communication features with Socket.io.\nOptimized database queries reducing latency by 30%.' }
    ],
    education: [
      { id: 1, degree: 'B.Tech in Computer Science & Engineering', school: 'Acropolis Institute of Technology', year: '2022 - 2026', location: 'Indore, India', gpa: '9.2' }
    ],
    projects: [
      { id: 1, name: 'PrepNavigator AI', stack: 'React, Node, Gemini API', desc: 'A complete career readiness platform with automated roadmaps.\nIntegrated Gemini API for real-time interview feedback.\nUsed Framer Motion for smooth, premium animations.' }
    ],
    achievements: [
      { id: 1, text: 'Winner of Smart India Hackathon 2024' },
      { id: 2, text: 'Solved 500+ problems on LeetCode' }
    ],
    responsibilities: [
      { id: 1, role: 'Technical Lead', org: 'Google Developer Group', date: '2023 - 2024', desc: 'Managed a team of developers for community projects.' }
    ]
  });

  const handlePrint = () => window.print();
  
  const handleJDOptimization = async () => {
    if (!userJDText.trim()) return alert("Please enter a Job Description first!");
    setLoading(true);
    try {
      const response = await api.post('/resume/optimize', {
        currentResume: resumeData,
        jd: userJDText
      });
      setOptimizedPreview(response.data.optimized_resume);
      setAiInsights(response.data.insights);
    } catch (error) {
      console.error("Optimization failed", error);
      alert("AI optimization failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const applyOptimizedResume = () => {
    if (optimizedPreview) {
      setResumeData(prev => ({ ...prev, ...optimizedPreview }));
      setOptimizedPreview(null);
      setAiInsights(null);
      alert("Resume optimized and updated!");
    }
  };



  const handleATSScoreCalculation = async () => {
    if (!userJDText.trim()) return alert("Please enter a Job Description first!");
    setAtsLoading(true);
    try {
      const response = await api.post('/resume/ats-score', {
        resumeData,
        jd: userJDText
      });
      if (response.data.success) {
        setAtsScore(response.data.score);
        setMissingKeywords(response.data.missingKeywords || []);
        setAtsRecommendation(response.data.recommendation || '');
      } else {
        alert("ATS score calculation failed.");
      }
    } catch (error) {
      console.error("ATS score failed", error);
      alert("Failed to calculate ATS score. Please try again.");
    } finally {
      setAtsLoading(false);
    }
  };

  const handleAutoWrite = async (section, id, field, currentText) => {
    if (!currentText || !currentText.trim()) {
      return alert("Please enter some basic text first so the Magic Wand can improve it!");
    }
    setEnhancingField({ section, id, field });
    try {
      const response = await api.post('/resume/auto-write', { text: currentText });
      if (response.data.success && response.data.rewrittenText) {
        updateEntry(section, id, field, response.data.rewrittenText);
      } else {
        alert("Auto-write failed. Please try again.");
      }
    } catch (error) {
      console.error("Auto-write failed", error);
      alert("Failed to enhance bullet point. Please try again.");
    } finally {
      setEnhancingField({ section: null, id: null, field: null });
    }
  };

  const handleGitHubSync = async () => {
    if (!githubUsername.trim()) return alert("Please enter a GitHub Username!");
    setIsSyncingGitHub(true);
    try {
      const response = await api.post('/resume/github', { username: githubUsername });
      if (response.data.success && response.data.projects) {
        const newProjects = response.data.projects.map((p, idx) => ({
          id: Date.now() + idx,
          name: p.name,
          stack: p.stack,
          desc: p.desc
        }));
        setResumeData(prev => ({
          ...prev,
          projects: [...prev.projects, ...newProjects]
        }));
        alert(`Successfully synced ${newProjects.length} projects from GitHub!`);
      } else {
        alert("GitHub sync failed. Please try again.");
      }
    } catch (error) {
      console.error("GitHub sync failed", error);
      alert(error.response?.data?.message || "Failed to sync GitHub projects. Check the username and try again.");
    } finally {
      setIsSyncingGitHub(false);
    }
  };

  const addEntry = (section, template) => {
    setResumeData(prev => ({ ...prev, [section]: [...prev[section], { ...template, id: Date.now() }] }));
  };

  const removeEntry = (section, id) => {
    setResumeData(prev => ({ ...prev, [section]: prev[section].filter(item => item.id !== id) }));
  };

  const updateEntry = (section, id, field, value) => {
    setResumeData(prev => ({
      ...prev,
      [section]: prev[section].map(item => item.id === id ? { ...item, [field]: value } : item)
    }));
  };

  return (
    <div className="min-h-screen bg-gray-50 py-16 px-6 font-sans">
      <div className="max-w-7xl mx-auto space-y-12">
        
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-indigo-50 text-indigo-700 text-xs font-black uppercase tracking-widest shadow-sm">
            <Sparkles size={16} /> Elite Resume Architect
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tight">Professional Resume Builder</h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto font-medium">Create a high-impact resume in Modern, Minimal, or Academic formats.</p>
        </div>



        <div className="grid lg:grid-cols-2 gap-10">
          {/* Form Side */}
          <div className="bg-white rounded-[2.5rem] border border-gray-100 p-8 md:p-12 shadow-xl space-y-12 overflow-y-auto max-h-[1000px] custom-scrollbar">
            

            {/* AI Optimizer Section */}
            <section className="p-8 bg-gradient-to-br from-indigo-600 to-purple-700 rounded-[2rem] text-white space-y-6 shadow-xl shadow-indigo-100 animate-fade-in">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                    <Zap size={20} className="text-yellow-300 fill-yellow-300" />
                  </div>
                  <h3 className="text-xl font-black tracking-tight">AI ATS Optimizer</h3>
                </div>
                {aiInsights && (
                  <div className="px-4 py-1.5 bg-green-400/20 rounded-full border border-green-400/30 text-xs font-black uppercase tracking-widest flex items-center gap-2">
                    Optimized Match: {aiInsights.match_score}
                  </div>
                )}
              </div>
              
              <p className="text-indigo-100 text-sm font-medium leading-relaxed">
                Paste the Job Description (JD) below to evaluate your resume or automatically tailor it for maximum ATS compatibility.
              </p>

              <textarea 
                placeholder="Paste Job Description here..." 
                value={userJDText}
                onChange={(e) => setUserJDText(e.target.value)}
                className="w-full h-32 bg-white/10 border border-white/20 rounded-2xl p-4 text-sm font-medium text-white placeholder:text-indigo-200 outline-none focus:bg-white/15 transition-all resize-none"
              />

              {/* ATS Score Meter & Analysis Results */}
              {(atsScore !== null || missingKeywords.length > 0 || atsRecommendation) && (
                <div className="p-5 bg-white/10 rounded-2xl border border-white/10 space-y-4 animate-fade-in">
                  <div className="flex flex-col sm:flex-row items-center gap-5">
                    {atsScore !== null && (
                      <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
                        <svg className="w-full h-full transform -rotate-90">
                          <circle
                            cx="40"
                            cy="40"
                            r="34"
                            className="stroke-white/10"
                            strokeWidth="6"
                            fill="transparent"
                          />
                          <circle
                            cx="40"
                            cy="40"
                            r="34"
                            className="stroke-yellow-400 transition-all duration-1000 ease-out"
                            strokeWidth="6"
                            fill="transparent"
                            strokeDasharray={2 * Math.PI * 34}
                            strokeDashoffset={((100 - atsScore) / 100) * (2 * Math.PI * 34)}
                            strokeLinecap="round"
                          />
                        </svg>
                        <div className="absolute flex flex-col items-center">
                          <span className="text-lg font-black">{atsScore}%</span>
                          <span className="text-[7px] font-bold text-indigo-200 uppercase tracking-wider">ATS Score</span>
                        </div>
                      </div>
                    )}

                    <div className="flex-1 text-center sm:text-left">
                      <h4 className="text-xs font-black tracking-wide text-indigo-100 uppercase mb-1">ATS Match Analysis</h4>
                      <p className="text-xs text-white font-medium leading-relaxed">
                        {atsRecommendation}
                      </p>
                    </div>
                  </div>

                  {missingKeywords.length > 0 && (
                    <div className="space-y-1.5 pt-3 border-t border-white/10">
                      <p className="text-[9px] font-black uppercase tracking-widest text-indigo-200">
                        Detected Gaps / Missing Keywords:
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {missingKeywords.map((kw, i) => (
                          <span 
                            key={i} 
                            className="px-2.5 py-1 bg-red-500/20 text-red-200 border border-red-500/30 rounded-lg text-[9px] font-bold"
                          >
                            {kw}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3">
                <button 
                  onClick={handleATSScoreCalculation}
                  disabled={atsLoading || loading}
                  className="flex-1 bg-white/10 border border-white/20 text-white py-3.5 rounded-2xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-white/15 transition-all disabled:opacity-50"
                >
                  {atsLoading ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                  Calculate ATS
                </button>

                <button 
                  onClick={handleJDOptimization}
                  disabled={loading || atsLoading}
                  className="flex-1 bg-white text-indigo-700 py-3.5 rounded-2xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-indigo-50 transition-all disabled:opacity-50"
                >
                  {loading ? <Loader2 size={14} className="animate-spin" /> : <Cpu size={14} />}
                  Optimize Resume
                </button>
              </div>

              {optimizedPreview && (
                <button 
                  onClick={applyOptimizedResume}
                  className="w-full bg-green-400 text-green-950 py-3.5 rounded-2xl font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-green-300 transition-all shadow-lg shadow-green-900/20"
                >
                  <Check size={18} /> Apply AI Optimizations
                </button>
              )}

              {aiInsights && aiInsights.keywords_added?.length > 0 && (
                <div className="pt-4 border-t border-white/10">
                  <p className="text-[10px] font-black uppercase tracking-widest text-indigo-200 mb-3">Keywords Integrated:</p>
                  <div className="flex flex-wrap gap-2">
                    {aiInsights.keywords_added.map((kw, i) => (
                      <span key={i} className="px-3 py-1 bg-white/10 rounded-lg text-[10px] font-bold border border-white/10">{kw}</span>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Personal Info */}
            <section className="space-y-6">
              <h3 className="text-xl font-black text-gray-900 flex items-center gap-3 border-b border-gray-50 pb-4"><User size={22} className="text-indigo-600"/> Personal</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input placeholder="Full Name" value={resumeData.personal.fullName} onChange={e => setResumeData({...resumeData, personal: {...resumeData.personal, fullName: e.target.value}})} className="p-4 bg-gray-50 border border-transparent rounded-xl text-sm font-bold text-gray-900 outline-none focus:border-indigo-600" />
                <input placeholder="Email" value={resumeData.personal.email} onChange={e => setResumeData({...resumeData, personal: {...resumeData.personal, email: e.target.value}})} className="p-4 bg-gray-50 border border-transparent rounded-xl text-sm font-bold text-gray-900 outline-none focus:border-indigo-600" />
                <input placeholder="Phone" value={resumeData.personal.phone} onChange={e => setResumeData({...resumeData, personal: {...resumeData.personal, phone: e.target.value}})} className="p-4 bg-gray-50 border border-transparent rounded-xl text-sm font-bold text-gray-900 outline-none focus:border-indigo-600" />
                <input placeholder="Location" value={resumeData.personal.location} onChange={e => setResumeData({...resumeData, personal: {...resumeData.personal, location: e.target.value}})} className="p-4 bg-gray-50 border border-transparent rounded-xl text-sm font-bold text-gray-900 outline-none focus:border-indigo-600" />
              </div>
            </section>

            {/* Summary */}
            <section className="space-y-4">
              <h3 className="text-xl font-black text-gray-900 border-b border-gray-50 pb-4">Professional Summary</h3>
              <textarea value={resumeData.summary} onChange={e => setResumeData({...resumeData, summary: e.target.value})} className="w-full h-32 p-4 bg-gray-50 border border-transparent rounded-xl text-sm font-bold text-gray-900 outline-none focus:border-indigo-600 resize-none" />
            </section>

            {/* Skills */}
            <section className="space-y-6">
               <div className="flex justify-between items-center border-b border-gray-50 pb-4">
                  <h3 className="text-xl font-black text-gray-900">Technical Skills</h3>
                  <button onClick={() => setResumeData({...resumeData, technicalSkills: [...resumeData.technicalSkills, {category: '', list: ''}]})} className="p-2 bg-indigo-50 text-indigo-600 rounded-xl"><Plus size={20}/></button>
               </div>
               <div className="space-y-4">
                  {resumeData.technicalSkills.map((skill, i) => (
                    <div key={i} className="flex gap-4">
                       <input placeholder="Category (e.g. Languages)" value={skill.category} onChange={e => {
                         const newSkills = [...resumeData.technicalSkills];
                         newSkills[i].category = e.target.value;
                         setResumeData({...resumeData, technicalSkills: newSkills});
                       }} className="w-1/3 p-3 bg-gray-50 rounded-xl text-sm font-bold text-gray-900 outline-none focus:border-indigo-600" />
                       <input placeholder="Skills (comma separated)" value={skill.list} onChange={e => {
                         const newSkills = [...resumeData.technicalSkills];
                         newSkills[i].list = e.target.value;
                         setResumeData({...resumeData, technicalSkills: newSkills});
                       }} className="flex-1 p-3 bg-gray-50 rounded-xl text-sm font-bold text-gray-900 outline-none focus:border-indigo-600" />
                       <button onClick={() => setResumeData({...resumeData, technicalSkills: resumeData.technicalSkills.filter((_, idx) => idx !== i)})} className="p-3 text-red-400 hover:bg-red-50 rounded-xl"><Trash2 size={16}/></button>
                    </div>
                  ))}
               </div>
            </section>

            {/* Dynamic Sections: Experience, Education, Projects, Achievements, Responsibilities */}
            {[
              { section: 'experience', label: 'Experience', fields: ['title', 'company', 'start', 'end', 'desc'], template: { title: '', company: '', start: '', end: '', desc: '' } },
              { section: 'projects', label: 'Projects', fields: ['name', 'stack', 'desc'], template: { name: '', stack: '', desc: '' } },
              { section: 'education', label: 'Education', fields: ['degree', 'school', 'year', 'gpa'], template: { degree: '', school: '', year: '', gpa: '' } },
              { section: 'achievements', label: 'Achievements', fields: ['text'], template: { text: '' } },
              { section: 'responsibilities', label: 'Responsibilities', fields: ['role', 'org', 'date', 'desc'], template: { role: '', org: '', date: '', desc: '' } },
            ].map(s => (
              <section key={s.section} className="space-y-6">
                <div className="flex justify-between items-center border-b border-gray-50 pb-4">
                   <h3 className="text-xl font-black text-gray-900">{s.label}</h3>
                   <button onClick={() => addEntry(s.section, s.template)} className="p-2 bg-indigo-50 text-indigo-600 rounded-xl"><Plus size={20}/></button>
                </div>

                {s.section === 'projects' && (
                  <div className="p-4 bg-gradient-to-r from-gray-950 to-indigo-950 text-white rounded-2xl flex flex-col md:flex-row gap-4 items-center justify-between border border-indigo-900/40 shadow-xl">
                    <div className="flex items-center gap-3">
                        <svg 
                          xmlns="http://www.w3.org/2000/svg" 
                          width="18" 
                          height="18" 
                          viewBox="0 0 24 24" 
                          fill="none" 
                          stroke="currentColor" 
                          strokeWidth="2" 
                          strokeLinecap="round" 
                          strokeLinejoin="round" 
                          className="text-white"
                        >
                          <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
                          <path d="M9 18c-4.51 2-5-2-7-2" />
                        </svg>
                      <div>
                        <h4 className="text-xs font-black tracking-tight uppercase text-indigo-300">GitHub 1-Click Sync</h4>
                        <p className="text-[10px] text-gray-300">Import repositories as projects instantly.</p>
                      </div>
                    </div>
                    <div className="flex gap-2 w-full md:w-auto">
                      <input 
                        type="text" 
                        placeholder="GitHub Username" 
                        value={githubUsername}
                        onChange={(e) => setGithubUsername(e.target.value)}
                        className="px-3 py-1.5 bg-white/10 border border-white/20 rounded-xl text-xs font-bold text-white placeholder:text-gray-400 focus:outline-none focus:border-indigo-400 w-full md:w-36"
                      />
                      <button 
                        onClick={handleGitHubSync}
                        disabled={isSyncingGitHub}
                        className="px-4 py-1.5 bg-white text-indigo-950 rounded-xl font-black text-xs uppercase tracking-wider flex items-center gap-1.5 hover:bg-indigo-50 transition-all disabled:opacity-50 whitespace-nowrap"
                      >
                        {isSyncingGitHub ? <Loader2 size={12} className="animate-spin" /> : <RefreshCw size={12} />}
                        Sync
                      </button>
                    </div>
                  </div>
                )}

                <div className="space-y-4">
                  {resumeData[s.section].map(item => (
                    <div key={item.id} className="p-6 bg-gray-50 rounded-2xl relative group">
                      <button onClick={() => removeEntry(s.section, item.id)} className="absolute top-4 right-4 text-red-400 opacity-0 group-hover:opacity-100"><Trash2 size={16}/></button>
                      <div className="grid gap-4">
                        {s.fields.map(f => (
                           f === 'desc' ? (
                             <div key={f} className="relative group/wand">
                               <textarea 
                                 placeholder={`${f} (use newlines for multiple bullet points)`} 
                                 value={item[f]} 
                                 onChange={e => updateEntry(s.section, item.id, f, e.target.value)} 
                                 className="w-full bg-transparent border-b border-gray-200 py-2 pr-10 outline-none text-sm font-medium text-gray-900 min-h-[80px] resize-y" 
                               />
                               <button 
                                 type="button"
                                 title="AI Auto-Write (Magic Wand) 🪄"
                                 onClick={() => handleAutoWrite(s.section, item.id, f, item[f])}
                                 disabled={enhancingField.section === s.section && enhancingField.id === item.id && enhancingField.field === f}
                                 className="absolute bottom-2 right-2 p-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-xl transition-all flex items-center justify-center border border-indigo-100 shadow-sm disabled:opacity-50"
                               >
                                 {enhancingField.section === s.section && enhancingField.id === item.id && enhancingField.field === f ? (
                                   <Loader2 size={14} className="animate-spin text-indigo-600" />
                                 ) : (
                                   <Wand size={14} className="text-indigo-600" />
                                 )}
                               </button>
                             </div>
                           ) : (
                             <input key={f} placeholder={f} value={item[f]} onChange={e => updateEntry(s.section, item.id, f, e.target.value)} className="w-full bg-transparent border-b border-gray-200 py-2 outline-none text-sm font-black text-gray-900" />
                           )
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}

            <button onClick={handlePrint} className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-black text-lg shadow-xl flex items-center justify-center gap-4 hover:scale-[1.02] transition-all">
              <Download size={24} /> Export PDF
            </button>
          </div>

          {/* Preview Side */}
          <div className="sticky top-10">
            <div id="resume-preview" className="bg-white shadow-2xl w-full aspect-[1/1.414] overflow-hidden border border-gray-200 text-gray-900 relative">
               
               {optimizedPreview && (
                 <div className="absolute top-4 right-4 z-20 px-3 py-1 bg-green-500 text-white text-[10px] font-black uppercase tracking-widest rounded-full shadow-lg flex items-center gap-1.5 animate-bounce">
                   <Sparkles size={10} /> AI Preview
                 </div>
               )}

               {/* PROFESSIONAL CENTERED TEMPLATE */}
               <div className="h-full p-[40px] bg-white flex flex-col font-serif">
                  
                  {/* Header */}
                  <div className="text-center space-y-2 mb-6">
                     <h1 className="text-2xl font-black text-gray-900 tracking-wide uppercase">{(optimizedPreview || resumeData).personal.fullName}</h1>
                     <div className="flex flex-wrap justify-center items-center gap-x-2 text-[9px] text-gray-600 font-medium">
                        <span>{(optimizedPreview || resumeData).personal.phone}</span>
                        <span>•</span>
                        <span>{(optimizedPreview || resumeData).personal.email}</span>
                        <span>•</span>
                        <span className="flex items-center gap-0.5"><LinkIcon size={8} /> {(optimizedPreview || resumeData).personal.linkedin}</span>
                        <span>•</span>
                        <span className="flex items-center gap-0.5"><Globe size={8} /> {(optimizedPreview || resumeData).personal.portfolio}</span>
                        <span>•</span>
                        <span>{(optimizedPreview || resumeData).personal.location}</span>
                     </div>
                  </div>

                  <div className="space-y-4 text-[10px]">
                     
                     {/* Summary (Added if optimized or exists) */}
                     {(optimizedPreview || resumeData).summary && (optimizedPreview || resumeData).summary.length > 0 && (
                        <section className="space-y-1.5">
                           <h2 className="font-black text-gray-900 uppercase border-b-[1px] border-gray-900 pb-0.5 tracking-wider">Professional Summary</h2>
                           <p className="text-black leading-relaxed font-medium">{(optimizedPreview || resumeData).summary}</p>
                        </section>
                     )}

                     {/* Skills */}
                     <section className="space-y-1.5">
                        <h2 className="font-black text-gray-900 uppercase border-b-[1px] border-gray-900 pb-0.5 tracking-wider">Technical Skills and Interests</h2>
                        <div className="space-y-0.5">
                           {(optimizedPreview || resumeData).technicalSkills.map((s, i) => (
                             <div key={i} className="flex gap-1">
                                <span className="font-black shrink-0">{s.category}:</span>
                                <span className="text-gray-700">{s.list}</span>
                             </div>
                           ))}
                        </div>
                     </section>

                     {/* Experience */}
                     <section className="space-y-2">
                        <h2 className="font-black text-gray-900 uppercase border-b-[1px] border-gray-900 pb-0.5 tracking-wider">Experience</h2>
                        {(optimizedPreview || resumeData).experience.map(exp => (
                          <div key={exp.id} className="space-y-1">
                             <div className="flex justify-between items-baseline font-black">
                                <span>{exp.title} — {exp.company}</span>
                                <span className="text-[9px]">{exp.start} – {exp.end}</span>
                             </div>
                             <div className="text-gray-500 font-bold italic mb-1">{exp.location}</div>
                             <ul className="list-disc pl-4 space-y-0.5 text-gray-700 font-medium">
                                {exp.desc.split('\n').map((line, idx) => <li key={idx}>{line}</li>)}
                             </ul>
                          </div>
                        ))}
                     </section>

                     {/* Projects */}
                     <section className="space-y-2">
                        <h2 className="font-black text-gray-900 uppercase border-b-[1px] border-gray-900 pb-0.5 tracking-wider">Relevant Projects</h2>
                        {(optimizedPreview || resumeData).projects.map(proj => (
                          <div key={proj.id} className="space-y-1">
                             <div className="flex justify-between items-baseline font-black">
                                <span>{proj.name} — <span className="text-gray-600 font-bold">{proj.stack}</span></span>
                             </div>
                             <ul className="list-disc pl-4 space-y-0.5 text-gray-700 font-medium">
                                {proj.desc.split('\n').map((line, idx) => <li key={idx}>{line}</li>)}
                             </ul>
                          </div>
                        ))}
                     </section>

                     {/* Education */}
                     <section className="space-y-1.5">
                        <h2 className="font-black text-gray-900 uppercase border-b-[1px] border-gray-900 pb-0.5 tracking-wider">Education</h2>
                        {(optimizedPreview || resumeData).education.map(edu => (
                          <div key={edu.id} className="space-y-0.5">
                             <div className="flex justify-between items-baseline font-black">
                                <span>{edu.school}</span>
                                <span className="text-[9px]">{edu.year}</span>
                             </div>
                             <div className="flex justify-between text-gray-600 font-bold italic">
                                <span>{edu.degree}</span>
                                <span>GPA: {edu.gpa}</span>
                             </div>
                          </div>
                        ))}
                     </section>

                     {/* Achievements */}
                     <section className="space-y-1.5">
                        <h2 className="font-black text-gray-900 uppercase border-b-[1px] border-gray-900 pb-0.5 tracking-wider">Achievements</h2>
                        <ul className="list-disc pl-4 space-y-0.5 text-gray-700 font-medium">
                           {(optimizedPreview || resumeData).achievements.map((ach, i) => <li key={i}>{ach.text}</li>)}
                        </ul>
                     </section>

                     {/* Responsibilities */}
                     <section className="space-y-2">
                        <h2 className="font-black text-gray-900 uppercase border-b-[1px] border-gray-900 pb-0.5 tracking-wider">Positions of Responsibility</h2>
                        {(optimizedPreview || resumeData).responsibilities.map(res => (
                          <div key={res.id} className="space-y-1">
                             <div className="flex justify-between items-baseline font-black">
                                <span>{res.org} — <span className="text-gray-600 font-bold">{res.role}</span></span>
                                <span className="text-[9px]">{res.date}</span>
                             </div>
                             <p className="text-gray-700 font-medium">{res.desc}</p>
                          </div>
                        ))}
                     </section>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </div>



      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 5px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #f8fafc; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
        
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in {
          animation: fadeIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }

        @media print {
          @page { size: A4; margin: 0; }
          body * { visibility: hidden; }
          #resume-preview, #resume-preview * { visibility: visible; }
          #resume-preview { 
            position: fixed; top: 0; left: 0; width: 100%; height: 100%; 
            margin: 0; padding: 40px; border: none; box-shadow: none;
          }
        }
      `}</style>
    </div>
  );
};

export default ResumeBuilder;
