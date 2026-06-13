import { motion } from 'framer-motion';
import { 
  Code, TreePine, Scan, GitBranch, Network, Calculator, 
  AlertTriangle, MessageSquare, Palette 
} from 'lucide-react';
import useAppStore from '../../store/appStore.js';

const stages = [
  { label: 'Parsing Code', icon: Code, color: 'text-violet-400' },
  { label: 'Building AST', icon: TreePine, color: 'text-indigo-400' },
  { label: 'Detecting Functions', icon: Scan, color: 'text-blue-400' },
  { label: 'Generating Flowchart', icon: GitBranch, color: 'text-cyan-400' },
  { label: 'Building Dependency Graph', icon: Network, color: 'text-teal-400' },
  { label: 'Calculating Complexity', icon: Calculator, color: 'text-emerald-400' },
  { label: 'Detecting Issues', icon: AlertTriangle, color: 'text-amber-400' },
  { label: 'Creating Explanation', icon: MessageSquare, color: 'text-orange-400' },
  { label: 'Generating Visuals', icon: Palette, color: 'text-rose-400' },
];

export default function AnalysisLoader() {
  const { analysisStage, analysisProgress } = useAppStore();

  const currentIndex = stages.findIndex(s => s.label === analysisStage);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="glass p-8 max-w-2xl mx-auto"
    >
      {/* Animated orb */}
      <div className="flex justify-center mb-8">
        <div className="relative w-24 h-24">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
            className="absolute inset-0 rounded-full border-2 border-violet-500/30 border-t-violet-500"
          />
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ duration: 5, repeat: Infinity, ease: 'linear' }}
            className="absolute inset-2 rounded-full border-2 border-cyan-500/30 border-b-cyan-400"
          />
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute inset-4 rounded-full bg-gradient-to-br from-violet-500/20 to-cyan-500/20 backdrop-blur-sm"
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <motion.span
              key={analysisProgress}
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-lg font-bold text-white"
            >
              {Math.round(analysisProgress)}%
            </motion.span>
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mb-8">
        <div className="h-1.5 bg-white/[0.05] rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${analysisProgress}%` }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="h-full bg-gradient-to-r from-violet-500 to-cyan-400 rounded-full relative"
          >
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow-lg shadow-violet-500/50" />
          </motion.div>
        </div>
      </div>

      {/* Stages */}
      <div className="space-y-2">
        {stages.map((stage, idx) => {
          const Icon = stage.icon;
          const isActive = idx === currentIndex;
          const isDone = idx < currentIndex;

          return (
            <motion.div
              key={stage.label}
              initial={{ opacity: 0, x: -20 }}
              animate={{ 
                opacity: isDone || isActive ? 1 : 0.3,
                x: 0
              }}
              transition={{ delay: idx * 0.05, duration: 0.3 }}
              className={`flex items-center gap-3 px-4 py-2 rounded-lg transition-all duration-300 ${
                isActive ? 'bg-white/[0.04]' : ''
              }`}
            >
              <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
                isDone 
                  ? 'bg-emerald-500/20' 
                  : isActive 
                    ? 'bg-violet-500/20' 
                    : 'bg-white/[0.03]'
              }`}>
                {isDone ? (
                  <motion.svg
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    className="w-3 h-3 text-emerald-400"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={3}
                  >
                    <motion.path d="M5 13l4 4L19 7" />
                  </motion.svg>
                ) : isActive ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    className="w-3 h-3 border border-violet-400 border-t-transparent rounded-full"
                  />
                ) : (
                  <div className="w-1.5 h-1.5 bg-slate-600 rounded-full" />
                )}
              </div>
              <Icon size={14} className={isDone ? 'text-emerald-400' : isActive ? stage.color : 'text-slate-600'} />
              <span className={`text-sm font-medium ${
                isDone ? 'text-slate-300' : isActive ? 'text-white' : 'text-slate-600'
              }`}>
                {stage.label}
              </span>
              {isActive && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                  className="ml-auto text-xs text-violet-400"
                >
                  Processing...
                </motion.div>
              )}
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
