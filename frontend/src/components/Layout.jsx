import React, { useState, useEffect, useRef } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, User, Bell, LayoutDashboard, Map, Video, BookOpen, FileText, BarChart3, Settings, ChevronLeft, Target, Clock, Sparkles, Sun, Moon } from 'lucide-react';
import api from '../api/api';

const Layout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const navLinks = [
    { path: '/', label: 'Home', icon: <LayoutDashboard size={18} /> },
    { path: '/roadmap', label: 'Roadmap', icon: <Map size={18} /> },
    { path: '/interview', label: 'Interview', icon: <Video size={18} /> },
    { path: '/practice', label: 'Hub', icon: <BookOpen size={18} /> },
    { path: '/resume-builder', label: 'Builder', icon: <FileText size={18} /> },
    { path: '/analytics', label: 'Analytics', icon: <BarChart3 size={18} /> },
  ];

  const [notifications, setNotifications] = useState([]);
  const [showNotif, setShowNotif] = useState(false);
  const [stats, setStats] = useState({ users: 15, roadmaps: 0, interviews: 0, latency: 120 });
  const notifRef = useRef(null);
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotif(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getNotificationIcon = (iconType) => {
    switch (iconType) {
      case 'alert':
        return <Target size={14} className="text-red-500" />;
      case 'task':
        return <Clock size={14} className="text-indigo-500" />;
      case 'info':
      default:
        return <Sparkles size={14} className="text-purple-500" />;
    }
  };

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const statsRes = await api.get('/dashboard/stats');
        if (statsRes.data.success) {
          setStats(statsRes.data.stats);
        }
      } catch (err) {
        console.error("Failed to fetch system stats:", err);
      }

      try {
        const notifRes = await api.get('/dashboard/notifications');
        if (notifRes.data.success) {
          setNotifications(notifRes.data.notifications);
        }
      } catch (err) {
        console.error("Failed to fetch notifications:", err);
      }
    };

    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 60000); // Update every minute
    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans flex flex-col">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100 px-8 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-10">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center text-white font-black text-lg shadow-lg group-hover:rotate-6 transition-transform">
              P
            </div>
            <span className="text-2xl font-black text-gray-900 tracking-tight">PrepNavigator</span>
          </Link>
          
          <div className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link 
                key={link.path} 
                to={link.path}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
                  location.pathname === link.path 
                    ? 'bg-indigo-50 text-indigo-700 shadow-sm' 
                    : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                {link.icon} {link.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="relative group/live hidden md:block">
            <div className="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 rounded-full border border-green-100 cursor-pointer hover:bg-green-100 transition-all">
               <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
               <span className="text-[10px] font-black uppercase tracking-widest">Live Updates</span>
            </div>
            
            {/* Live Status Tooltip/Popup */}
            <div className="absolute top-full right-0 mt-3 w-64 bg-white border border-gray-100 rounded-3xl shadow-2xl opacity-0 invisible group-hover/live:opacity-100 group-hover/live:visible transition-all duration-300 transform group-hover/live:translate-y-0 translate-y-2 z-[60] p-6 space-y-4">
               <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">System Status</h4>
               <div className="space-y-4">
                  <div className="flex items-center justify-between">
                     <span className="text-xs font-bold text-gray-600">AI Engine</span>
                     <span className="text-[10px] font-black text-indigo-600 bg-indigo-50 px-2 py-1 rounded-md uppercase">Gemini 2.0</span>
                  </div>
                  <div className="flex items-center justify-between">
                     <span className="text-xs font-bold text-gray-600">API Latency</span>
                     <span className="text-[10px] font-black text-green-600">{stats.latency}ms</span>
                  </div>
               </div>
            </div>
          </div>

          <div className="flex items-center gap-4 pl-6 border-l border-gray-100">
            <button 
              onClick={toggleTheme}
              className="p-2.5 rounded-xl text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all"
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            <div className="relative" ref={notifRef}>
              <button 
                onClick={() => setShowNotif(!showNotif)}
                className={`p-2.5 rounded-xl transition-all relative ${showNotif ? 'bg-indigo-600 text-white shadow-lg' : 'text-gray-400 hover:text-indigo-600 hover:bg-indigo-50'}`}
              >
                <Bell size={20} />
                {notifications.length > 0 && (
                   <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-red-500 border-2 border-white rounded-full"></span>
                )}
              </button>

              {/* Notification Dropdown */}
              {showNotif && (
                <div className="absolute right-0 top-full mt-4 w-80 bg-white border border-gray-100 rounded-[2rem] shadow-2xl z-[70] overflow-hidden animate-in fade-in slide-in-from-top-2 duration-300">
                   <div className="p-6 border-b border-gray-50 flex items-center justify-between">
                      <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest">Notifications</h3>
                      <button onClick={() => setNotifications([])} className="text-[10px] font-black text-indigo-600 uppercase tracking-widest hover:underline">Clear All</button>
                   </div>
                   <div className="max-h-[400px] overflow-y-auto p-3 space-y-2">
                      {notifications.length > 0 ? notifications.map((n) => (
                         <div key={n.id} className="flex gap-4 p-4 rounded-2xl hover:bg-gray-50 transition-all border border-transparent hover:border-gray-100 group">
                            <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center shrink-0 group-hover:bg-white group-hover:shadow-sm">
                               {getNotificationIcon(n.iconType)}
                            </div>
                            <div className="space-y-1">
                               <p className="text-xs font-bold text-gray-800 leading-tight">{n.text}</p>
                               <span className="text-[10px] font-black text-gray-400 uppercase tracking-tighter">{n.time}</span>
                            </div>
                         </div>
                      )) : (
                         <div className="py-12 text-center space-y-3">
                            <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto text-gray-300">
                               <Bell size={24} />
                            </div>
                            <p className="text-xs font-black text-gray-400 uppercase tracking-widest">All caught up!</p>
                         </div>
                      )}
                   </div>
                   {notifications.length > 0 && (
                      <div className="p-4 bg-gray-50/50 text-center">
                         <button onClick={() => setShowNotif(false)} className="text-[10px] font-black text-indigo-600 uppercase tracking-widest hover:underline">Dismiss</button>
                      </div>
                   )}
                </div>
              )}
            </div>
            
            <div className="relative group">
              <div className="flex items-center gap-3 cursor-pointer p-1 pr-3 rounded-2xl hover:bg-gray-50 transition-all border border-transparent hover:border-gray-100">
                <div className="w-9 h-9 rounded-xl overflow-hidden bg-indigo-100 border-2 border-white shadow-sm">
                   <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name || 'Student'}`} alt="Avatar" />
                </div>
                <div className="hidden sm:block">
                  <div className="text-xs font-black text-gray-900 line-clamp-1">{user.name || 'Khushi Satav'}</div>
                  <div className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Student</div>
                </div>
              </div>
              
              <div className="absolute right-0 top-full mt-2 w-56 bg-white border border-gray-100 rounded-2xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 transform group-hover:translate-y-0 translate-y-2 z-[60]">
                <div className="p-3 space-y-1">
                   <button onClick={() => navigate('/analytics')} className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-gray-600 hover:bg-indigo-50 hover:text-indigo-700 rounded-xl transition-all">
                      <User size={18} /> My Profile
                   </button>
                   <button className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-gray-600 hover:bg-indigo-50 hover:text-indigo-700 rounded-xl transition-all">
                      <Settings size={18} /> Settings
                   </button>
                   <div className="h-px bg-gray-100 my-2"></div>
                   <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-red-600 hover:bg-red-50 rounded-xl transition-all">
                      <LogOut size={18} /> Sign Out
                   </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Page Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 md:p-10 animate-in fade-in duration-500">
        {location.pathname !== '/' && (
          <button 
            onClick={() => window.history.back()}
            className="mb-6 flex items-center gap-1 text-xs font-black text-indigo-600 uppercase tracking-widest hover:translate-x-[-2px] transition-transform w-fit bg-white px-4 py-2 rounded-xl border border-gray-100 shadow-sm"
          >
            <ChevronLeft size={16} /> Back
          </button>
        )}
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="py-10 border-t border-gray-100 bg-white">
        <div className="max-w-7xl mx-auto px-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-black text-xs">P</div>
             <span className="text-lg font-black text-gray-900">PrepNavigator</span>
          </div>
          <div className="text-sm font-bold text-gray-400">
            © 2026 PrepNavigator. Designed & Developed by Khushi Satav
          </div>
          <div className="flex gap-6 text-sm font-black text-gray-400 uppercase tracking-widest">
             <a href="#" className="hover:text-indigo-600 transition-colors">Privacy</a>
             <a href="#" className="hover:text-indigo-600 transition-colors">Terms</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
