import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ResponsiveContainer, BarChart, Bar, Cell
} from 'recharts';
import { BarChart3, Clock, HardDrive, Target, TrendingUp, Info, ChevronDown, ChevronUp, Zap, Calculator, SlidersHorizontal, FunctionSquare } from 'lucide-react';

/* ── generate comparison data ── */
function generateComparisonData(detected) {
  const points = [];
  for (let n = 1; n <= 50; n++) {
    points.push({
      n,
      'O(1)': 1,
      'O(log n)': Math.log2(n),
      'O(n)': n,
      'O(n log n)': n * Math.log2(n),
      'O(n²)': n * n,
      'O(2ⁿ)': Math.min(Math.pow(2, n), 5000),
    });
  }
  return points;
}

/* ── operations estimator ── */
function estimateOperations(notation, n) {
  switch (notation) {
    case 'O(1)': return 1;
    case 'O(log n)': return Math.ceil(Math.log2(n));
    case 'O(n)': return n;
    case 'O(n log n)': return Math.ceil(n * Math.log2(n));
    case 'O(n²)': return n * n;
    case 'O(n³)': return n * n * n;
    case 'O(2ⁿ)': return Math.pow(2, n);
    default: return n;
  }
}

function formatOps(num) {
  if (num >= 1e12) return (num / 1e12).toFixed(1) + 'T';
  if (num >= 1e9) return (num / 1e9).toFixed(1) + 'B';
  if (num >= 1e6) return (num / 1e6).toFixed(1) + 'M';
  if (num >= 1e3) return (num / 1e3).toFixed(1) + 'K';
  return num.toLocaleString();
}

/* ── confidence gauge ── */
function ConfidenceGauge({ value }) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;
  const color = value >= 80 ? '#10b981' : value >= 50 ? '#f59e0b' : '#ef4444';

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative w-32 h-32">
        <svg width={128} height={128} className="transform -rotate-90">
          <circle cx={64} cy={64} r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={8} />
          <motion.circle
            cx={64} cy={64} r={radius}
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
          <span className="text-2xl font-bold text-white">{value}%</span>
        </div>
      </div>
      <span className="text-xs text-slate-500 font-medium uppercase tracking-wider">Confidence</span>
    </div>
  );
}

/* ── case card ── */
function CaseCard({ label, notation, color, delay, icon: Icon }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.4 }}
      className="glass p-5 text-center"
    >
      {Icon && <Icon size={16} className={`mx-auto mb-2 ${color}`} />}
      <span className="text-xs text-slate-500 uppercase tracking-wider font-medium">{label}</span>
      <p className={`text-2xl font-bold font-mono mt-2 ${color}`}>{notation ?? '—'}</p>
    </motion.div>
  );
}

/* ── custom tooltip ── */
function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-strong p-3 text-xs space-y-1 shadow-xl">
      <p className="text-slate-300 font-medium">n = {label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color }}>
          {p.name}: <span className="font-mono">{Math.round(p.value)}</span>
        </p>
      ))}
    </div>
  );
}

/* ── map notation to data key ── */
const NOTATION_KEY_MAP = {
  'O(1)': 'O(1)', 'O(log n)': 'O(log n)', 'O(n)': 'O(n)',
  'O(n log n)': 'O(n log n)', 'O(n²)': 'O(n²)', 'O(n^2)': 'O(n²)',
  'O(2^n)': 'O(2ⁿ)', 'O(2ⁿ)': 'O(2ⁿ)',
};

const CURVE_COLORS = {
  'O(1)': '#10b981',
  'O(log n)': '#06b6d4',
  'O(n)': '#3b82f6',
  'O(n log n)': '#8b5cf6',
  'O(n²)': '#f59e0b',
  'O(2ⁿ)': '#ef4444',
};

const COMPLEXITY_RANK = { 'O(1)': 1, 'O(log n)': 2, 'O(n)': 3, 'O(n log n)': 4, 'O(n²)': 5, 'O(n³)': 6, 'O(2ⁿ)': 7 };

function getComplexityColor(notation) {
  const rank = COMPLEXITY_RANK[notation] ?? 3;
  if (rank <= 2) return 'text-emerald-400';
  if (rank <= 4) return 'text-blue-400';
  if (rank <= 5) return 'text-amber-400';
  return 'text-red-400';
}

function getComplexityBg(notation) {
  const rank = COMPLEXITY_RANK[notation] ?? 3;
  if (rank <= 2) return 'bg-emerald-500/10 border-emerald-500/20';
  if (rank <= 4) return 'bg-blue-500/10 border-blue-500/20';
  if (rank <= 5) return 'bg-amber-500/10 border-amber-500/20';
  return 'bg-red-500/10 border-red-500/20';
}

/* ── Custom SVG Complexity Growth Chart ── */
const CHART_CURVES = [
  { key: 'O(1)', color: '#10b981', fn: () => 1 },
  { key: 'O(log n)', color: '#06b6d4', fn: (n) => Math.log2(Math.max(n, 1)) },
  { key: 'O(n)', color: '#3b82f6', fn: (n) => n },
  { key: 'O(n log n)', color: '#8b5cf6', fn: (n) => n * Math.log2(Math.max(n, 1)) },
  { key: 'O(n²)', color: '#f59e0b', fn: (n) => n * n },
  { key: 'O(2ⁿ)', color: '#ef4444', fn: (n) => Math.pow(2, n) },
];

function ComplexityGrowthChart({ detected }) {
  const [showAll, setShowAll] = useState(false);
  const W = 800, H = 420;
  const PAD = { top: 30, right: 130, bottom: 50, left: 60 };
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;

  const detectedKey = NOTATION_KEY_MAP[detected] ?? null;
  const detectedCurve = CHART_CURVES.find(c => c.key === detectedKey);

  // Dynamically set N_MAX and maxY based on detected complexity for better visualization
  let N_MAX = 20;
  let maxY = 400;
  if (detectedCurve && !showAll) {
    const testVal = detectedCurve.fn(20);
    if (testVal <= 5) { N_MAX = 30; maxY = 8; } // O(1), O(log n)
    else if (testVal <= 25) { N_MAX = 25; maxY = 30; } // O(n)
    else if (testVal <= 120) { N_MAX = 20; maxY = 150; } // O(n log n)
    else { N_MAX = 20; maxY = 500; } // O(n²)+
  }

  function xScale(n) { return PAD.left + (n / N_MAX) * plotW; }
  function yScale(val) { return PAD.top + plotH - (Math.min(val, maxY) / maxY) * plotH; }

  function buildCurve(curve) {
    const points = [];
    for (let n = 0; n <= N_MAX; n += 0.3) {
      const y = curve.fn(n);
      if (y > maxY * 1.5) break;
      points.push({ x: xScale(n), y: yScale(y), rawN: n, rawY: y });
    }
    const path = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    // Area fill path (closes back to bottom)
    const areaPath = path + ` L${points[points.length - 1].x.toFixed(1)},${(PAD.top + plotH).toFixed(1)} L${points[0].x.toFixed(1)},${(PAD.top + plotH).toFixed(1)} Z`;
    const lastPoint = points[points.length - 1];
    const prevPoint = points.length > 1 ? points[points.length - 2] : lastPoint;
    const angle = Math.atan2(lastPoint.y - prevPoint.y, lastPoint.x - prevPoint.x);
    return { ...curve, path, areaPath, lastPoint, angle, points };
  }

  const curvesToShow = showAll ? CHART_CURVES : (detectedCurve ? [detectedCurve] : CHART_CURVES);
  const curves = curvesToShow.map(buildCurve);

  // Generate nice grid values
  const xGridLines = Array.from({ length: 5 }, (_, i) => Math.round((N_MAX / 4) * i));
  const yGridCount = 5;
  const yGridVals = Array.from({ length: yGridCount }, (_, i) => Math.round((maxY / (yGridCount - 1)) * i));

  return (
    <div className="w-full">
      {/* Toggle button */}
      <div className="flex justify-end mb-3">
        <button
          onClick={() => setShowAll(!showAll)}
          className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-all ${
            showAll
              ? 'bg-violet-600 text-white'
              : 'bg-white/[0.04] text-slate-400 hover:text-white hover:bg-white/[0.08] border border-white/[0.06]'
          }`}
        >
          {showAll ? '✕ Show Only My Code' : '⬡ Compare All Complexities'}
        </button>
      </div>

      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[500px]" style={{ maxHeight: 420 }}>
          <defs>
            {/* Gradient fill for the detected curve */}
            {curves.map(c => (
              <linearGradient key={`fill-${c.key}`} id={`area-fill-${c.key.replace(/[^a-zA-Z0-9]/g, '')}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={c.color} stopOpacity={c.key === detectedKey ? 0.25 : 0.08} />
                <stop offset="100%" stopColor={c.color} stopOpacity={0} />
              </linearGradient>
            ))}
            {/* Glow filter */}
            <filter id="detected-glow">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <marker id="axis-arrow" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto-start-reverse">
              <path d="M0,0 L8,4 L0,8 Z" fill="#475569" />
            </marker>
          </defs>

          {/* Background */}
          <rect x={PAD.left} y={PAD.top} width={plotW} height={plotH} fill="rgba(255,255,255,0.015)" rx={8} />

          {/* Grid lines */}
          {xGridLines.map(n => (
            <g key={`x-${n}`}>
              <line x1={xScale(n)} y1={PAD.top} x2={xScale(n)} y2={PAD.top + plotH} stroke="rgba(255,255,255,0.04)" strokeDasharray="4 4" />
              <text x={xScale(n)} y={PAD.top + plotH + 20} textAnchor="middle" fill="#64748b" fontSize="11" fontFamily="JetBrains Mono, monospace">{n}</text>
            </g>
          ))}
          {yGridVals.map(v => (
            <g key={`y-${v}`}>
              <line x1={PAD.left} y1={yScale(v)} x2={PAD.left + plotW} y2={yScale(v)} stroke="rgba(255,255,255,0.04)" strokeDasharray="4 4" />
              <text x={PAD.left - 10} y={yScale(v) + 4} textAnchor="end" fill="#64748b" fontSize="10" fontFamily="JetBrains Mono, monospace">{v}</text>
            </g>
          ))}

          {/* Axes */}
          <line x1={PAD.left} y1={PAD.top + plotH} x2={PAD.left + plotW + 15} y2={PAD.top + plotH} stroke="#475569" strokeWidth={1.5} markerEnd="url(#axis-arrow)" />
          <line x1={PAD.left} y1={PAD.top + plotH} x2={PAD.left} y2={PAD.top - 15} stroke="#475569" strokeWidth={1.5} markerEnd="url(#axis-arrow)" />

          {/* Axis labels */}
          <text x={PAD.left + plotW / 2} y={H - 5} textAnchor="middle" fill="#94a3b8" fontSize="13" fontWeight="600" fontFamily="Inter, sans-serif">
            Input Size (n) →
          </text>
          <text x={15} y={PAD.top + plotH / 2} textAnchor="middle" fill="#94a3b8" fontSize="13" fontWeight="600" fontFamily="Inter, sans-serif" transform={`rotate(-90, 15, ${PAD.top + plotH / 2})`}>
            CPU Operations →
          </text>

          {/* Curves */}
          {curves.map(c => {
            const isDetected = c.key === detectedKey;
            const isSolo = !showAll;

            return (
              <g key={c.key}>
                {/* Area fill under curve (only for detected or when solo) */}
                {(isDetected || isSolo) && (
                  <path
                    d={c.areaPath}
                    fill={`url(#area-fill-${c.key.replace(/[^a-zA-Z0-9]/g, '')})`}
                  />
                )}

                {/* Glow for detected */}
                {isDetected && (
                  <path d={c.path} fill="none" stroke={c.color} strokeWidth={8} opacity={0.15} filter="url(#detected-glow)" />
                )}

                {/* Main curve */}
                <motion.path
                  d={c.path}
                  fill="none"
                  stroke={c.color}
                  strokeWidth={isDetected ? 4 : (showAll ? 2 : 3.5)}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={isDetected ? 1 : (showAll ? 0.35 : 1)}
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.5, ease: 'easeOut', delay: 0.2 }}
                />

                {/* Arrow at end */}
                {c.lastPoint && (
                  <polygon
                    points="0,-6 14,0 0,6"
                    fill={c.color}
                    opacity={isDetected ? 1 : (showAll ? 0.5 : 1)}
                    transform={`translate(${c.lastPoint.x}, ${c.lastPoint.y}) rotate(${(c.angle * 180 / Math.PI)})`}
                  />
                )}

                {/* Label at end of curve */}
                {c.lastPoint && (
                  <g>
                    {isDetected && (
                      <rect
                        x={c.lastPoint.x + 16}
                        y={c.lastPoint.y - 14}
                        width={c.key.length * 12 + 16}
                        height={28}
                        rx={8}
                        fill="rgba(124,58,237,0.2)"
                        stroke="rgba(124,58,237,0.5)"
                        strokeWidth={1.5}
                      />
                    )}
                    <text
                      x={c.lastPoint.x + 24}
                      y={c.lastPoint.y + 5}
                      fill={c.color}
                      fontSize={isDetected ? 17 : 13}
                      fontWeight={isDetected ? 800 : 600}
                      fontFamily="JetBrains Mono, monospace"
                      opacity={isDetected ? 1 : (showAll ? 0.5 : 1)}
                      style={isDetected ? { filter: `drop-shadow(0 0 8px ${c.color})` } : {}}
                    >
                      {c.key}
                    </text>
                    {isDetected && (
                      <text
                        x={c.lastPoint.x + 24}
                        y={c.lastPoint.y + 22}
                        fill="#a78bfa"
                        fontSize="10"
                        fontWeight="600"
                        fontFamily="Inter, sans-serif"
                      >
                        ← Your Code
                      </text>
                    )}
                  </g>
                )}

                {/* Data points on detected curve */}
                {isDetected && c.points.filter((_, i) => i % 7 === 0 && i > 0).map((p, i) => (
                  <g key={i}>
                    <circle cx={p.x} cy={p.y} r={4} fill={c.color} opacity={0.8} />
                    <circle cx={p.x} cy={p.y} r={7} fill={c.color} opacity={0.15} />
                  </g>
                ))}
              </g>
            );
          })}

          {/* Title */}
          <text x={PAD.left + plotW - 5} y={PAD.top + 20} textAnchor="end" fill="rgba(255,255,255,0.06)" fontSize="18" fontWeight="800" fontFamily="Inter, sans-serif">
            Time Complexity
          </text>
        </svg>
      </div>
    </div>
  );
}

export default function ComplexityTab({ data }) {
  const [showCalculation, setShowCalculation] = useState(false);
  const [expandedFn, setExpandedFn] = useState(null);
  const [inputSize, setInputSize] = useState(100);

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center">
        <BarChart3 size={48} className="text-violet-500 mb-4 animate-pulse" />
        <h3 className="text-xl font-semibold text-white mb-2">No Complexity Data</h3>
        <p className="text-slate-400 max-w-sm">Run an analysis to see time and space complexity breakdowns.</p>
      </div>
    );
  }

  const detectedKey = NOTATION_KEY_MAP[data.time?.notation] ?? null;
  const confidence = data.confidence ?? data.time?.confidence ?? 75;
  const perFunction = data.perFunction ?? [];
  const calculationSteps = data.calculationSteps ?? [];
  const estimatedOps = estimateOperations(data.time?.notation, inputSize);

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* ── hero card ── */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-8"
      >
        <div className="text-center md:text-left">
          <span className="text-xs uppercase tracking-wider text-slate-500 font-medium">Detected Time Complexity</span>
          <h2 className="text-5xl md:text-6xl font-bold font-mono mt-2 gradient-text-static">
            {data.time?.notation ?? 'N/A'}
          </h2>
          {data.time?.description && (
            <p className="text-slate-400 mt-3 max-w-md text-sm leading-relaxed">{data.time.description}</p>
          )}
          {data.cyclomaticComplexity && (
            <div className="mt-3 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/20">
              <Zap size={12} className="text-violet-400" />
              <span className="text-xs text-violet-300 font-medium">Cyclomatic Complexity: {data.cyclomaticComplexity}</span>
            </div>
          )}
        </div>
        <ConfidenceGauge value={confidence} />
      </motion.div>

      {/* ── best / avg / worst ── */}
      <div className="grid grid-cols-3 gap-4">
        <CaseCard label="Best Case" notation={data.time?.best ?? data.time?.notation} color="text-emerald-400" delay={0} icon={TrendingUp} />
        <CaseCard label="Average Case" notation={data.time?.average ?? data.time?.notation} color="text-blue-400" delay={0.1} icon={Target} />
        <CaseCard label="Worst Case" notation={data.time?.worst ?? data.time?.notation} color="text-red-400" delay={0.2} icon={Clock} />
      </div>

      {/* ── space complexity ── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="glass p-6 flex items-center gap-6"
      >
        <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20">
          <HardDrive size={22} className="text-cyan-400" />
        </div>
        <div>
          <span className="text-xs uppercase tracking-wider text-slate-500 font-medium">Space Complexity</span>
          <p className="text-2xl font-bold font-mono text-white mt-1">{data.space?.notation ?? data.space ?? 'N/A'}</p>
          {data.space?.description && (
            <p className="text-slate-400 text-sm mt-1">{data.space.description}</p>
          )}
        </div>
      </motion.div>

      {/* ── Input Size Estimator ── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="glass p-6"
      >
        <div className="flex items-center gap-3 mb-4">
          <SlidersHorizontal size={18} className="text-violet-400" />
          <h3 className="text-base font-semibold text-white">Operations Estimator</h3>
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <div className="flex-1 w-full">
            <div className="flex justify-between text-xs text-slate-500 mb-2">
              <span>Input Size (n)</span>
              <span className="font-mono text-violet-300">{inputSize.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min={1}
              max={10000}
              value={inputSize}
              onChange={(e) => setInputSize(Number(e.target.value))}
              className="w-full h-2 rounded-full appearance-none bg-white/[0.06] cursor-pointer"
              style={{ accentColor: '#7c3aed' }}
            />
            <div className="flex justify-between text-[10px] text-slate-600 mt-1">
              <span>1</span>
              <span>10,000</span>
            </div>
          </div>
          <div className="text-center sm:text-right">
            <span className="text-xs text-slate-500 uppercase tracking-wider">Estimated Operations</span>
            <p className="text-3xl font-bold font-mono text-white mt-1">
              ~{formatOps(estimatedOps)}
            </p>
            <span className="text-xs text-slate-500">at {data.time?.notation}</span>
          </div>
        </div>
      </motion.div>

      {/* ── Per-Function Breakdown ── */}
      {perFunction.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass p-6"
        >
          <div className="flex items-center gap-3 mb-4">
            <FunctionSquare size={18} className="text-cyan-400" />
            <h3 className="text-base font-semibold text-white">Per-Function Complexity</h3>
          </div>
          <div className="space-y-3">
            {perFunction.map((fn, idx) => (
              <motion.div
                key={fn.name}
                initial={{ opacity: 0, x: -12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.05 }}
              >
                <div
                  className={`rounded-xl border p-4 transition-all cursor-pointer hover:bg-white/[0.02] ${getComplexityBg(fn.time)}`}
                  onClick={() => setExpandedFn(expandedFn === fn.name ? null : fn.name)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-semibold text-white font-mono">{fn.name}()</span>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-bold font-mono ${getComplexityColor(fn.time)} bg-white/[0.04]`}>
                        {fn.time}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-mono text-slate-400 bg-white/[0.02]`}>
                        Space: {fn.space}
                      </span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-xs text-slate-500 hidden sm:inline">L{fn.line}–{fn.endLine ?? '?'} • {fn.lines} lines</span>
                      {fn.isRecursive && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20">Recursive</span>
                      )}
                      {expandedFn === fn.name ? <ChevronUp size={14} className="text-slate-500" /> : <ChevronDown size={14} className="text-slate-500" />}
                    </div>
                  </div>

                  {/* Expanded calculation steps */}
                  <AnimatePresence>
                    {expandedFn === fn.name && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-4 pt-4 border-t border-white/[0.06]"
                      >
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                          <div className="bg-white/[0.02] rounded-lg p-3 text-center">
                            <span className="text-lg font-bold text-white font-mono">{fn.loops}</span>
                            <p className="text-[10px] text-slate-500 mt-1">Loops</p>
                          </div>
                          <div className="bg-white/[0.02] rounded-lg p-3 text-center">
                            <span className="text-lg font-bold text-white font-mono">{fn.conditionals}</span>
                            <p className="text-[10px] text-slate-500 mt-1">Conditionals</p>
                          </div>
                          <div className="bg-white/[0.02] rounded-lg p-3 text-center">
                            <span className="text-lg font-bold text-white font-mono">{fn.cyclomatic}</span>
                            <p className="text-[10px] text-slate-500 mt-1">Cyclomatic</p>
                          </div>
                          <div className="bg-white/[0.02] rounded-lg p-3 text-center">
                            <span className="text-lg font-bold text-white font-mono">{fn.lines}</span>
                            <p className="text-[10px] text-slate-500 mt-1">Lines</p>
                          </div>
                        </div>
                        <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                          <Calculator size={12} className="inline mr-1" />
                          Calculation Steps
                        </h4>
                        <div className="space-y-1.5">
                          {fn.calculationSteps.map((step, i) => (
                            <div key={i} className="flex items-start gap-2 text-sm text-slate-400">
                              <span className="w-5 h-5 rounded-full bg-violet-500/10 text-violet-300 text-[10px] flex items-center justify-center flex-shrink-0 mt-0.5 font-bold">{i + 1}</span>
                              <span>{step}</span>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* ── Complexity Growth Chart (Reference-Image Style) ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="glass p-6"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <TrendingUp size={18} className="text-violet-400" />
            <h3 className="text-base font-semibold text-white">Time Complexity Growth Chart</h3>
          </div>
          <div className="hidden sm:flex items-center gap-2">
            <span className="text-xs text-slate-500">Your Code:</span>
            <span className="text-sm font-mono font-bold text-violet-300 px-2.5 py-1 rounded-lg bg-violet-500/10 border border-violet-500/20">
              {data.time?.notation ?? 'N/A'}
            </span>
          </div>
        </div>

        <ComplexityGrowthChart detected={data.time?.notation} />
      </motion.div>

      {/* ── Expandable Global Calculation ── */}
      {calculationSteps.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass overflow-hidden"
        >
          <button
            onClick={() => setShowCalculation(!showCalculation)}
            className="w-full flex items-center justify-between p-6 text-left hover:bg-white/[0.02] transition-colors"
          >
            <div className="flex items-center gap-3">
              <Calculator size={18} className="text-amber-400" />
              <h3 className="text-base font-semibold text-white">How We Calculated This</h3>
            </div>
            {showCalculation ? <ChevronUp size={16} className="text-slate-500" /> : <ChevronDown size={16} className="text-slate-500" />}
          </button>
          <AnimatePresence>
            {showCalculation && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="border-t border-white/[0.06]"
              >
                <div className="p-6 space-y-3">
                  {calculationSteps.map((step, i) => (
                    <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-white/[0.02]">
                      <span className="w-6 h-6 rounded-full bg-amber-500/15 text-amber-300 flex items-center justify-center text-xs font-bold flex-shrink-0">{i + 1}</span>
                      <p className="text-sm text-slate-300 font-mono leading-relaxed">{step}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}

      {/* ── contributing factors ── */}
      {data.factors && data.factors.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass p-6"
        >
          <div className="flex items-center gap-3 mb-4">
            <Info size={18} className="text-amber-400" />
            <h3 className="text-base font-semibold text-white">Contributing Factors</h3>
          </div>
          <div className="space-y-3">
            {data.factors.map((f, i) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-white/[0.02]">
                <span className="w-6 h-6 rounded-md bg-violet-500/15 text-violet-300 flex items-center justify-center text-xs font-bold shrink-0">{i + 1}</span>
                <p className="text-sm text-slate-300 leading-relaxed">{typeof f === 'string' ? f : f.description ?? f.text ?? JSON.stringify(f)}</p>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
