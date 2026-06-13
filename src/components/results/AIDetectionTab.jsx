import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Bot, User, Cpu, ShieldCheck, BarChart3, Eye } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

/* ═══════════════════════════════════════════════════════
   CONSTANTS & HELPERS
   ═══════════════════════════════════════════════════════ */

const SIGNAL_CONFIG = {
  human: {
    label: 'Human',
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/20',
    icon: User,
  },
  ai: {
    label: 'AI',
    color: 'text-red-400',
    bg: 'bg-red-500/10',
    border: 'border-red-500/20',
    icon: Cpu,
  },
  mixed: {
    label: 'Mixed',
    color: 'text-amber-400',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/20',
    icon: BarChart3,
  },
};

function getScoreColor(score) {
  if (score >= 70) return '#10b981';
  if (score >= 40) return '#f59e0b';
  return '#ef4444';
}

function getScoreGradientId(index) {
  return `score-bar-grad-${index}`;
}

function getVerdictBadge(human, ai) {
  if (human >= 70) return { label: 'Mostly Human', color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' };
  if (ai >= 70) return { label: 'Mostly AI', color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20' };
  return { label: 'Mixed', color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20' };
}

function getLineBorderColor(probability) {
  if (probability < 0.3) return 'border-emerald-500';
  if (probability <= 0.6) return 'border-amber-400';
  return 'border-red-500';
}

function getLineBgColor(probability) {
  if (probability < 0.3) return 'bg-emerald-500/5';
  if (probability <= 0.6) return 'bg-amber-400/5';
  return 'bg-red-500/5';
}

/* ═══════════════════════════════════════════════════════
   HERO DONUT GAUGE
   ═══════════════════════════════════════════════════════ */

function HeroGauge({ human, ai, confidence }) {
  const size = 200;
  const strokeWidth = 18;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const humanArc = (human / 100) * circumference;
  const aiArc = (ai / 100) * circumference;
  const gap = circumference * 0.01; // small gap between arcs

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="transform -rotate-90">
          {/* background track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.04)"
            strokeWidth={strokeWidth}
          />

          {/* human arc (green) */}
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="url(#humanGrad)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={`${humanArc - gap} ${circumference - humanArc + gap}`}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: 0 }}
            transition={{ duration: 1.6, ease: 'easeOut' }}
          />

          {/* AI arc (red/orange) */}
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="url(#aiGrad)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={`${aiArc - gap} ${circumference - aiArc + gap}`}
            strokeDashoffset={-humanArc - gap}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 1.0 }}
          />

          {/* gradient definitions */}
          <defs>
            <linearGradient id="humanGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#34d399" />
            </linearGradient>
            <linearGradient id="aiGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#ef4444" />
            </linearGradient>
          </defs>
        </svg>

        {/* center label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.6, type: 'spring', stiffness: 200 }}
            className="flex flex-col items-center"
          >
            <span className="text-3xl font-bold text-white">{human}%</span>
            <span className="text-xs text-slate-500 font-medium mt-0.5">Human</span>
          </motion.div>
        </div>
      </div>

      {/* legend pills */}
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-emerald-500" />
          <span className="text-xs text-slate-400 font-medium">Human {human}%</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500" />
          <span className="text-xs text-slate-400 font-medium">AI {ai}%</span>
        </div>
      </div>

      {/* confidence bar */}
      <div className="w-full max-w-[200px]">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[10px] uppercase tracking-wider text-slate-500 font-medium">Confidence</span>
          <span className="text-xs text-white font-semibold">{confidence}%</span>
        </div>
        <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400"
            initial={{ width: 0 }}
            animate={{ width: `${confidence}%` }}
            transition={{ duration: 1.2, delay: 0.8, ease: 'easeOut' }}
          />
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   VERDICT CARD
   ═══════════════════════════════════════════════════════ */

function VerdictCard({ verdict, human, ai }) {
  const badge = getVerdictBadge(human, ai);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4, duration: 0.5 }}
      className="glass p-6 relative overflow-hidden"
    >
      {/* subtle glow effect */}
      <div className="absolute -top-20 -right-20 w-40 h-40 rounded-full bg-violet-500/5 blur-3xl pointer-events-none" />

      <div className="flex items-start gap-4">
        <div className="p-3 rounded-xl bg-violet-500/10 border border-violet-500/20 shrink-0">
          <ShieldCheck size={22} className="text-violet-400" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 flex-wrap mb-2">
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider">Verdict</h3>
            <span className={`text-[11px] px-3 py-0.5 rounded-full font-semibold ${badge.bg} ${badge.color} border ${badge.border}`}>
              {badge.label}
            </span>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">{verdict}</p>
        </div>
      </div>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════
   INDICATOR CARD
   ═══════════════════════════════════════════════════════ */

function IndicatorCard({ indicator, index }) {
  const config = SIGNAL_CONFIG[indicator.signal] ?? SIGNAL_CONFIG.mixed;
  const Icon = config.icon;
  const barColor = getScoreColor(indicator.score);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.07, duration: 0.4, ease: 'easeOut' }}
      whileHover={{ y: -2, transition: { duration: 0.2 } }}
      className="glass glass-hover p-5 group"
    >
      {/* header row */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <div className={`p-1.5 rounded-lg ${config.bg} border ${config.border}`}>
            <Icon size={14} className={config.color} />
          </div>
          <h4 className="text-sm font-semibold text-white">{indicator.name}</h4>
        </div>
        <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-semibold ${config.bg} ${config.color} border ${config.border}`}>
          {config.label}
        </span>
      </div>

      {/* score bar */}
      <div className="mb-3">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[10px] text-slate-500 uppercase tracking-wider font-medium">Score</span>
          <span className="text-xs font-bold text-white">{indicator.score}</span>
        </div>
        <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{
              background: `linear-gradient(90deg, ${barColor}88, ${barColor})`,
              boxShadow: `0 0 12px ${barColor}40`,
            }}
            initial={{ width: 0 }}
            whileInView={{ width: `${indicator.score}%` }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: index * 0.07 + 0.2, ease: 'easeOut' }}
          />
        </div>
      </div>

      {/* detail text */}
      <p className="text-xs text-slate-400 leading-relaxed">{indicator.detail}</p>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════
   CODE HEATMAP
   ═══════════════════════════════════════════════════════ */

function CodeHeatmap({ lineAnalysis, code }) {
  const lines = useMemo(() => {
    if (!code) return [];
    return code.split('\n');
  }, [code]);

  if (!lineAnalysis || lineAnalysis.length === 0 || lines.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="glass p-6"
    >
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/20">
            <Eye size={16} className="text-cyan-400" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">Line-by-Line Analysis</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Border color indicates AI probability per line</p>
          </div>
        </div>

        {/* legend */}
        <div className="hidden sm:flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-4 rounded-sm bg-emerald-500" />
            <span className="text-[10px] text-slate-500">Human</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-4 rounded-sm bg-amber-400" />
            <span className="text-[10px] text-slate-500">Uncertain</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-4 rounded-sm bg-red-500" />
            <span className="text-[10px] text-slate-500">AI</span>
          </div>
        </div>
      </div>

      {/* mobile legend */}
      <div className="flex sm:hidden items-center gap-4 mb-4">
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-4 rounded-sm bg-emerald-500" />
          <span className="text-[10px] text-slate-500">Human</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-4 rounded-sm bg-amber-400" />
          <span className="text-[10px] text-slate-500">Uncertain</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-4 rounded-sm bg-red-500" />
          <span className="text-[10px] text-slate-500">AI</span>
        </div>
      </div>

      <div className="rounded-lg border border-white/[0.06] overflow-hidden max-h-[420px] overflow-y-auto custom-scrollbar">
        <div className="font-mono text-xs">
          {lines.map((lineText, i) => {
            const lineNum = i + 1;
            const analysis = lineAnalysis.find((l) => l.line === lineNum);
            const probability = analysis ? analysis.probability : 0;
            const borderColor = getLineBorderColor(probability);
            const bgColor = getLineBgColor(probability);

            return (
              <motion.div
                key={lineNum}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true, margin: '-20px' }}
                transition={{ duration: 0.15, delay: Math.min(i * 0.01, 0.5) }}
                className={`flex border-l-[3px] ${borderColor} ${bgColor} hover:bg-white/[0.04] transition-colors group/line`}
              >
                {/* line number */}
                <div className="w-12 shrink-0 text-right pr-3 py-0.5 text-slate-600 select-none border-r border-white/[0.04] bg-white/[0.01]">
                  {lineNum}
                </div>
                {/* code content */}
                <pre className="flex-1 py-0.5 pl-3 pr-4 text-slate-300 overflow-x-auto whitespace-pre">
                  {lineText || ' '}
                </pre>
                {/* probability badge on hover */}
                <div className="hidden group-hover/line:flex items-center pr-3 shrink-0">
                  <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono ${
                    probability >= 0.6 ? 'bg-red-500/15 text-red-400' :
                    probability >= 0.3 ? 'bg-amber-500/15 text-amber-400' :
                    'bg-emerald-500/15 text-emerald-400'
                  }`}>
                    {(probability * 100).toFixed(0)}%
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════
   STATS ROW
   ═══════════════════════════════════════════════════════ */

function StatsRow({ indicators }) {
  const humanCount = indicators.filter((i) => i.signal === 'human').length;
  const aiCount = indicators.filter((i) => i.signal === 'ai').length;
  const mixedCount = indicators.filter((i) => i.signal === 'mixed').length;
  const avgScore = Math.round(indicators.reduce((s, i) => s + i.score, 0) / indicators.length);

  const stats = [
    { label: 'Human Signals', value: humanCount, color: 'text-emerald-400', icon: User },
    { label: 'AI Signals', value: aiCount, color: 'text-red-400', icon: Cpu },
    { label: 'Mixed Signals', value: mixedCount, color: 'text-amber-400', icon: BarChart3 },
    { label: 'Avg Score', value: avgScore, color: 'text-violet-400', icon: ShieldCheck },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {stats.map((stat, i) => {
        const Icon = stat.icon;
        return (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + i * 0.08, duration: 0.4 }}
            className="glass p-4 text-center"
          >
            <Icon size={16} className={`${stat.color} mx-auto mb-2 opacity-70`} />
            <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
            <span className="text-[10px] text-slate-500 uppercase tracking-wider font-medium">{stat.label}</span>
          </motion.div>
        );
      })}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   MAIN COMPONENT
   ═══════════════════════════════════════════════════════ */

export default function AIDetectionTab({ data, code }) {
  /* ── empty state ── */
  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, type: 'spring' }}
        >
          <Bot size={48} className="text-violet-500 mb-4 animate-pulse-glow mx-auto" />
        </motion.div>
        <h3 className="text-xl font-semibold text-white mb-2">No AI Detection Data</h3>
        <p className="text-slate-400 max-w-sm">Run an analysis to detect AI-generated code patterns and get a detailed breakdown.</p>
      </div>
    );
  }

  const { overallScore, confidence, verdict, indicators = [], lineAnalysis = [] } = data;
  const human = overallScore?.human ?? 50;
  const ai = overallScore?.ai ?? 50;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* ── 1. Hero Section ── */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="glass p-8 flex flex-col md:flex-row items-center justify-between gap-8"
      >
        <div className="text-center md:text-left flex-1">
          <div className="flex items-center gap-2 mb-3 justify-center md:justify-start">
            <Cpu size={18} className="text-violet-400" />
            <span className="text-xs uppercase tracking-wider text-slate-500 font-medium">AI Detection Analysis</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold gradient-text-static mb-2">
            {human}% Human
          </h2>
          <p className="text-slate-400 text-sm leading-relaxed max-w-md">
            Our analysis examines code patterns, naming conventions, error handling, and structural indicators to determine authorship probability.
          </p>

          {/* quick stats */}
          <div className="flex items-center gap-4 mt-4 justify-center md:justify-start">
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-xs text-emerald-400 font-medium">{indicators.filter((i) => i.signal === 'human').length} Human signals</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-red-500" />
              <span className="text-xs text-red-400 font-medium">{indicators.filter((i) => i.signal === 'ai').length} AI signals</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-amber-400" />
              <span className="text-xs text-amber-400 font-medium">{indicators.filter((i) => i.signal === 'mixed').length} Mixed</span>
            </div>
          </div>
        </div>

        <HeroGauge human={human} ai={ai} confidence={confidence ?? 0} />
      </motion.div>

      {/* ── 2. Verdict Card ── */}
      <VerdictCard verdict={verdict} human={human} ai={ai} />

      {/* ── 3. Stats Row ── */}
      {indicators.length > 0 && <StatsRow indicators={indicators} />}

      {/* ── 4. Indicators Grid ── */}
      {indicators.length > 0 && (
        <div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="flex items-center gap-3 mb-4"
          >
            <BarChart3 size={16} className="text-violet-400" />
            <h3 className="text-sm font-semibold text-white">Detection Indicators</h3>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {indicators.map((indicator, i) => (
              <IndicatorCard key={indicator.name} indicator={indicator} index={i} />
            ))}
          </div>
        </div>
      )}

      {/* ── 5. Code Heatmap ── */}
      <CodeHeatmap lineAnalysis={lineAnalysis} code={code} />
    </div>
  );
}
