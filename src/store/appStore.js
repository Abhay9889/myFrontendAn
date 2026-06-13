import { create } from 'zustand';

// Load analysis history from localStorage
const loadHistory = () => {
  try {
    const stored = localStorage.getItem('codeflow_history');
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

// Save analysis history to localStorage
const saveHistory = (history) => {
  try {
    // Keep only last 20 entries
    const trimmed = history.slice(0, 20);
    localStorage.setItem('codeflow_history', JSON.stringify(trimmed));
  } catch {
    // Ignore storage errors
  }
};

const useAppStore = create((set, get) => ({
  // --- Code Input State ---
  code: '',
  language: 'javascript',
  fileName: 'untitled.js',
  files: [],
  activeFileIndex: 0,

  setCode: (code) => set({ code }),
  setLanguage: (language) => set({ language }),
  setFileName: (fileName) => set({ fileName }),
  setFiles: (files) => set({ files }),
  setActiveFileIndex: (activeFileIndex) => set({ activeFileIndex }),

  addFile: (file) => set((state) => ({ 
    files: [...state.files, file],
    activeFileIndex: state.files.length 
  })),

  // --- Analysis State ---
  analysisResult: null,
  isAnalyzing: false,
  analysisStage: '',
  analysisProgress: 0,

  setAnalysisResult: (analysisResult) => set({ analysisResult }),
  setIsAnalyzing: (isAnalyzing) => set({ isAnalyzing }),
  setAnalysisStage: (stage) => set({ analysisStage: stage }),
  setAnalysisProgress: (progress) => set({ analysisProgress: progress }),

  startAnalysis: () => set({ 
    isAnalyzing: true, 
    analysisStage: 'Initializing...', 
    analysisProgress: 0,
    analysisResult: null 
  }),

  completeAnalysis: (result) => set({ 
    isAnalyzing: false, 
    analysisStage: 'Complete', 
    analysisProgress: 100,
    analysisResult: result 
  }),

  // --- Analysis Mode ---
  analysisMode: 'free', // 'free' | 'pro' | 'local'
  setAnalysisMode: (mode) => set({ analysisMode: mode }),

  // --- Analysis History ---
  analysisHistory: loadHistory(),

  addToHistory: (entry) => {
    const state = get();
    const newHistory = [
      {
        id: Date.now(),
        timestamp: new Date().toISOString(),
        ...entry,
      },
      ...state.analysisHistory,
    ].slice(0, 20);

    saveHistory(newHistory);
    set({ analysisHistory: newHistory });
  },

  loadFromHistory: (historyEntry) => {
    set({
      code: historyEntry.code || '',
      language: historyEntry.language || 'javascript',
      analysisResult: historyEntry.result || null,
    });
  },

  clearHistory: () => {
    localStorage.removeItem('codeflow_history');
    set({ analysisHistory: [] });
  },

  // --- UI State ---
  sidebarCollapsed: false,
  sidebarMobileOpen: false,
  activeTab: 'overview',
  currentPage: 'landing',

  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  toggleSidebarMobile: () => set((state) => ({ sidebarMobileOpen: !state.sidebarMobileOpen })),
  setActiveTab: (activeTab) => set({ activeTab }),
  setCurrentPage: (currentPage) => set({ currentPage }),

  // --- Execution Playback State ---
  executionStep: 0,
  isPlaying: false,
  playbackSpeed: 1,

  setExecutionStep: (step) => set({ executionStep: step }),
  setIsPlaying: (isPlaying) => set({ isPlaying }),
  setPlaybackSpeed: (speed) => set({ playbackSpeed: speed }),

  nextStep: () => set((state) => {
    const result = state.analysisResult;
    if (!result?.execution?.steps) return state;
    const maxStep = result.execution.steps.length - 1;
    return { executionStep: Math.min(state.executionStep + 1, maxStep) };
  }),

  prevStep: () => set((state) => ({
    executionStep: Math.max(state.executionStep - 1, 0)
  })),

  // --- Tutor Mode ---
  tutorLevel: 'beginner',
  setTutorLevel: (level) => set({ tutorLevel: level }),

  // --- Reset ---
  resetAnalysis: () => set({
    analysisResult: null,
    isAnalyzing: false,
    analysisStage: '',
    analysisProgress: 0,
    executionStep: 0,
    isPlaying: false,
    activeTab: 'overview',
  }),
}));

export default useAppStore;
