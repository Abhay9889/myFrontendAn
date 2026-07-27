import { useEffect, useRef, useState, memo } from 'react';
import { motion } from 'framer-motion';
import { GitBranch, BarChart3, Globe, ArrowRight } from 'lucide-react';

// ── Feature Data ──
const features = [
  {
    icon: GitBranch,
    title: 'Instant Flowchart Generation',
    description: 'Automatically transform any codebase into interactive, visual flowcharts. See execution paths, decision branches, and data flow at a glance — all generated in milliseconds.',
    accent: '#7c3aed',
    accentCyan: '#22d3ee',
    demo: 'flowchart',
  },
  {
    icon: BarChart3,
    title: 'Complexity Analysis',
    description: 'Deep algorithmic analysis with Big-O complexity breakdown for every function. Identify bottlenecks, optimize hot paths, and understand performance characteristics instantly.',
    accent: '#22d3ee',
    accentCyan: '#06b6d4',
    demo: 'complexity',
  },
  {
    icon: Globe,
    title: 'Multi-Language Intelligence',
    description: 'First-class support for Python, JavaScript, TypeScript, Rust, Go, Java, and more. Unified analysis engine that understands language-specific patterns and idioms.',
    accent: '#8b5cf6',
    accentCyan: '#a78bfa',
    demo: 'multilang',
  },
];

// ── Mini Demo: Animated Flowchart SVG ──
const FlowchartDemo = memo(function FlowchartDemo() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((p) => (p >= 5 ? 0 : p + 1));
    }, 800);
    return () => clearInterval(timer);
  }, []);

  const nodes = [
    { label: 'Start', x: 140, y: 20, color: '#10b981' },
    { label: 'Parse', x: 60, y: 80, color: '#7c3aed' },
    { label: 'Analyze', x: 220, y: 80, color: '#22d3ee' },
    { label: 'Branch?', x: 140, y: 140, color: '#f59e0b' },
    { label: 'Optimize', x: 60, y: 200, color: '#8b5cf6' },
    { label: 'Output', x: 220, y: 200, color: '#06b6d4' },
  ];

  const edges = [
    [0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5],
  ];

  return (
    <svg viewBox="0 0 280 240" className="w-full h-full" style={{ maxHeight: '200px' }}>
      {edges.map(([from, to], i) => {
        const f = nodes[from], t = nodes[to];
        const active = progress > i;
        return (
          <line
            key={i}
            x1={f.x} y1={f.y + 14} x2={t.x} y2={t.y}
            stroke={active ? 'rgba(124,58,237,0.6)' : 'rgba(255,255,255,0.08)'}
            strokeWidth="2"
            strokeDasharray={active ? 'none' : '4 4'}
            style={{ transition: 'stroke 0.4s ease' }}
          />
        );
      })}
      {nodes.map((node, i) => (
        <g key={i}>
          <rect
            x={node.x - 35} y={node.y - 10} rx="8" ry="8"
            width="70" height="28"
            fill={progress >= i ? node.color + '20' : 'rgba(255,255,255,0.03)'}
            stroke={progress >= i ? node.color : 'rgba(255,255,255,0.08)'}
            strokeWidth="1.5"
            style={{ transition: 'all 0.4s ease' }}
          />
          {progress >= i && (
            <rect
              x={node.x - 35} y={node.y - 10} rx="8" ry="8"
              width="70" height="28"
              fill="none"
              stroke={node.color}
              strokeWidth="1"
              opacity="0.3"
              style={{ filter: `drop-shadow(0 0 8px ${node.color})` }}
            />
          )}
          <text
            x={node.x} y={node.y + 5}
            textAnchor="middle"
            fill={progress >= i ? '#e2e8f0' : '#475569'}
            fontSize="11"
            fontFamily="Inter, sans-serif"
            fontWeight="600"
            style={{ transition: 'fill 0.4s ease' }}
          >
            {node.label}
          </text>
        </g>
      ))}
    </svg>
  );
});

// ── Mini Demo: Complexity Bar Chart ──
const ComplexityDemo = memo(function ComplexityDemo() {
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const bars = [
    { label: 'O(1)', height: 15, color: '#10b981' },
    { label: 'O(log n)', height: 30, color: '#22d3ee' },
    { label: 'O(n)', height: 55, color: '#7c3aed' },
    { label: 'O(n²)', height: 85, color: '#f59e0b' },
    { label: 'O(2ⁿ)', height: 100, color: '#ef4444' },
  ];

  return (
    <div ref={ref} className="flex items-end justify-center gap-3 h-[160px] px-4 pb-4">
      {bars.map((bar, i) => (
        <div key={bar.label} className="flex flex-col items-center gap-2">
          <div
            className="w-8 rounded-t-md"
            style={{
              height: visible ? `${bar.height}%` : '0%',
              background: `linear-gradient(to top, ${bar.color}40, ${bar.color})`,
              transition: `height 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) ${i * 0.15}s`,
              boxShadow: visible ? `0 0 12px ${bar.color}40` : 'none',
            }}
          />
          <span className="text-[9px] text-slate-500 font-mono">{bar.label}</span>
        </div>
      ))}
    </div>
  );
});

// ── Mini Demo: Multi-Language Tabs ──
const MultiLangDemo = memo(function MultiLangDemo() {
  const [langIndex, setLangIndex] = useState(0);
  const langs = [
    { name: 'Python', color: '#3b82f6', code: 'def fibonacci(n):\n    if n <= 1:\n        return n\n    return fib(n-1) + fib(n-2)' },
    { name: 'JavaScript', color: '#eab308', code: 'const fib = (n) => {\n    if (n <= 1) return n;\n    return fib(n-1) + fib(n-2);\n};' },
    { name: 'Rust', color: '#ef4444', code: 'fn fibonacci(n: u32) -> u32 {\n    match n {\n        0 | 1 => n,\n        _ => fib(n-1) + fib(n-2),\n    }\n}' },
    { name: 'Go', color: '#22d3ee', code: 'func fibonacci(n int) int {\n    if n <= 1 {\n        return n\n    }\n    return fib(n-1) + fib(n-2)\n}' },
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setLangIndex((prev) => (prev + 1) % langs.length);
    }, 2500);
    return () => clearInterval(timer);
  }, []);

  const current = langs[langIndex];

  return (
    <div>
      {/* Tab bar */}
      <div className="flex gap-1 mb-3 px-1">
        {langs.map((lang, i) => (
          <button
            key={lang.name}
            onClick={() => setLangIndex(i)}
            className="px-3 py-1.5 rounded-md text-[11px] font-medium transition-all"
            style={{
              background: i === langIndex ? `${lang.color}15` : 'transparent',
              color: i === langIndex ? lang.color : '#475569',
              border: `1px solid ${i === langIndex ? lang.color + '30' : 'transparent'}`,
            }}
          >
            {lang.name}
          </button>
        ))}
      </div>
      {/* Code block */}
      <div className="rounded-lg p-3 font-mono text-[11px] leading-relaxed" style={{ background: 'rgba(0,0,0,0.3)' }}>
        <motion.pre
          key={current.name}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.25 }}
          style={{ color: '#94a3b8', whiteSpace: 'pre-wrap' }}
        >
          {current.code}
        </motion.pre>
      </div>
    </div>
  );
});

const demoComponents = {
  flowchart: FlowchartDemo,
  complexity: ComplexityDemo,
  multilang: MultiLangDemo,
};

// ── Shimmer Card ──
function FeatureCard({ feature, index }) {
  const cardRef = useRef(null);
  const spotlightRef = useRef(null);

  const handleMouseMove = (e) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = 'translateY(-4px)';
    if (spotlightRef.current) {
      spotlightRef.current.style.opacity = '1';
      spotlightRef.current.style.background = `radial-gradient(circle at ${(x + 0.5) * 100}% ${(y + 0.5) * 100}%, rgba(255,255,255,0.06), transparent 60%)`;
    }
  };

  const handleMouseLeave = () => {
    if (cardRef.current) cardRef.current.style.transform = 'translateY(0)';
    if (spotlightRef.current) spotlightRef.current.style.opacity = '0';
  };

  const DemoComponent = demoComponents[feature.demo];

  return (
    <motion.div
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ delay: index * 0.15, type: 'spring', stiffness: 80, damping: 14 }}
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="group relative min-w-0 overflow-hidden rounded-2xl flex flex-col"
      style={{
        transition: 'transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease',
        background: 'rgba(255,255,255,0.02)',
        border: '1px solid rgba(255,255,255,0.06)',
        backdropFilter: 'blur(12px)',
      }}
    >
      {/* Spotlight */}
      <div ref={spotlightRef} className="pointer-events-none absolute inset-0 z-0 rounded-2xl opacity-0 transition-opacity duration-300" />

      {/* Shimmer sweep */}
      <div
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background: 'linear-gradient(110deg, transparent 30%, rgba(255,255,255,0.03) 50%, transparent 70%)',
          backgroundSize: '200% 100%',
          animation: 'shimmer 4s ease-in-out infinite',
        }}
      />

      {/* Hover gradient border top */}
      <div
        className="absolute top-0 left-0 right-0 h-px opacity-0 group-hover:opacity-100 transition-opacity"
        style={{ background: `linear-gradient(90deg, transparent, ${feature.accent}60, transparent)` }}
      />

      <div className="relative z-10 min-w-0 p-6 sm:p-8 flex flex-col flex-1">
        {/* Icon */}
        <div
          className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl shadow-lg flex-shrink-0"
          style={{
            background: `linear-gradient(135deg, ${feature.accent}20, ${feature.accentCyan}10)`,
            border: `1px solid ${feature.accent}30`,
          }}
        >
          <feature.icon className="h-5 w-5" style={{ color: feature.accent }} />
        </div>

        {/* Content */}
        <h3
          className="mb-2 text-lg font-bold text-slate-100 text-safe"
          style={{ fontFamily: 'Outfit, sans-serif' }}
        >
          {feature.title}
        </h3>
        <p className="mb-5 text-sm leading-relaxed text-slate-400 text-safe text-clamp-4">
          {feature.description}
        </p>

        {/* Mini demo */}
        <div
          className="rounded-xl overflow-hidden"
          style={{
            background: 'rgba(255,255,255,0.02)',
            border: '1px solid rgba(255,255,255,0.05)',
          }}
        >
          <DemoComponent />
        </div>

        {/* Link */}
        <div className="mt-6 flex items-center gap-2 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: feature.accent }}>
          Learn more <ArrowRight size={14} />
        </div>
      </div>
    </motion.div>
  );
}

export default function Features() {
  return (
    <section id="features" className="relative overflow-hidden py-24 md:py-32 lg:py-40" style={{ background: '#050508' }}>
      {/* Section top border */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />

      {/* Background accents */}
      <div className="pointer-events-none absolute inset-0">
        <div
          className="absolute top-0 left-[15%] h-[500px] w-[500px] rounded-full opacity-[0.05] blur-[130px]"
          style={{ background: 'radial-gradient(circle, #7c3aed 0%, transparent 70%)' }}
        />
        <div
          className="absolute right-[10%] bottom-0 h-[400px] w-[400px] rounded-full opacity-[0.04] blur-[120px]"
          style={{ background: 'radial-gradient(circle, #22d3ee 0%, transparent 70%)' }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ type: 'spring', stiffness: 80 }}
          className="mb-14 text-center md:mb-20"
        >
          <span className="mb-5 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold uppercase tracking-wider" style={{ borderColor: 'rgba(124,58,237,0.2)', background: 'rgba(124,58,237,0.08)', color: '#c4b5fd' }}>
            Features
          </span>
          <h2 className="mb-4 text-3xl font-bold tracking-tight text-slate-100 sm:text-4xl md:text-5xl" style={{ fontFamily: 'Outfit, sans-serif' }}>
            Everything you need to{' '}
            <span className="bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
              understand code
            </span>
          </h2>
          <p className="mx-auto max-w-2xl text-base text-slate-400 sm:text-lg leading-relaxed">
            A comprehensive toolkit designed for developers who want to read, analyze, and learn from code faster than ever before.
          </p>
        </motion.div>

        {/* Feature cards grid */}
        <div className="grid gap-6 lg:grid-cols-3">
          {features.map((feature, i) => (
            <FeatureCard key={feature.title} feature={feature} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
