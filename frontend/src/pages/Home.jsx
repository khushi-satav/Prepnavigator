import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Users, 
  Building2, 
  TrendingUp, 
  Sparkles, 
  Map as RouteIcon, 
  Video, 
  BookOpen, 
  FileText, 
  ArrowRight,
  Menu,
  X,
  ChevronRight
} from 'lucide-react';

const Home = () => {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Roadmap', path: '/roadmap' },
    { name: 'Mock Interview', path: '/interview' },
    { name: 'Practice', path: '/practice' },
    { name: 'Resume', path: '/resume-builder' },
    { name: 'Analytics', path: '/analytics' },
  ];

  const stats = [
    { icon: <Users className="w-8 h-8 text-indigo-600" />, value: '10,000+', label: 'Active Users' },
    { icon: <Building2 className="w-8 h-8 text-indigo-600" />, value: '500+', label: 'Partner Companies' },
    { icon: <TrendingUp className="w-8 h-8 text-indigo-600" />, value: '95%', label: 'Success Rate' },
    { icon: <Sparkles className="w-8 h-8 text-indigo-600" />, value: 'AI-Powered', label: 'Smart Learning' },
  ];

  const features = [
    { 
      title: 'AI Career Roadmap', 
      desc: 'Personalized step-by-step master plan tailored to your career goals.', 
      icon: <RouteIcon className="w-6 h-6 text-white" />, 
      color: 'bg-indigo-600',
      gradient: 'from-indigo-500 to-indigo-700'
    },
    { 
      title: 'Mock Interview', 
      desc: 'Real-time AI voice simulations with instant behavioral and technical feedback.', 
      icon: <Video className="w-6 h-6 text-white" />, 
      color: 'bg-purple-600',
      gradient: 'from-purple-500 to-purple-700'
    },
    { 
      title: 'Practice Hub', 
      desc: 'Topic-wise assessments and technical quizzes to sharpen your skills.', 
      icon: <BookOpen className="w-6 h-6 text-white" />, 
      color: 'bg-blue-500',
      gradient: 'from-blue-400 to-blue-600'
    },
    { 
      title: 'Resume Builder', 
      desc: 'Smart, ATS-friendly resume creation with professional templates and AI tips.', 
      icon: <FileText className="w-6 h-6 text-white" />, 
      color: 'bg-green-500',
      gradient: 'from-green-400 to-green-600'
    },
  ];

  return (
    <div className="min-h-screen bg-white font-sans text-gray-900">
      {/* HEADER / NAVIGATION */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white shadow-sm border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center">
            {/* Logo */}
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-indigo-200">
                P
              </div>
              <span className="text-2xl font-bold text-indigo-600 tracking-tight">PrepNavigator</span>
            </div>

            {/* Desktop Links */}
            <div className="hidden md:flex items-center space-x-8">
              {navLinks.map((link) => (
                <Link 
                  key={link.name} 
                  to={link.path} 
                  className={`text-sm font-semibold transition-colors duration-200 hover:text-indigo-600 ${
                    link.name === 'Home' ? 'text-indigo-600' : 'text-gray-600'
                  }`}
                >
                  {link.name}
                </Link>
              ))}
              <button 
                onClick={() => navigate('/login')}
                className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-indigo-700 transition-all shadow-md shadow-indigo-100 active:scale-95"
              >
                Sign In
              </button>
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden">
              <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="p-2 text-gray-600">
                {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Sidebar */}
        {isMenuOpen && (
          <div className="md:hidden bg-white border-b border-gray-100 animate-in slide-in-from-top duration-300">
            <div className="px-4 pt-2 pb-6 space-y-1">
              {navLinks.map((link) => (
                <Link 
                  key={link.name} 
                  to={link.path} 
                  onClick={() => setIsMenuOpen(false)}
                  className="block px-3 py-4 text-base font-bold text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 rounded-xl transition-all"
                >
                  {link.name}
                </Link>
              ))}
              <button 
                onClick={() => navigate('/login')}
                className="w-full mt-4 bg-indigo-600 text-white py-4 rounded-xl font-black text-lg"
              >
                Get Started
              </button>
            </div>
          </div>
        )}
      </nav>

      {/* HERO SECTION */}
      <section className="pt-40 pb-20 px-6 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 relative overflow-hidden">
        {/* Abstract shapes for visual flair */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-200/20 blur-[100px] rounded-full -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-purple-200/20 blur-[80px] rounded-full translate-y-1/2 -translate-x-1/2"></div>

        <div className="max-w-7xl mx-auto text-center relative z-10 space-y-10">
          <div className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-purple-100 text-purple-700 text-xs font-black uppercase tracking-widest shadow-sm">
            <Sparkles size={16} className="animate-pulse" /> AI-Powered Platform
          </div>
          
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-black text-gray-900 tracking-tight leading-[1.05]">
            AI-Powered Career <br className="hidden md:block" />
            <span className="text-indigo-600">Readiness Platform</span>
          </h1>
          
          <p className="text-xl md:text-2xl text-gray-600 max-w-3xl mx-auto leading-relaxed font-medium">
            Transform your job preparation journey with personalized AI-driven learning, 
            mock interviews, and comprehensive skill assessments.
          </p>

          <div className="flex flex-col sm:flex-row justify-center items-center gap-6 pt-4">
            <button 
              onClick={() => navigate('/signup')}
              className="w-full sm:w-auto bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-lg font-black px-12 py-5 rounded-2xl shadow-2xl shadow-indigo-200 hover:opacity-90 hover:scale-105 active:scale-95 transition-all"
            >
              Get Started
            </button>
            <button 
              onClick={() => document.getElementById('features').scrollIntoView({ behavior: 'smooth' })}
              className="w-full sm:w-auto border-2 border-indigo-600 text-indigo-600 text-lg font-black px-12 py-5 rounded-2xl hover:bg-indigo-50 transition-all active:scale-95"
            >
              Explore Features
            </button>
          </div>
        </div>
      </section>

      {/* STATISTICS SECTION */}
      <section className="py-24 px-6 bg-white" id="stats">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, i) => (
              <div key={i} className="bg-white border border-gray-200 rounded-3xl p-8 shadow-sm hover:shadow-xl hover:border-indigo-100 transition-all duration-500 group">
                <div className="bg-indigo-50 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500">
                  {stat.icon}
                </div>
                <div className="text-4xl font-black text-gray-900 mb-2">{stat.value}</div>
                <div className="text-sm font-bold text-gray-500 uppercase tracking-widest">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section className="py-32 px-6 bg-gray-50" id="features">
        <div className="max-w-7xl mx-auto space-y-20">
          <div className="text-center space-y-4">
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tight">Everything You Need to Succeed</h2>
            <p className="text-xl text-gray-600 font-medium">Comprehensive tools powered by state-of-the-art AI</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            {features.map((feature, i) => (
              <div 
                key={i} 
                className="bg-white p-10 rounded-[2.5rem] shadow-sm hover:shadow-2xl transition-all duration-700 group border border-transparent hover:border-indigo-100 flex flex-col md:flex-row gap-8 items-start"
              >
                <div className={`shrink-0 w-20 h-20 rounded-3xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center shadow-lg shadow-indigo-100 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500`}>
                  {feature.icon}
                </div>
                <div className="space-y-4">
                  <h3 className="text-2xl font-black text-gray-900">{feature.title}</h3>
                  <p className="text-gray-600 text-lg leading-relaxed font-medium">
                    {feature.desc}
                  </p>
                  <Link 
                    to={feature.title === 'AI Career Roadmap' ? '/roadmap' : feature.title === 'Mock Interview' ? '/interview' : feature.title === 'Practice Hub' ? '/practice' : '/resume-builder'}
                    className="inline-flex items-center gap-2 text-indigo-600 font-black text-sm uppercase tracking-widest group-hover:gap-4 transition-all"
                  >
                    Learn More <ArrowRight size={18} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-gray-900 text-white py-20 px-8 border-t border-gray-800">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="flex flex-col md:flex-row justify-between items-center gap-10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-black text-xl">
                P
              </div>
              <span className="text-2xl font-bold tracking-tight">PrepNavigator</span>
            </div>
            
            <div className="flex flex-wrap justify-center gap-8 text-sm font-bold text-gray-400 uppercase tracking-widest">
              <Link to="/roadmap" className="hover:text-white transition-colors">Roadmap</Link>
              <Link to="/interview" className="hover:text-white transition-colors">Interviews</Link>
              <Link to="/practice" className="hover:text-white transition-colors">Practice</Link>
              <Link to="/resume-builder" className="hover:text-white transition-colors">Resume</Link>
            </div>
          </div>

          <div className="pt-12 border-t border-gray-800 flex flex-col md:flex-row justify-between items-center gap-6">
            <p className="text-gray-500 text-sm font-medium">
              © 2026 PrepNavigator. All rights reserved. Designed & Developed by Khushi Satav.
            </p>
            <div className="flex gap-6">
              <div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center cursor-pointer hover:bg-indigo-600 transition-all">
                <Users size={18} />
              </div>
              <div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center cursor-pointer hover:bg-indigo-600 transition-all">
                <Sparkles size={18} />
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
