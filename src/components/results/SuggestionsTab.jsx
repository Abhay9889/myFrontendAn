import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Lightbulb, TrendingUp, BookOpen, Settings, Zap,
  ArrowUpRight, ChevronDown, Filter, CheckCircle, AlertTriangle,
  Info, Gauge, Sparkles, Code2, Copy, Check
} from 'lucide-react';
import useAppStore from '../../store/appStore.js';

const IMPACT_CONFIG = {
  high: { color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20', label: 'Critical', icon: AlertTriangle, barColor: '#ef4444' },
  medium: { color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20', label: 'Warning', icon: AlertTriangle, barColor: '#f59e0b' },
  low: { color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', label: 'Info', icon: Info, barColor: '#10b981' },
};

const CATEGORY_ICONS = {
  Performance: TrendingUp,
  Maintainability: Settings,
  Readability: BookOpen,
  Architecture: Zap,
  General: Lightbulb,
};

const CATEGORY_COLORS = {
  Performance: 'text-cyan-400',
  Maintainability: 'text-violet-400',
  Readability: 'text-emerald-400',
  Architecture: 'text-amber-400',
  General: 'text-slate-400',
};

/* ── Impact estimation based on category/impact level ── */
function getImpactEstimate(suggestion) {
  if (suggestion.impact === 'high' && suggestion.category === 'Performance') return { label: '~40-60% faster', color: 'text-emerald-400' };
  if (suggestion.impact === 'high' && suggestion.category === 'Architecture') return { label: 'Major restructure', color: 'text-amber-400' };
  if (suggestion.impact === 'high') return { label: 'Significant improvement', color: 'text-emerald-400' };
  if (suggestion.impact === 'medium' && suggestion.category === 'Performance') return { label: '~15-30% faster', color: 'text-cyan-400' };
  if (suggestion.impact === 'medium') return { label: 'Moderate improvement', color: 'text-cyan-400' };
  return { label: 'Minor improvement', color: 'text-slate-400' };
}

/* ── Before/After code examples based on suggestion type ── */
function getCodeExample(suggestion) {
  if (suggestion.title.includes('Nested Loop')) {
    return {
      before: `// Current: O(n²) nested loop\nfor (let i = 0; i < arr.length; i++) {\n  for (let j = 0; j < arr.length; j++) {\n    if (arr[i] + arr[j] === target) return [i, j];\n  }\n}`,
      after: `// Optimized: O(n) with hash map\nconst map = new Map();\nfor (let i = 0; i < arr.length; i++) {\n  const complement = target - arr[i];\n  if (map.has(complement)) return [map.get(complement), i];\n  map.set(arr[i], i);\n}`,
    };
  }
  if (suggestion.title.includes('Too Large') || suggestion.title.includes('Refactor')) {
    return {
      before: `// Current: One large function\nfunction processData(data) {\n  // ...50+ lines of validation\n  // ...parsing logic\n  // ...transformation\n  // ...output formatting\n}`,
      after: `// Refactored: Focused functions\nfunction validateInput(data) { /* ... */ }\nfunction parseData(data) { /* ... */ }\nfunction transformData(parsed) { /* ... */ }\nfunction formatOutput(result) { /* ... */ }\n\nfunction processData(data) {\n  const valid = validateInput(data);\n  const parsed = parseData(valid);\n  const result = transformData(parsed);\n  return formatOutput(result);\n}`,
    };
  }
  if (suggestion.title.includes('Parameter')) {
    return {
      before: `// Current: Many parameters\nfunction create(name, age, email, role, dept, active) {\n  // ...\n}`,
      after: `// Improved: Options object\nfunction create({ name, age, email, role, dept, active }) {\n  // ...\n}\n\ncreate({ name: 'John', age: 30, role: 'admin' });`,
    };
  }
  if (suggestion.title.includes('forEach')) {
    return {
      before: `// forEach — no break/continue\narr.forEach((item) => {\n  if (item.done) return; // only skips one\n  process(item);\n});`,
      after: `// for...of — full control flow\nfor (const item of arr) {\n  if (item.done) continue;\n  process(item);\n}`,
    };
  }
  if (suggestion.title.includes('Switch') || suggestion.title.includes('Object Lookup')) {
    return {
      before: `// Switch statement\nswitch (type) {\n  case 'add': return a + b;\n  case 'sub': return a - b;\n  case 'mul': return a * b;\n  default: return 0;\n}`,
      after: `// Object lookup\nconst ops = {\n  add: (a, b) => a + b,\n  sub: (a, b) => a - b,\n  mul: (a, b) => a * b,\n};\nreturn (ops[type] ?? (() => 0))(a, b);`,
    };
  }
  return null;
}

/* ─── suggestion card ─── */
function SuggestionCard({ suggestion, index }) {
  const [expanded, setExpanded] = useState(false);
  const impact = IMPACT_CONFIG[suggestion.impact] ?? IMPACT_CONFIG.low;
  const CatIcon = CATEGORY_ICONS[suggestion.category] ?? Lightbulb;
  const catColor = CATEGORY_COLORS[suggestion.category] ?? 'text-slate-400';
  const ImpactIcon = impact.icon;
  const impactEstimate = getImpactEstimate(suggestion);
  const codeExample = getCodeExample(suggestion);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.06, duration: 0.35 }}
      className="glass overflow-hidden cursor-pointer transition-all hover:border-white/[0.1]"
      onClick={() => setExpanded(!expanded)}
    >
      {/* Priority bar */}
      <div className="h-0.5" style={{ background: impact.barColor }} />

      <div className="p-5">
        <div className="flex items-start gap-3">
          <div className={`p-2.5 rounded-xl ${impact.bg} border ${impact.border} shrink-0 mt-0.5`}>
            <CatIcon size={18} className={catColor} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1.5">
              <h4 className="text-sm font-semibold text-white">{suggestion.title}</h4>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${impact.bg} ${impact.color} border ${impact.border} flex items-center gap-1`}>
                <ImpactIcon size={9} />
                {impact.label}
              </span>
              <span className={`text-[10px] px-2 py-0.5 rounded-full bg-white/[0.04] ${catColor} font-medium`}>
                {suggestion.category}
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">{suggestion.description}</p>

            {/* Impact estimate */}
            <div className="flex items-center gap-2 mt-2">
              <Gauge size={11} className="text-slate-500" />
              <span className={`text-[10px] font-medium ${impactEstimate.color}`}>
                Expected: {impactEstimate.label}
              </span>
            </div>
          </div>
          <motion.div
            animate={{ rotate: expanded ? 180 : 0 }}
            transition={{ duration: 0.2 }}
            className="text-slate-500 shrink-0 mt-1"
          >
            <ChevronDown size={16} />
          </motion.div>
        </div>

        {/* expanded details */}
        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4 ml-12 space-y-4"
            >
              {/* Recommendation */}
              {suggestion.suggestion && (
                <div className="p-3 rounded-lg bg-violet-500/5 border border-violet-500/10">
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <Sparkles size={12} className="text-violet-400" />
                    <span className="text-[10px] uppercase tracking-wider text-violet-400 font-medium">AI Recommendation</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{suggestion.suggestion}</p>
                </div>
              )}

              {/* Before/After Code Diff */}
              {codeExample && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <div className="w-2 h-2 rounded-full bg-red-400" />
                      <span className="text-[10px] uppercase tracking-wider text-red-400 font-medium">Before</span>
                    </div>
                    <pre className="p-3 rounded-lg bg-red-500/5 border border-red-500/10 text-[11px] text-slate-400 font-mono overflow-x-auto leading-relaxed whitespace-pre">
                      {codeExample.before}
                    </pre>
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <div className="w-2 h-2 rounded-full bg-emerald-400" />
                      <span className="text-[10px] uppercase tracking-wider text-emerald-400 font-medium">After</span>
                    </div>
                    <pre className="p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/10 text-[11px] text-emerald-300/70 font-mono overflow-x-auto leading-relaxed whitespace-pre">
                      {codeExample.after}
                    </pre>
                  </div>
                </div>
              )}

              {/* Apply button (visual only) */}
              <div className="flex items-center gap-2">
                <button
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-500/10 text-violet-300 text-xs font-medium border border-violet-500/20 hover:bg-violet-500/20 transition-colors"
                  onClick={(e) => { e.stopPropagation(); }}
                >
                  <CheckCircle size={12} />
                  Apply Suggestion
                </button>
                <span className="text-[10px] text-slate-600">(Preview only)</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

/* ─── main component ─── */
export default function SuggestionsTab({ data }) {
  const [filter, setFilter] = useState('all');
  const [copied, setCopied] = useState(false);
  const { analysisResult } = useAppStore();
  const optimizedCode = analysisResult?.optimizedCode || null;
  const optimizationExplanation = analysisResult?.optimizationExplanation || null;
  const suggestions = Array.isArray(data) ? data : [];

  const categories = ['all', ...new Set(suggestions.map(s => s.category).filter(Boolean))];
  const filtered = filter === 'all' ? suggestions : suggestions.filter(s => s.category === filter);

  const highCount = suggestions.filter(s => s.impact === 'high').length;
  const mediumCount = suggestions.filter(s => s.impact === 'medium').length;
  const lowCount = suggestions.filter(s => s.impact === 'low').length;

  // Sort: high first, then medium, then low
  const sortedFiltered = [...filtered].sort((a, b) => {
    const order = { high: 0, medium: 1, low: 2 };
    return (order[a.impact] ?? 2) - (order[b.impact] ?? 2);
  });

  if (!data || suggestions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center">
        <Lightbulb size={48} className="text-violet-500 mb-4 animate-pulse" />
        <h3 className="text-xl font-semibold text-white mb-2">No Suggestions</h3>
        <p className="text-slate-400 max-w-sm">Your code looks great! No optimization suggestions at this time.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* ── summary bar ── */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
      >
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Lightbulb size={18} className="text-amber-400" />
            <h2 className="text-lg font-semibold text-white">Optimization Suggestions</h2>
          </div>
          <p className="text-sm text-slate-400">
            {suggestions.length} suggestion{suggestions.length === 1 ? '' : 's'} found to improve your code.
          </p>
        </div>

        {/* impact summary pills */}
        <div className="flex items-center gap-3">
          {highCount > 0 && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20">
              <AlertTriangle size={12} className="text-red-400" />
              <span className="text-xs text-red-400 font-bold">{highCount}</span>
              <span className="text-xs text-red-400/70">Critical</span>
            </div>
          )}
          {mediumCount > 0 && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20">
              <AlertTriangle size={12} className="text-amber-400" />
              <span className="text-xs text-amber-400 font-bold">{mediumCount}</span>
              <span className="text-xs text-amber-400/70">Warning</span>
            </div>
          )}
          {lowCount > 0 && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
              <Info size={12} className="text-emerald-400" />
              <span className="text-xs text-emerald-400 font-bold">{lowCount}</span>
              <span className="text-xs text-emerald-400/70">Info</span>
            </div>
          )}
        </div>
      </motion.div>

      {/* ── AI Optimized Code ── */}
      {optimizedCode && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="glass p-6"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Sparkles size={16} className="text-violet-400" />
              <h3 className="text-sm font-semibold text-white">AI Optimized Version</h3>
            </div>
            <button
              onClick={() => {
                navigator.clipboard.writeText(optimizedCode);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.04] text-xs text-slate-400 hover:text-white hover:bg-white/[0.08] transition-colors"
            >
              {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          {optimizationExplanation && (
            <p className="text-xs text-slate-400 mb-3 leading-relaxed">{optimizationExplanation}</p>
          )}
          <pre className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/10 text-[12px] text-emerald-300/80 font-mono overflow-x-auto leading-relaxed whitespace-pre max-h-[400px] overflow-y-auto">
            {optimizedCode}
          </pre>
        </motion.div>
      )}

      {/* ── category filter ── */}
      {categories.length > 2 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="flex items-center gap-2 flex-wrap"
        >
          <Filter size={14} className="text-slate-500" />
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
                filter === cat
                  ? 'bg-violet-600 text-white'
                  : 'bg-white/[0.04] text-slate-400 hover:text-white hover:bg-white/[0.08]'
              }`}
            >
              {cat === 'all' ? 'All' : cat}
            </button>
          ))}
        </motion.div>
      )}

      {/* ── suggestion cards ── */}
      <div className="space-y-4">
        {sortedFiltered.map((suggestion, i) => (
          <SuggestionCard
            key={`${suggestion.title}-${i}`}
            suggestion={suggestion}
            index={i}
          />
        ))}
      </div>
    </div>
  );
}
