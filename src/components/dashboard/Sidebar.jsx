import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Home, FolderKanban, BarChart3, FileText, Users, Settings,
  ChevronLeft, ChevronRight, X, Menu, LogOut, Plus, User, Mail, Shield, Clock,
  GraduationCap, Building2, Wifi, WifiOff
} from 'lucide-react';
import AnimatedTrishul from '../common/AnimatedTrishul.jsx';
import useAppStore from '../../store/appStore.js';
import useAuthStore from '../../store/authStore.js';

const navItems = [
  { id: 'home', label: 'Home', icon: Home, path: '/dashboard' },
  { id: 'projects', label: 'Projects', icon: FolderKanban, path: '/dashboard' },
  { id: 'analyses', label: 'Analyses', icon: BarChart3, path: '/results' },
  { id: 'reports', label: 'Saved Reports', icon: FileText, action: 'saved' },
  { id: 'team', label: 'Team', icon: Users, path: '/dashboard' },
  { id: 'settings', label: 'Settings', icon: Settings, action: 'profile' },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { sidebarCollapsed, toggleSidebar, sidebarMobileOpen, toggleSidebarMobile, analysisHistory } = useAppStore();
  const { user, logout, backendOnline, checkBackend } = useAuthStore();
  const [showProfile, setShowProfile] = useState(false);
  const [showSaved, setShowSaved] = useState(false);

  // Check backend status on mount
  useEffect(() => {
    checkBackend();
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  const handleNavClick = (item) => {
    if (item.action === 'profile') {
      setShowProfile(true);
      setShowSaved(false);
    } else if (item.action === 'saved') {
      setShowSaved(true);
      setShowProfile(false);
    } else {
      navigate(item.path);
      setShowProfile(false);
      setShowSaved(false);
    }
    if (sidebarMobileOpen) toggleSidebarMobile();
  };

  const handleLoadHistory = (entry) => {
    useAppStore.getState().loadFromHistory(entry);
    setShowSaved(false);
    navigate('/results');
  };

  const formatTimestamp = (ts) => {
    const date = new Date(ts);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const userInitial = (user?.name || user?.username)?.charAt(0)?.toUpperCase() || 'U';

  return (
    <>
      {/* Mobile hamburger button */}
      <button
        onClick={toggleSidebarMobile}
        aria-label={sidebarMobileOpen ? 'Close sidebar' : 'Open sidebar'}
        className="fixed top-4 left-4 z-50 flex h-10 w-10 items-center justify-center rounded-lg bg-white/[0.05] text-slate-400 backdrop-blur-xl transition-colors hover:bg-white/[0.1] hover:text-white md:hidden"
        style={{ border: '1px solid rgba(255,255,255,0.06)' }}
      >
        {sidebarMobileOpen ? <X size={18} /> : <Menu size={18} />}
      </button>

      {/* Mobile overlay */}
      <AnimatePresence>
        {sidebarMobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={toggleSidebarMobile}
            className="fixed inset-0 z-40 bg-black/60 md:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        className={`fixed left-0 top-0 z-40 flex h-screen flex-col border-r border-white/[0.06] bg-[#0f0f18]/95 backdrop-blur-xl transition-all duration-300
          ${sidebarCollapsed ? 'w-16' : 'w-64'}
          ${sidebarMobileOpen ? 'translate-x-0' : '-translate-x-full'}
          md:translate-x-0
        `}
      >
        {/* Logo */}
        <div className="flex h-16 items-center gap-3 border-b border-white/[0.06] px-4">
          <AnimatedTrishul size={32} />
          {!sidebarCollapsed && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-lg font-bold text-white"
            >
              CodeFlow
            </motion.span>
          )}
        </div>

        {/* New Analysis Button */}
        <div className="px-2 pt-4 pb-2">
          <button
            onClick={() => {
              navigate('/dashboard');
              setShowProfile(false);
              setShowSaved(false);
              if (sidebarMobileOpen) toggleSidebarMobile();
            }}
            className={`flex w-full items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-violet-500 px-3 py-2.5 text-sm font-medium text-white shadow-lg shadow-violet-500/20 transition-all hover:shadow-violet-500/30 hover:brightness-110 ${
              sidebarCollapsed ? 'justify-center' : ''
            }`}
          >
            <Plus size={16} className="flex-shrink-0" />
            {!sidebarCollapsed && <span>New Analysis</span>}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-2 py-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = 
              (item.id === 'home' && location.pathname === '/dashboard' && !showProfile && !showSaved) ||
              (item.id === 'analyses' && location.pathname === '/results') ||
              (item.id === 'settings' && showProfile) ||
              (item.id === 'reports' && showSaved) ||
              false;

            return (
              <button
                key={item.id}
                title={sidebarCollapsed ? item.label : undefined}
                onClick={() => handleNavClick(item)}
                className={`relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 transition-all duration-200 ${
                  isActive
                    ? 'bg-violet-500/10 text-violet-300'
                    : 'text-slate-400 hover:bg-white/[0.04] hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-r-full bg-violet-500"
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  />
                )}
                <Icon size={18} className="flex-shrink-0" />
                {!sidebarCollapsed && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-sm font-medium"
                  >
                    {item.label}
                  </motion.span>
                )}
              </button>
            );
          })}
        </nav>

        {/* User Profile Section */}
        <div className="border-t border-white/[0.06] p-3">
          <div className={`flex items-center gap-3 ${sidebarCollapsed ? 'justify-center' : ''}`}>
            {/* Avatar */}
            <div
              className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
              style={{
                background: 'linear-gradient(135deg, #7c3aed, #22d3ee)',
                boxShadow: '0 2px 10px rgba(124, 58, 237, 0.3)',
              }}
            >
              {userInitial}
            </div>

            {!sidebarCollapsed && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex-1 min-w-0"
              >
                <p className="truncate text-sm font-medium text-white">
                  {user?.name || user?.username || 'User'}
                </p>
                <p className="truncate text-xs text-slate-500">
                  {user?.email || 'user@codeflow.ai'}
                </p>
              </motion.div>
            )}

            {!sidebarCollapsed && (
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                onClick={handleLogout}
                className="flex-shrink-0 rounded-lg p-2 text-slate-500 transition-colors hover:bg-red-500/10 hover:text-red-400"
                title="Logout"
              >
                <LogOut size={16} />
              </motion.button>
            )}
          </div>

          {/* Logout button when collapsed */}
          {sidebarCollapsed && (
            <button
              onClick={handleLogout}
              className="mt-2 flex w-full items-center justify-center rounded-lg p-2 text-slate-500 transition-colors hover:bg-red-500/10 hover:text-red-400"
              title="Logout"
            >
              <LogOut size={16} />
            </button>
          )}
        </div>

        {/* Collapse Toggle — desktop only */}
        <div className="hidden border-t border-white/[0.06] p-2 md:block">
          <button
            onClick={toggleSidebar}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="sidebar-collapse-btn flex w-full items-center justify-center rounded-lg p-2.5 text-slate-300 transition-all"
          >
            {sidebarCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>
      </motion.aside>

      {/* ─── User Profile Overlay ─── */}
      <AnimatePresence>
        {showProfile && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
            onClick={() => setShowProfile(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="glass-strong w-full max-w-md mx-4 p-8 rounded-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-white">User Profile</h2>
                <button
                  onClick={() => setShowProfile(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Avatar */}
              <div className="flex flex-col items-center mb-6">
                <div
                  className="flex h-20 w-20 items-center justify-center rounded-full text-3xl font-bold text-white mb-3"
                  style={{
                    background: 'linear-gradient(135deg, #7c3aed, #22d3ee)',
                    boxShadow: '0 4px 24px rgba(124,58,237,0.4)',
                  }}
                >
                  {userInitial}
                </div>
                <h3 className="text-xl font-bold text-white">{user?.name || user?.username || 'User'}</h3>
                <p className="text-sm text-slate-500">{user?.email || 'user@codeflow.ai'}</p>
                {user?.role && (
                  <span className="mt-1 inline-block rounded-full bg-violet-500/15 px-2.5 py-0.5 text-xs font-medium text-violet-300">
                    {user.role}
                  </span>
                )}
              </div>

              {/* Profile details */}
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                  <User size={16} className="text-violet-400" />
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider">Name</p>
                    <p className="text-sm text-white">{user?.name || user?.username || 'N/A'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                  <Mail size={16} className="text-cyan-400" />
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider">Email</p>
                    <p className="text-sm text-white">{user?.email || 'N/A'}</p>
                  </div>
                </div>
                {user?.branch && (
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                    <GraduationCap size={16} className="text-amber-400" />
                    <div>
                      <p className="text-[10px] text-slate-500 uppercase tracking-wider">Branch</p>
                      <p className="text-sm text-white">{user.branch}</p>
                    </div>
                  </div>
                )}
                {user?.collegeName && (
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                    <Building2 size={16} className="text-pink-400" />
                    <div>
                      <p className="text-[10px] text-slate-500 uppercase tracking-wider">College</p>
                      <p className="text-sm text-white">{user.collegeName}</p>
                    </div>
                  </div>
                )}
                <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                  <Shield size={16} className="text-emerald-400" />
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider">Role</p>
                    <p className="text-sm text-white">{user?.role || 'STUDENT'}</p>
                  </div>
                </div>
                <div className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${backendOnline ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-amber-500/5 border-amber-500/20'}`}>
                  {backendOnline ? <Wifi size={16} className="text-emerald-400" /> : <WifiOff size={16} className="text-amber-400" />}
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider">Server Status</p>
                    <p className={`text-sm ${backendOnline ? 'text-emerald-400' : 'text-amber-400'}`}>
                      {backendOnline === null ? 'Checking...' : backendOnline ? 'Online' : 'Offline Mode'}
                    </p>
                  </div>
                </div>
              </div>

              <button
                onClick={handleLogout}
                className="mt-6 w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-medium hover:bg-red-500/20 transition-colors"
              >
                <LogOut size={14} />
                Sign Out
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─── Saved Analysis History Overlay ─── */}
      <AnimatePresence>
        {showSaved && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
            onClick={() => setShowSaved(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="glass-strong w-full max-w-2xl mx-4 p-6 rounded-2xl max-h-[80vh] overflow-hidden flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <FileText size={18} className="text-violet-400" />
                  <h2 className="text-lg font-bold text-white">Saved Analysis History</h2>
                  <span className="text-xs text-slate-500">({analysisHistory.length})</span>
                </div>
                <button
                  onClick={() => setShowSaved(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors"
                >
                  <X size={18} />
                </button>
              </div>

              {analysisHistory.length === 0 ? (
                <div className="py-16 text-center">
                  <FileText size={40} className="text-slate-600 mx-auto mb-3" />
                  <p className="text-sm text-slate-400">No saved analyses yet.</p>
                  <p className="text-xs text-slate-600 mt-1">Run an analysis to see it here.</p>
                </div>
              ) : (
                <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                  {analysisHistory.map((entry) => (
                    <motion.div
                      key={entry.id}
                      whileHover={{ scale: 1.01 }}
                      className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.06] cursor-pointer hover:border-violet-500/20 hover:bg-white/[0.04] transition-all"
                      onClick={() => handleLoadHistory(entry)}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium text-slate-400 capitalize">{entry.language}</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-violet-500/10 text-violet-300 font-medium">
                            {entry.mode === 'free' ? 'Free AI' : entry.mode === 'pro' ? 'Pro AI' : 'Local'}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-600">{formatTimestamp(entry.timestamp)}</span>
                      </div>
                      <pre className="text-[11px] text-slate-500 font-mono leading-relaxed whitespace-pre-wrap overflow-hidden mb-2" style={{ maxHeight: '4rem', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical' }}>
                        {entry.code?.substring(0, 200) || 'No code'}
                      </pre>
                      <p className="text-xs text-slate-400 truncate text-safe">{entry.summary}</p>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
