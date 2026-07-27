import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  ResponsiveContainer, RadialBarChart, RadialBar, PolarAngleAxis,
} from 'recharts';
import {
  Code2, FunctionSquare, Gauge, Shield, Sparkles, Layers,
  AlertTriangle, Zap, CheckCircle2, Info, FileCode,
  Braces, ArrowUpRight, Activity, Lock, ChevronRight,
} from 'lucide-react';

/* ═══════════════════════════════════════════════════
   Animated Counter Hook
   ═══════════════════════════════════════════════════ */
function useAnimatedCounter(target, duration = 1800) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (target == null) return;
    const end = Number(target);
    if (Number.isNaN(end)) return;
    let start = 0;
    if (start === end) { setCount(end); return; }
    const range = end - start;
    const startTime = performance.now();
    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4); // ease-out quartic
      setCount(Math.round(start + range * eased));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration]);
  return count;
}

/* ═══════════════════════════════════════════════════
   Circular Progress Gauge (SVG)
   ═══════════════════════════════════════════════════ */
function CircularGauge({ value, size = 120, strokeWidth = 8, color, glowColor, label, sublabel }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(value, 100) / 100) * circumference;
  const center = size / 2;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        {/* glow backdrop */}
        <div
          className="absolute inset-0 rounded-full blur-xl opacity-20"
          style={{ backgroundColor: glowColor ?? color }}
        />
        <svg width={size} height={size} className="transform -rotate-90 relative z-10">
          {/* track */}
          <circle
            cx={center} cy={center} r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth={strokeWidth}
          />
          {/* progress */}
          <motion.circle
            cx={center} cy={center} r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.8, ease: 'easeOut', delay: 0.3 }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center z-20">
          <span className="text-2xl font-bold text-white font-mono">{value}</span>
          {sublabel && <span className="text-[10px] text-slate-500 font-medium mt-0.5">{sublabel}</span>}
        </div>
      </div>
      {label && (
        <span className="text-xs text-slate-500 font-medium uppercase tracking-wider">{label}</span>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   Large Quality Gauge (central hero)
   ═══════════════════════════════════════════════════ */
function QualityGauge({ score }) {
  const animatedScore = useAnimatedCounter(score);
  const size = 180;
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(score, 100) / 100) * circumference;
  const center = size / 2;

  const color = score >= 75 ? '#10b981' : score >= 50 ? '#f59e0b' : '#ef4444';
  const label = score >= 75 ? 'Excellent' : score >= 50 ? 'Fair' : 'Needs Work';
  const glowColor = score >= 75 ? 'rgba(16,185,129,0.25)' : score >= 50 ? 'rgba(245,158,11,0.25)' : 'rgba(239,68,68,0.25)';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.8, delay: 0.2, ease: 'easeOut' }}
      className="flex flex-col items-center gap-3"
    >
      <div className="relative" style={{ width: size, height: size }}>
        {/* glow */}
        <div
          className="absolute inset-4 rounded-full blur-2xl"
          style={{ backgroundColor: glowColor }}
        />
        <svg width={size} height={size} className="transform -rotate-90 relative z-10">
          <circle
            cx={center} cy={center} r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.05)"
            strokeWidth={strokeWidth}
          />
          {/* bg arc highlight */}
          <circle
            cx={center} cy={center} r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.02)"
            strokeWidth={strokeWidth + 8}
          />
          <motion.circle
            cx={center} cy={center} r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 2, ease: 'easeOut', delay: 0.5 }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center z-20">
          <span className="text-5xl font-bold text-white font-mono">{animatedScore}</span>
          <span className="text-xs font-medium mt-1" style={{ color }}>{label}</span>
        </div>
      </div>
      <span className="text-xs text-slate-500 font-medium uppercase tracking-wider">
        Code Quality Score
      </span>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════
   Stat Card with Icon, Counter, and Glow
   ═══════════════════════════════════════════════════ */
function StatCard({ icon: Icon, label, value, color, glowClass, delay, isGauge, gaugeColor }) {
  const displayValue = useAnimatedCounter(value);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.95 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.5, ease: 'easeOut' }}
      className={`glass glass-hover p-5 flex flex-col items-center gap-3 cursor-default relative overflow-hidden group`}
    >
      {/* subtle glow */}
      <div className={`absolute -top-8 -right-8 w-24 h-24 rounded-full blur-2xl opacity-0 group-hover:opacity-30 transition-opacity duration-500 ${glowClass}`} />

      <div className={`p-3 rounded-xl ${color} border border-white/[0.06]`}>
        <Icon size={20} className="text-white" />
      </div>

      {isGauge ? (
        <CircularGauge
          value={value}
          size={80}
          strokeWidth={6}
          color={gaugeColor}
          label=""
        />
      ) : (
        <span className="text-3xl font-bold text-white font-mono">{displayValue}</span>
      )}

      <span className="text-xs uppercase tracking-wider text-slate-500 font-medium text-center">
        {label}
      </span>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════
   Animation Variants
   ═══════════════════════════════════════════════════ */
const stagger = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.07 } },
};
const fadeUp = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};
const fadeIn = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

/* ═══════════════════════════════════════════════════
   Language Badge
   ═══════════════════════════════════════════════════ */
const LANG_COLORS = {
  javascript: { bg: 'bg-yellow-500/15', text: 'text-yellow-400', border: 'border-yellow-500/25' },
  typescript: { bg: 'bg-blue-500/15', text: 'text-blue-400', border: 'border-blue-500/25' },
  python: { bg: 'bg-green-500/15', text: 'text-green-400', border: 'border-green-500/25' },
  java: { bg: 'bg-orange-500/15', text: 'text-orange-400', border: 'border-orange-500/25' },
  cpp: { bg: 'bg-indigo-500/15', text: 'text-indigo-400', border: 'border-indigo-500/25' },
  c: { bg: 'bg-sky-500/15', text: 'text-sky-400', border: 'border-sky-500/25' },
  rust: { bg: 'bg-orange-600/15', text: 'text-orange-300', border: 'border-orange-600/25' },
  go: { bg: 'bg-cyan-500/15', text: 'text-cyan-400', border: 'border-cyan-500/25' },
  default: { bg: 'bg-violet-500/15', text: 'text-violet-400', border: 'border-violet-500/25' },
};

function LanguageBadge({ language }) {
  if (!language) return null;
  const key = language.toLowerCase().replace(/\+\+/g, 'pp').replace(/#/g, 'sharp');
  const colors = LANG_COLORS[key] ?? LANG_COLORS.default;

  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${colors.bg} ${colors.text} ${colors.border}`}>
      <Braces size={12} />
      {language.charAt(0).toUpperCase() + language.slice(1)}
    </span>
  );
}

/* ═══════════════════════════════════════════════════
   INSIGHT SEVERITY CONFIG
   ═══════════════════════════════════════════════════ */
const INSIGHT_CONFIG = {
  warning: {
    icon: AlertTriangle,
    bg: 'bg-amber-500/8',
    border: 'border-amber-500/15',
    text: 'text-amber-200',
    badge: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    label: 'Warning',
  },
  info: {
    icon: Info,
    bg: 'bg-blue-500/8',
    border: 'border-blue-500/15',
    text: 'text-blue-200',
    badge: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    label: 'Info',
  },
  success: {
    icon: CheckCircle2,
    bg: 'bg-emerald-500/8',
    border: 'border-emerald-500/15',
    text: 'text-emerald-200',
    badge: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    label: 'Good',
  },
  error: {
    icon: AlertTriangle,
    bg: 'bg-red-500/8',
    border: 'border-red-500/15',
    text: 'text-red-200',
    badge: 'bg-red-500/20 text-red-400 border-red-500/30',
    label: 'Error',
  },
};

/* ═══════════════════════════════════════════════════
   MAIN COMPONENT
   ═══════════════════════════════════════════════════ */
export default function OverviewTab({ data, code }) {
  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center">
        <Sparkles size={48} className="text-violet-500 mb-4 animate-pulse-glow" />
        <h3 className="text-xl font-semibold text-white mb-2">No Analysis Data Yet</h3>
        <p className="text-slate-400 max-w-sm">
          Run an analysis on your code to see a comprehensive overview here.
        </p>
      </div>
    );
  }

  /* ─── derived values ─── */
  const linesOfCode = data.linesOfCode ?? code?.split('\n').length ?? 0;
  const functionsFound = data.functionsFound ?? data.functions?.length ?? 0;
  const complexityScore = data.complexityScore ?? data.complexity?.score ?? 0;
  const securityScore = data.security?.score ?? 100;
  const functions = data.functions ?? [];
  const insights = data.insights ?? [];
  const architecture = data.architectureOverview ?? data.architecture ?? null;

  /* ─── code quality score ─── */
  const qualityScore = useMemo(() => {
    return Math.min(100, Math.max(0, Math.round(
      (securityScore * 0.3) +
      ((100 - Math.min(complexityScore, 100)) * 0.3) +
      (functionsFound > 0 ? 20 : 0) +
      20
    )));
  }, [securityScore, complexityScore, functionsFound]);

  /* ─── stat cards config ─── */
  const stats = [
    {
      icon: FileCode,
      label: 'Lines of Code',
      value: linesOfCode,
      color: 'bg-violet-500/15',
      glowClass: 'bg-violet-500',
      isGauge: false,
    },
    {
      icon: FunctionSquare,
      label: 'Functions Found',
      value: functionsFound,
      color: 'bg-cyan-500/15',
      glowClass: 'bg-cyan-500',
      isGauge: false,
    },
    {
      icon: Gauge,
      label: 'Complexity Score',
      value: complexityScore,
      color: 'bg-amber-500/15',
      glowClass: 'bg-amber-500',
      isGauge: true,
      gaugeColor: complexityScore >= 70 ? '#ef4444' : complexityScore >= 40 ? '#f59e0b' : '#10b981',
    },
    {
      icon: Shield,
      label: 'Security Score',
      value: securityScore,
      color: 'bg-emerald-500/15',
      glowClass: 'bg-emerald-500',
      isGauge: true,
      gaugeColor: securityScore >= 80 ? '#10b981' : securityScore >= 50 ? '#f59e0b' : '#ef4444',
    },
  ];

  return (
    <div className="space-y-6 max-w-6xl mx-auto min-w-0">

      {/* ════════════════════════════════════════════
          1 · SUMMARY CARD
          ════════════════════════════════════════════ */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="glass p-6 relative overflow-hidden"
      >
        {/* gradient accent stripe */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-violet-500 via-purple-500 to-cyan-400" />

        {/* shimmer sweep */}
        <div className="absolute inset-0 animate-shimmer pointer-events-none" />

        <div className="flex items-start gap-4 relative z-10">
          <div className="p-3 rounded-xl bg-violet-500/10 border border-violet-500/20 shrink-0">
            <Sparkles size={22} className="text-violet-400" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap mb-2">
              <h2 className="text-lg font-semibold text-white">Analysis Summary</h2>
              <LanguageBadge language={data.language} />
            </div>
            <p className="text-slate-300 leading-relaxed text-sm text-safe">
              {data.summary ?? 'Analysis complete. Explore the tabs for detailed results.'}
            </p>
          </div>
        </div>
      </motion.div>

      {/* ════════════════════════════════════════════
          2 · STATS GRID
          ════════════════════════════════════════════ */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <StatCard key={s.label} {...s} delay={i * 0.1} />
        ))}
      </div>

      {/* ════════════════════════════════════════════
          3 · CODE QUALITY SCORE (Hero Gauge)
          ════════════════════════════════════════════ */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="glass p-8 relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-violet-500/40 to-transparent" />

        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="text-center md:text-left flex-1">
            <div className="flex items-center gap-2 mb-3">
              <Activity size={18} className="text-violet-400" />
              <span className="text-xs uppercase tracking-wider text-slate-500 font-medium">
                Overall Code Quality
              </span>
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">
              {qualityScore >= 75 ? 'Great Code Quality' : qualityScore >= 50 ? 'Acceptable Quality' : 'Quality Needs Improvement'}
            </h3>
            <p className="text-slate-400 text-sm leading-relaxed max-w-md">
              Calculated from security score ({securityScore}/100), complexity ({complexityScore}), 
              and code structure metrics. A higher score indicates cleaner, more maintainable code.
            </p>

            {/* mini breakdown */}
            <div className="flex items-center gap-4 mt-4 flex-wrap">
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="text-xs text-slate-400">Security: <span className="text-white font-medium">{securityScore}</span></span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-amber-500" />
                <span className="text-xs text-slate-400">Complexity: <span className="text-white font-medium">{complexityScore}</span></span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-violet-500" />
                <span className="text-xs text-slate-400">Structure: <span className="text-white font-medium">{functionsFound > 0 ? 'Good' : 'N/A'}</span></span>
              </div>
            </div>
          </div>

          <QualityGauge score={qualityScore} />
        </div>
      </motion.div>

      {/* ════════════════════════════════════════════
          4 · QUICK INSIGHTS
          ════════════════════════════════════════════ */}
      <motion.div
        variants={stagger}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="glass p-6"
      >
        <div className="flex items-center gap-3 mb-5">
          <Zap size={18} className="text-amber-400" />
          <h3 className="text-base font-semibold text-white">Quick Insights</h3>
          {insights.length > 0 && (
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/[0.06] text-slate-400 font-medium">
              {insights.length}
            </span>
          )}
        </div>

        {insights.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <CheckCircle2 size={32} className="text-emerald-500 mb-3" />
            <p className="text-sm text-slate-400">Everything looks good — no special insights to report.</p>
          </div>
        ) : (
          <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
            {insights.map((insight, i) => {
              const isObject = typeof insight === 'object' && insight !== null;
              const type = isObject ? (insight.type ?? 'info') : 'info';
              const message = isObject ? (insight.message ?? insight.text ?? JSON.stringify(insight)) : insight;
              const config = INSIGHT_CONFIG[type] ?? INSIGHT_CONFIG.info;
              const InsightIcon = config.icon;

              return (
                <motion.div
                  key={i}
                  variants={fadeUp}
                  className={`p-3.5 rounded-xl text-sm leading-relaxed border ${config.bg} ${config.border} ${config.text} transition-colors hover:bg-white/[0.04]`}
                >
                  <div className="flex items-start gap-3">
                    <div className="shrink-0 mt-0.5">
                      <InsightIcon size={15} className={type === 'warning' ? 'text-amber-400' : type === 'error' ? 'text-red-400' : type === 'success' ? 'text-emerald-400' : 'text-blue-400'} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span>{message}</span>
                    </div>
                    <span className={`shrink-0 text-[10px] px-2 py-0.5 rounded-full font-medium border ${config.badge}`}>
                      {config.label}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.div>

      {/* ════════════════════════════════════════════
          5 · ARCHITECTURE OVERVIEW
          ════════════════════════════════════════════ */}
      {architecture && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="glass p-6 relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-500/30 to-transparent" />

          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/20">
              <Layers size={18} className="text-cyan-400" />
            </div>
            <h3 className="text-base font-semibold text-white">Architecture Overview</h3>
          </div>

          <div className="pl-1">
            {architecture.split('\n').map((line, i) => (
              <p key={i} className="text-slate-300 leading-relaxed text-sm mb-1.5 text-safe">
                {line || '\u00A0'}
              </p>
            ))}
          </div>
        </motion.div>
      )}

      {/* ════════════════════════════════════════════
          6 · FUNCTIONS TABLE
          ════════════════════════════════════════════ */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="glass p-6"
      >
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-violet-500/10 border border-violet-500/20">
              <FunctionSquare size={18} className="text-violet-400" />
            </div>
            <h3 className="text-base font-semibold text-white">Functions</h3>
            {functions.length > 0 && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/[0.06] text-slate-400 font-medium">
                {functions.length}
              </span>
            )}
          </div>
        </div>

        {functions.length === 0 ? (
          <p className="text-sm text-slate-500 italic text-center py-8">
            No functions detected in this code.
          </p>
        ) : (
          <div className="overflow-x-auto -mx-2 px-2">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/[0.06]">
                  <th className="text-left py-3 px-3 text-xs uppercase tracking-wider text-slate-500 font-medium">Name</th>
                  <th className="text-left py-3 px-3 text-xs uppercase tracking-wider text-slate-500 font-medium">Params</th>
                  <th className="text-center py-3 px-3 text-xs uppercase tracking-wider text-slate-500 font-medium">Lines</th>
                  <th className="text-center py-3 px-3 text-xs uppercase tracking-wider text-slate-500 font-medium">Async</th>
                  <th className="text-center py-3 px-3 text-xs uppercase tracking-wider text-slate-500 font-medium">Exported</th>
                </tr>
              </thead>
              <tbody>
                {functions.map((fn, i) => {
                  const params = Array.isArray(fn.params) ? fn.params.join(', ') : (fn.params ?? '—');
                  const lineRange = fn.startLine != null && fn.endLine != null
                    ? `${fn.startLine}–${fn.endLine}`
                    : fn.line != null
                      ? `${fn.line}`
                      : '—';
                  const lineCount = fn.startLine != null && fn.endLine != null
                    ? fn.endLine - fn.startLine + 1
                    : null;

                  return (
                    <motion.tr
                      key={`${fn.name}-${i}`}
                      initial={{ opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.04, duration: 0.3 }}
                      className={`border-b border-white/[0.03] transition-colors hover:bg-white/[0.04] ${
                        i % 2 === 0 ? 'bg-white/[0.01]' : 'bg-transparent'
                      }`}
                    >
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2">
                          <Code2 size={13} className="text-violet-400 shrink-0" />
                          <span className="font-mono text-white font-medium">{fn.name}</span>
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <span className="font-mono text-slate-400 text-xs">
                          {params ? `(${params})` : '()'}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span className="font-mono text-slate-400 text-xs">{lineRange}</span>
                        {lineCount != null && (
                          <span className="text-[10px] text-slate-600 ml-1">({lineCount})</span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-center">
                        {fn.isAsync ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-cyan-500/15 text-cyan-400 border border-cyan-500/25">
                            <Zap size={10} />
                            async
                          </span>
                        ) : (
                          <span className="text-slate-600 text-xs">—</span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-center">
                        {fn.isExported ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
                            <ArrowUpRight size={10} />
                            export
                          </span>
                        ) : (
                          <span className="text-slate-600 text-xs">—</span>
                        )}
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>
    </div>
  );
}
