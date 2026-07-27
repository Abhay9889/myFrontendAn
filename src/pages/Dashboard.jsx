import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { History, Trash2, Clock, Code2, Zap, Cpu, Sparkles, Eye, Lock } from 'lucide-react';
import Sidebar from '../components/dashboard/Sidebar.jsx';
import CodeInput from '../components/dashboard/CodeInput.jsx';
import AnalysisLoader from '../components/dashboard/AnalysisLoader.jsx';
import useAppStore from '../store/appStore.js';
import useAuthStore from '../store/authStore.js';
import { analyzeCode } from '../engine/analyzer.js';
import { analyzeFree, isFreeAIConfigured } from '../engine/freeAI.js';
import api from '../engine/api.js';
import { mapBackendResult } from '../engine/resultMapper.js';

export default function Dashboard() {
  const navigate = useNavigate();
  const { 
    code, setCode, language, setLanguage,
    isAnalyzing, startAnalysis, completeAnalysis,
    setAnalysisStage, setAnalysisProgress,
    sidebarCollapsed,
    analysisMode, setAnalysisMode,
    analysisHistory, addToHistory, loadFromHistory, clearHistory,
    setAnalysisResult,
  } = useAppStore();
  const { user } = useAuthStore();

  const stages = [
    'Parsing Code',
    'Building AST',
    'Detecting Functions',
    'Generating Flowchart',
    'Building Dependency Graph',
    'Calculating Complexity',
    'Detecting Issues',
    'Creating Explanation',
    'Generating Visuals'
  ];

  const freeStages = [
    'Preparing Code',
    'Connecting to AI Model',
    'Analyzing Structure',
    'AI Processing...',
    'Generating Insights',
    'Building Results'
  ];

  const handleAnalyze = useCallback(async () => {
    if (!code.trim()) return;
    
    startAnalysis();

    const currentStages = analysisMode === 'free' ? freeStages : stages;

    // Cinematic staged loading
    for (let i = 0; i < currentStages.length; i++) {
      setAnalysisStage(currentStages[i]);
      setAnalysisProgress(((i + 1) / currentStages.length) * 100);
      await new Promise(r => setTimeout(r, 400 + Math.random() * 300));
    }

    let result;
    try {
      if (analysisMode === 'free') {
        // Use free AI model (Groq/Llama 3.3)
        try {
          result = await analyzeFree(code, language);
        } catch (freeErr) {
          console.warn('Free AI failed, falling back to local:', freeErr.message);
          result = analyzeCode(code, language);
        }
      } else if (analysisMode === 'pro') {
        // Try backend API
        try {
          const backendResponse = await api.post('/api/analyze', { code, language });
          result = mapBackendResult(backendResponse, code, language);
        } catch (err) {
          console.warn('Backend unavailable, using local engine:', err.message);
          result = analyzeCode(code, language);
        }
      } else {
        // Local analysis
        result = analyzeCode(code, language);
      }
    } catch (err) {
      console.warn('Analysis error, using local engine:', err.message);
      result = analyzeCode(code, language);
    }

    completeAnalysis(result);

    // Save to history
    addToHistory({
      code: code.substring(0, 500), // Store first 500 chars
      language,
      mode: analysisMode,
      summary: result?.overview?.summary || 'Analysis complete',
      functionCount: result?.functions?.length || 0,
      result, // Store full result for reload
    });

    // Navigate to results
    setTimeout(() => navigate('/results'), 500);
  }, [code, language, analysisMode]);

  const handleLoadHistory = (entry) => {
    loadFromHistory(entry);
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

  const getModeIcon = (mode) => {
    switch (mode) {
      case 'free': return <Sparkles size={12} className="text-emerald-400" />;
      case 'pro': return <Zap size={12} className="text-violet-400" />;
      default: return <Cpu size={12} className="text-cyan-400" />;
    }
  };

  const getModeLabel = (mode) => {
    switch (mode) {
      case 'free': return 'Free AI';
      case 'pro': return 'Pro AI';
      default: return 'Local';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex min-h-screen bg-bg-primary bg-grid"
    >
      <Sidebar />

      {/* Main content */}
      <main
        className="min-w-0 flex-1 transition-all duration-300 relative overflow-hidden"
        style={{ marginLeft: '0px' }}
      >

        {/* Animated background orbs */}
        <div className="pointer-events-none absolute inset-0 z-0">
          <motion.div className="absolute rounded-full blur-[120px]" style={{ top: '-5%', right: '10%', width: '400px', height: '400px', background: 'radial-gradient(circle, rgba(124,58,237,0.08) 0%, transparent 70%)' }} animate={{ x: [0, 30, -20, 0], y: [0, -20, 30, 0], scale: [1, 1.15, 0.95, 1] }} transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }} />
          <motion.div className="absolute rounded-full blur-[100px]" style={{ bottom: '10%', left: '5%', width: '350px', height: '350px', background: 'radial-gradient(circle, rgba(34,211,238,0.06) 0%, transparent 70%)' }} animate={{ x: [0, -25, 15, 0], y: [0, 25, -15, 0], scale: [1, 0.9, 1.1, 1] }} transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }} />
          <motion.div className="absolute rounded-full blur-[90px]" style={{ top: '40%', left: '50%', width: '300px', height: '300px', background: 'radial-gradient(circle, rgba(139,92,246,0.05) 0%, transparent 70%)' }} animate={{ x: [0, 20, -30, 0], y: [0, -30, 20, 0] }} transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }} />
        </div>

        <div className={`dashboard-main p-4 sm:p-6 transition-all duration-300 relative z-10 ${sidebarCollapsed ? 'sidebar-collapsed' : 'sidebar-expanded'}`}>
          <div className="mx-auto max-w-6xl">
            {/* Welcome Banner */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 rounded-2xl overflow-hidden sm:mb-8 pt-16 md:pt-0"
            >
              <div
                className="relative rounded-2xl p-6 sm:p-8"
                style={{
                  background: 'linear-gradient(135deg, rgba(124,58,237,0.12) 0%, rgba(34,211,238,0.06) 60%, rgba(124,58,237,0.04) 100%)',
                  border: '1px solid rgba(124,58,237,0.18)',
                }}
              >
                {/* Subtle grid overlay */}
                <div
                  className="pointer-events-none absolute inset-0 rounded-2xl"
                  style={{
                    backgroundImage: 'radial-gradient(rgba(255,255,255,0.02) 1px, transparent 1px)',
                    backgroundSize: '28px 28px',
                  }}
                />
                {/* Ambient glow */}
                <div
                  className="pointer-events-none absolute -top-10 right-10 h-40 w-40 rounded-full blur-3xl"
                  style={{ background: 'rgba(124,58,237,0.18)' }}
                />

                <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-4">
                    {/* Avatar */}
                    <div
                      className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl text-xl font-bold text-white shadow-lg"
                      style={{ background: 'linear-gradient(135deg, #7c3aed, #22d3ee)', boxShadow: '0 4px 20px rgba(124,58,237,0.4)' }}
                    >
                      {(user?.name || user?.username)?.charAt(0)?.toUpperCase() || '✦'}
                    </div>
                    <div>
                      <p className="text-xs font-medium text-violet-300 mb-0.5">Welcome back</p>
                      <h1 className="text-xl font-bold text-white sm:text-2xl text-safe">
                        Ready to analyze some code?
                      </h1>
                      <p className="mt-0.5 text-xs text-slate-400 sm:text-sm text-safe">
                        Paste your code below and get AI-powered insights instantly.
                      </p>
                    </div>
                  </div>

                  {/* Analysis Mode Toggle */}
                  <div className="flex flex-col items-end gap-2">
                    <span className="text-[10px] text-slate-500 uppercase tracking-wider font-medium">Analysis Engine</span>
                    <div className="analysis-mode-toggle">
                      <button
                        className={`analysis-mode-btn free ${analysisMode === 'free' ? 'active' : ''}`}
                        onClick={() => setAnalysisMode('free')}
                        title="Free AI — Powered by Llama 3.3 70B"
                      >
                        <span className="flex items-center gap-1.5">
                          <Sparkles size={12} />
                          ✦ Llama 3.3 70B
                        </span>
                      </button>
                      <button
                        className="analysis-mode-btn pro-disabled"
                        disabled
                        title="Pro AI — Coming Soon"
                        style={{ opacity: 0.4, cursor: 'not-allowed' }}
                      >
                        <span className="flex items-center gap-1.5">
                          <Lock size={10} />
                          Pro
                        </span>
                      </button>
                      <button
                        className={`analysis-mode-btn ${analysisMode === 'local' ? 'active' : ''}`}
                        onClick={() => setAnalysisMode('local')}
                        title="Local Engine — Offline analysis"
                      >
                        <span className="flex items-center gap-1.5">
                          <Cpu size={12} />
                          Local
                        </span>
                      </button>
                    </div>

                  </div>
                </div>
              </div>
            </motion.div>

            {/* Main Content */}
            <AnimatePresence mode="wait">
              {isAnalyzing ? (
                <AnalysisLoader key="loader" />
              ) : (
                <motion.div
                  key="input"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  <CodeInput onAnalyze={handleAnalyze} />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Analysis History Section */}
            {analysisHistory.length > 0 && !isAnalyzing && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="mt-8"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <History size={16} className="text-slate-500" />
                    <h2 className="text-sm font-semibold text-slate-300">Recent Analyses</h2>
                    <span className="text-xs text-slate-600">({analysisHistory.length})</span>
                  </div>
                  <button
                    onClick={clearHistory}
                    className="flex items-center gap-1.5 text-xs text-slate-600 hover:text-red-400 transition-colors"
                  >
                    <Trash2 size={12} />
                    Clear
                  </button>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {analysisHistory.slice(0, 6).map((entry) => (
                    <motion.div
                      key={entry.id}
                      className="history-card group"
                      onClick={() => handleLoadHistory(entry)}
                      whileHover={{ scale: 1.01 }}
                      transition={{ type: 'spring', stiffness: 400 }}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          {getModeIcon(entry.mode)}
                          <span className="text-xs font-medium text-slate-400">
                            {getModeLabel(entry.mode)}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 text-slate-600">
                          <Clock size={10} />
                          <span className="text-[10px]">{formatTimestamp(entry.timestamp)}</span>
                        </div>
                      </div>

                      <div className="mb-2 rounded-lg bg-white/[0.02] border border-white/[0.04] p-2 overflow-hidden">
                        <pre className="text-[10px] text-slate-500 font-mono leading-relaxed whitespace-pre-wrap overflow-hidden" style={{ maxHeight: '3rem', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical' }}>
                          {entry.code?.substring(0, 120) || 'No code'}
                        </pre>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Code2 size={11} className="text-violet-400" />
                          <span className="text-xs text-slate-400 capitalize">{entry.language}</span>
                          {entry.functionCount > 0 && (
                            <span className="text-[10px] text-slate-600">
                              · {entry.functionCount} fn{entry.functionCount > 1 ? 's' : ''}
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-violet-400 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                          <Eye size={10} />
                          View
                        </span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </main>
    </motion.div>
  );
}
