import { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield, ShieldAlert, ShieldCheck, AlertTriangle,
  AlertCircle, Info, ChevronRight, FileWarning
} from 'lucide-react';

const SEVERITY_CONFIG = {
  high: {
    color: 'text-red-400',
    bg: 'bg-red-500/10',
    border: 'border-red-500/20',
    icon: AlertCircle,
    label: 'High',
  },
  medium: {
    color: 'text-amber-400',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/20',
    icon: AlertTriangle,
    label: 'Medium',
  },
  low: {
    color: 'text-blue-400',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/20',
    icon: Info,
    label: 'Low',
  },
};

/* ─── score gauge ─── */
function SecurityGauge({ score }) {
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color = score >= 80 ? '#10b981' : score >= 50 ? '#f59e0b' : '#ef4444';
  const label = score >= 80 ? 'Secure' : score >= 50 ? 'Moderate' : 'At Risk';

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative w-36 h-36">
        <svg width={144} height={144} className="transform -rotate-90">
          <circle cx={72} cy={72} r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={8} />
          <motion.circle
            cx={72} cy={72} r={radius}
            fill="none"
            stroke={color}
            strokeWidth={8}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold text-white">{score}</span>
          <span className="text-xs text-slate-500 font-medium mt-0.5">{label}</span>
        </div>
      </div>
      <span className="text-xs text-slate-500 font-medium uppercase tracking-wider">Security Score</span>
    </div>
  );
}

/* ─── issue card ─── */
function IssueCard({ issue, index }) {
  const config = SEVERITY_CONFIG[issue.severity] ?? SEVERITY_CONFIG.low;
  const Icon = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      className={`glass p-4 ${config.border} border-l-2 transition-colors hover:bg-white/[0.04]`}
    >
      <div className="flex items-start gap-3">
        <div className={`p-2 rounded-lg ${config.bg} shrink-0 mt-0.5`}>
          <Icon size={16} className={config.color} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className="text-sm font-semibold text-white">{issue.title}</h4>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${config.bg} ${config.color} border ${config.border}`}>
              {config.label}
            </span>
            {issue.line != null && (
              <span className="text-[10px] text-slate-600 font-mono">Line {issue.line}</span>
            )}
          </div>
          <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{issue.description}</p>
          {issue.code && (
            <pre className="mt-2 px-3 py-1.5 rounded-md bg-white/[0.03] border border-white/[0.04] text-xs text-slate-400 font-mono overflow-x-auto">
              {issue.code}
            </pre>
          )}
          {issue.recommendation && (
            <div className="mt-2 flex items-start gap-2 p-2 rounded-md bg-emerald-500/5 border border-emerald-500/10">
              <ShieldCheck size={13} className="text-emerald-400 shrink-0 mt-0.5" />
              <p className="text-xs text-emerald-300 leading-relaxed">{issue.recommendation}</p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

/* ─── main component ─── */
export default function SecurityTab({ data }) {
  const issues = data?.issues ?? [];
  const score = data?.score ?? 100;
  const summary = data?.summary ?? 'No security analysis available.';

  const highCount = useMemo(() => issues.filter(i => i.severity === 'high').length, [issues]);
  const mediumCount = useMemo(() => issues.filter(i => i.severity === 'medium').length, [issues]);
  const lowCount = useMemo(() => issues.filter(i => i.severity === 'low').length, [issues]);

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center">
        <Shield size={48} className="text-violet-500 mb-4 animate-pulse-glow" />
        <h3 className="text-xl font-semibold text-white mb-2">No Security Data</h3>
        <p className="text-slate-400 max-w-sm">Run an analysis to check for security vulnerabilities.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* ── hero card ── */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass p-8 flex flex-col md:flex-row items-center justify-between gap-8"
      >
        <div className="text-center md:text-left flex-1">
          <div className="flex items-center gap-2 mb-2">
            {score >= 80 ? (
              <ShieldCheck size={20} className="text-emerald-400" />
            ) : score >= 50 ? (
              <Shield size={20} className="text-amber-400" />
            ) : (
              <ShieldAlert size={20} className="text-red-400" />
            )}
            <span className="text-xs uppercase tracking-wider text-slate-500 font-medium">Security Analysis</span>
          </div>
          <p className="text-slate-300 text-sm leading-relaxed max-w-lg">{summary}</p>

          {/* severity counters */}
          <div className="flex items-center gap-4 mt-4">
            {highCount > 0 && (
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-red-500" />
                <span className="text-xs text-red-400 font-medium">{highCount} High</span>
              </div>
            )}
            {mediumCount > 0 && (
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-amber-500" />
                <span className="text-xs text-amber-400 font-medium">{mediumCount} Medium</span>
              </div>
            )}
            {lowCount > 0 && (
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-blue-500" />
                <span className="text-xs text-blue-400 font-medium">{lowCount} Low</span>
              </div>
            )}
            {issues.length === 0 && (
              <span className="text-xs text-emerald-400 font-medium">No issues found</span>
            )}
          </div>
        </div>
        <SecurityGauge score={score} />
      </motion.div>

      {/* ── issues list ── */}
      {issues.length > 0 ? (
        <div className="space-y-3">
          <motion.h3
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-sm font-semibold text-white flex items-center gap-2"
          >
            <FileWarning size={15} className="text-amber-400" />
            Detected Issues ({issues.length})
          </motion.h3>
          {issues.map((issue, i) => (
            <IssueCard key={`${issue.title}-${issue.line}-${i}`} issue={issue} index={i} />
          ))}
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass p-8 flex flex-col items-center text-center"
        >
          <ShieldCheck size={40} className="text-emerald-500 mb-3" />
          <h3 className="text-lg font-semibold text-white mb-1">All Clear!</h3>
          <p className="text-sm text-slate-400 max-w-md">
            No security vulnerabilities were detected in your code. Keep up the good practices!
          </p>
        </motion.div>
      )}
    </div>
  );
}
