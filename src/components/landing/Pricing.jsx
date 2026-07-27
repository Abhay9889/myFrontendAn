import { motion } from 'framer-motion';
import { BarChart3, Braces, CheckCircle2, GitBranch, ScanSearch } from 'lucide-react';

const stages = [
  { icon: Braces, title: 'Parse the source', text: 'Build a reliable syntax tree from your code.', color: '#a78bfa' },
  { icon: GitBranch, title: 'Trace control flow', text: 'Map branches, calls, and execution paths.', color: '#67e8f9' },
  { icon: ScanSearch, title: 'Find hot paths', text: 'Spot nested loops and expensive operations.', color: '#fbbf24' },
];

const complexity = [
  { label: 'O(1)', value: 20, color: '#34d399' },
  { label: 'O(log n)', value: 35, color: '#22d3ee' },
  { label: 'O(n)', value: 54, color: '#a78bfa' },
  { label: 'O(n log n)', value: 72, color: '#f59e0b' },
  { label: 'O(n²)', value: 98, color: '#fb7185' },
];

export default function Pricing() {
  return (
    <section id="insights" className="analysis-insights relative overflow-hidden py-24 md:py-32 lg:py-40" style={{ background: '#050508' }}>
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute right-[12%] top-[10%] h-[420px] w-[420px] rounded-full opacity-[0.06] blur-[120px]" style={{ background: '#7c3aed' }} />
        <div className="absolute bottom-[5%] left-[8%] h-[340px] w-[340px] rounded-full opacity-[0.05] blur-[110px]" style={{ background: '#22d3ee' }} />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
        <motion.div initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-80px' }} className="mb-14 text-center md:mb-20">
          <span className="mb-5 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold uppercase tracking-wider" style={{ borderColor: 'rgba(34,211,238,0.2)', background: 'rgba(34,211,238,0.08)', color: '#67e8f9' }}>
            <BarChart3 className="h-3 w-3" /> Analysis insights
          </span>
          <h2 className="mb-4 text-3xl font-bold tracking-tight text-slate-100 sm:text-4xl md:text-5xl" style={{ fontFamily: 'Outfit, sans-serif' }}>
            See how your code is <span className="bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">put to work</span>
          </h2>
          <p className="mx-auto max-w-2xl text-base leading-relaxed text-slate-400 sm:text-lg text-safe">
            CodeFlow turns source code into a clear execution map, actionable findings, and an easy-to-read complexity breakdown.
          </p>
        </motion.div>

        <div className="grid items-stretch gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8">
          {/* Left card — Analysis stages */}
          <motion.div
            initial={{ opacity: 0, x: -26 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="rounded-2xl p-6 sm:p-8 overflow-hidden min-w-0"
            style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.08)', backdropFilter: 'blur(14px)' }}
          >
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">Your analysis, explained</p>
            <h3 className="mb-8 text-2xl font-bold text-slate-100">From source file to useful decisions</h3>
            <div className="space-y-5">
              {stages.map((stage, index) => {
                const Icon = stage.icon;
                return (
                  <div key={stage.title} className="analysis-stage flex gap-4 rounded-xl p-4 sm:p-5 min-w-0">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl" style={{ background: `${stage.color}18`, border: `1px solid ${stage.color}35` }}>
                      <Icon className="h-5 w-5" style={{ color: stage.color }} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex items-center gap-2">
                        <span className="text-xs font-bold flex-shrink-0" style={{ color: stage.color }}>0{index + 1}</span>
                        <h4 className="font-semibold text-slate-100 truncate">{stage.title}</h4>
                      </div>
                      <p className="text-sm leading-relaxed text-slate-400 text-safe">{stage.text}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Right card — Complexity graph */}
          <motion.div
            initial={{ opacity: 0, x: 26 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="rounded-2xl p-6 sm:p-8 overflow-hidden min-w-0"
            style={{ background: 'linear-gradient(145deg, rgba(124,58,237,0.12), rgba(34,211,238,0.04))', border: '1px solid rgba(124,58,237,0.24)', backdropFilter: 'blur(14px)' }}
          >
            <div className="mb-8 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-cyan-300">Complexity graph</p>
                <h3 className="text-2xl font-bold text-slate-100">Make performance visible</h3>
              </div>
              <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-400" />
            </div>
            <div className="complexity-chart min-h-[230px] rounded-xl p-5 sm:p-6">
              <div className="mb-5 flex items-center justify-between text-xs text-slate-500">
                <span>Lower impact</span>
                <span>Higher impact</span>
              </div>
              <div className="flex h-[160px] items-end justify-between gap-2 sm:gap-4">
                {complexity.map((item, index) => (
                  <div key={item.label} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2">
                    <motion.div
                      initial={{ height: 0 }}
                      whileInView={{ height: `${item.value}%` }}
                      viewport={{ once: true }}
                      transition={{ delay: index * 0.1, duration: 0.65 }}
                      className="w-full max-w-10 rounded-t-md"
                      style={{ background: `linear-gradient(to top, ${item.color}55, ${item.color})`, boxShadow: `0 0 18px ${item.color}40` }}
                    />
                    <span className="whitespace-nowrap text-[10px] font-mono text-slate-400 sm:text-xs">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
            <p className="mt-5 text-sm leading-relaxed text-slate-400 text-safe">
              Each result highlights the most expensive paths so you can prioritize improvements with confidence.
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
