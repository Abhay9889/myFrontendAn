import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, GitBranch, Play, BarChart3, Network, TreePine, 
  Shield, Lightbulb, GraduationCap, ArrowLeft, Share2, Download, Bot 
} from 'lucide-react';
import Sidebar from '../components/dashboard/Sidebar.jsx';
import OverviewTab from '../components/results/OverviewTab.jsx';
import FlowchartTab from '../components/results/FlowchartTab.jsx';
import ExecutionTab from '../components/results/ExecutionTab.jsx';
import ComplexityTab from '../components/results/ComplexityTab.jsx';
import DependencyTab from '../components/results/DependencyTab.jsx';
import ASTTab from '../components/results/ASTTab.jsx';
import SecurityTab from '../components/results/SecurityTab.jsx';
import SuggestionsTab from '../components/results/SuggestionsTab.jsx';
import TutorTab from '../components/results/TutorTab.jsx';
import AIDetectionTab from '../components/results/AIDetectionTab.jsx';
import useAppStore from '../store/appStore.js';

const tabs = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'flowchart', label: 'Flowchart', icon: GitBranch },
  { id: 'execution', label: 'Execution', icon: Play },
  { id: 'complexity', label: 'Complexity', icon: BarChart3 },
  { id: 'dependencies', label: 'Dependencies', icon: Network },
  { id: 'ast', label: 'AST', icon: TreePine },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'aidetection', label: 'AI Detection', icon: Bot },
  { id: 'suggestions', label: 'Suggestions', icon: Lightbulb },
  { id: 'tutor', label: 'AI Tutor', icon: GraduationCap },
];

export default function ResultsWorkspace() {
  const navigate = useNavigate();
  const { analysisResult, activeTab, setActiveTab, sidebarCollapsed, code } = useAppStore();
  const [actionMessage, setActionMessage] = useState('');

  const report = analysisResult ? {
    generatedAt: new Date().toISOString(),
    code,
    analysis: analysisResult,
  } : null;

  const handleExport = () => {
    if (!report) return;
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'codeflow-analysis.json';
    link.click();
    URL.revokeObjectURL(url);
    setActionMessage('Report downloaded');
  };

  const handleShare = async () => {
    if (!report) return;
    const shareText = analysisResult.summary || 'CodeFlow analysis report';
    try {
      if (navigator.share) {
        await navigator.share({ title: 'CodeFlow Analysis', text: shareText });
        setActionMessage('Share sheet opened');
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText);
        setActionMessage('Summary copied to clipboard');
      } else {
        setActionMessage('Sharing is unavailable in this browser');
      }
    } catch (error) {
      if (error?.name !== 'AbortError') setActionMessage('Unable to share this report');
    }
  };

  // If no results, redirect to dashboard
  if (!analysisResult) {
    return (
      <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }}
        className="flex min-h-screen items-center justify-center bg-bg-primary"
      >
        <div className="text-center px-4">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
            className="mx-auto mb-6 h-16 w-16 rounded-full border-2 border-violet-500 border-t-transparent"
          />
          <h2 className="mb-2 text-xl text-white">No Analysis Data</h2>
          <p className="mb-6 text-slate-400">Run an analysis first to see results here.</p>
          <button onClick={() => navigate('/dashboard')} className="btn-primary">
            <span>Go to Dashboard</span>
          </button>
        </div>
      </motion.div>
    );
  }

  const renderTab = () => {
    switch (activeTab) {
      case 'overview': return <OverviewTab data={analysisResult} code={code} />;
      case 'flowchart': return <FlowchartTab data={analysisResult.flowchart} />;
      case 'execution': return <ExecutionTab data={analysisResult.execution} code={code} />;
      case 'complexity': return <ComplexityTab data={analysisResult.complexity} />;
      case 'dependencies': return <DependencyTab data={analysisResult.dependencies} />;
      case 'ast': return <ASTTab data={analysisResult.ast} />;
      case 'security': return <SecurityTab data={analysisResult.security} />;
      case 'aidetection': return <AIDetectionTab data={analysisResult.aiDetection} code={code} />;
      case 'suggestions': return <SuggestionsTab data={analysisResult.optimizations} />;
      case 'tutor': return <TutorTab data={analysisResult.tutor} />;
      default: return <OverviewTab data={analysisResult} code={code} />;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex min-h-screen bg-bg-primary"
    >
      <Sidebar />

      <main className="min-w-0 flex-1 transition-all duration-300">

        <div className={`results-main transition-all duration-300 ${sidebarCollapsed ? 'sidebar-collapsed' : 'sidebar-expanded'}`}>
          {/* Top bar */}
          <div className="sticky top-0 z-30 border-b border-white/[0.06] bg-bg-primary/80 backdrop-blur-xl">
            <div className="flex items-center justify-between px-4 py-3 sm:px-6">
              <div className="flex items-center gap-3 pl-16 md:pl-0">
                <button 
                  onClick={() => navigate('/dashboard')}
                  aria-label="Back to dashboard"
                  className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-white/[0.05] hover:text-white"
                >
                  <ArrowLeft size={18} />
                </button>
                <div className="min-w-0">
                  <h1 className="text-base font-semibold text-white sm:text-lg">Analysis Results</h1>
                  <p className="truncate text-xs text-slate-500">{analysisResult.summary || 'Analysis complete'}</p>
                </div>
              </div>
              <div className="hidden items-center gap-2 sm:flex">
                <button onClick={handleShare} className="btn-secondary py-2 px-4 text-sm">
                  <Share2 size={14} />
                  <span>Share</span>
                </button>
                <button onClick={handleExport} className="btn-secondary py-2 px-4 text-sm">
                  <Download size={14} />
                  <span>Export</span>
                </button>
              </div>
            </div>

            {/* Tab bar */}
            <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 sm:px-6" style={{ maskImage: 'linear-gradient(to right, transparent, black 32px, black calc(100% - 32px), transparent)', WebkitMaskImage: 'linear-gradient(to right, transparent, black 32px, black calc(100% - 32px), transparent)' }}>
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    title={tab.label}
                    className={`relative flex items-center gap-1.5 whitespace-nowrap rounded-t-lg px-3 py-2.5 text-xs font-medium transition-colors sm:gap-2 sm:px-4 sm:text-sm ${
                      isActive 
                        ? 'text-white' 
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Icon size={14} className="sm:h-[15px] sm:w-[15px]" />
                    <span className="hidden sm:inline">{tab.label}</span>
                    {isActive && (
                      <motion.div
                        layoutId="activeTab"
                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-violet-500 to-cyan-400"
                        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tab content */}
          <div className="p-4 sm:p-6 min-w-0 overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.2 }}
              >
                {renderTab()}
              </motion.div>
            </AnimatePresence>
          </div>

          {actionMessage && (
            <div className="fixed bottom-5 right-5 z-50 rounded-lg border border-violet-500/30 bg-[#15121f] px-4 py-2 text-sm text-violet-200 shadow-xl">
              {actionMessage}
            </div>
          )}
        </div>
      </main>
    </motion.div>
  );
}
