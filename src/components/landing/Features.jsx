import { useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  Brain,
  GitBranch,
  BarChart3,
  Network,
  Shield,
  Lightbulb,
  Play,
  GraduationCap,
} from 'lucide-react';

const features = [
  {
    icon: Brain,
    title: 'AI Code Explanation',
    description:
      'Get plain-English explanations of complex code. Our AI breaks down algorithms, patterns, and logic into easy-to-understand narratives.',
    color: 'from-violet-500 to-violet-600',
    glow: 'shadow-violet-500/20',
  },
  {
    icon: GitBranch,
    title: 'Interactive Flowcharts',
    description:
      "Automatically generate interactive flowcharts from any codebase. Zoom, pan, and click through your code's execution paths.",
    color: 'from-cyan-500 to-cyan-600',
    glow: 'shadow-cyan-500/20',
  },
  {
    icon: BarChart3,
    title: 'Complexity Graphs',
    description:
      'Visualize time and space complexity with beautiful charts. Instantly see Big-O analysis for every function and module.',
    color: 'from-emerald-500 to-emerald-600',
    glow: 'shadow-emerald-500/20',
  },
  {
    icon: Network,
    title: 'Dependency Maps',
    description:
      'Explore module dependencies as interactive graphs. Identify circular imports, unused modules, and coupling hotspots.',
    color: 'from-amber-500 to-amber-600',
    glow: 'shadow-amber-500/20',
  },
  {
    icon: Shield,
    title: 'Security Analysis',
    description:
      'Detect vulnerabilities, unsafe patterns, and security anti-patterns before they reach production.',
    color: 'from-rose-500 to-rose-600',
    glow: 'shadow-rose-500/20',
  },
  {
    icon: Lightbulb,
    title: 'Optimization Suggestions',
    description:
      'Receive intelligent suggestions for performance improvements, refactoring opportunities, and best practices.',
    color: 'from-yellow-500 to-yellow-600',
    glow: 'shadow-yellow-500/20',
  },
  {
    icon: Play,
    title: 'Execution Playback',
    description:
      'Step through code execution frame-by-frame. Watch variables change, stacks grow, and data flow in real time.',
    color: 'from-indigo-500 to-indigo-600',
    glow: 'shadow-indigo-500/20',
  },
  {
    icon: GraduationCap,
    title: 'AI Tutor',
    description:
      'An adaptive AI tutor that explains concepts at your level. Ask follow-up questions, get quizzes, and deepen your understanding.',
    color: 'from-pink-500 to-pink-600',
    glow: 'shadow-pink-500/20',
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.15 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring', stiffness: 90, damping: 14 },
  },
};

// ── 3D Tilt Card Component ──
function TiltCard({ feature }) {
  const cardRef = useRef(null);
  const spotlightRef = useRef(null);
  const isTouchDevice = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;

  const handleMouseMove = useCallback((e) => {
    if (isTouchDevice) return;
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `perspective(800px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg) scale(1.02)`;

    if (spotlightRef.current) {
      spotlightRef.current.style.opacity = '1';
      spotlightRef.current.style.background = `radial-gradient(circle at ${(x + 0.5) * 100}% ${(y + 0.5) * 100}%, rgba(255,255,255,0.08), transparent 60%)`;
    }
  }, [isTouchDevice]);

  const handleMouseLeave = useCallback(() => {
    if (isTouchDevice) return;
    const card = cardRef.current;
    if (card) card.style.transform = 'perspective(800px) rotateY(0deg) rotateX(0deg) scale(1)';
    if (spotlightRef.current) spotlightRef.current.style.opacity = '0';
  }, [isTouchDevice]);

  return (
    <motion.div
      variants={cardVariants}
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ transformStyle: 'preserve-3d', transition: 'transform 0.2s ease-out' }}
      className={`group relative cursor-default overflow-hidden rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5 backdrop-blur-sm transition-shadow duration-300 hover:shadow-xl sm:p-6 ${feature.glow} hover:border-white/[0.1]`}
    >
      {/* Spotlight overlay */}
      <div
        ref={spotlightRef}
        className="pointer-events-none absolute inset-0 z-0 rounded-2xl opacity-0 transition-opacity duration-300"
      />

      {/* Icon */}
      <div
        className={`relative z-10 mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br sm:mb-4 sm:h-11 sm:w-11 ${feature.color} shadow-lg transition-transform duration-300 group-hover:scale-110`}
        style={{ transform: 'translateZ(30px)' }}
      >
        <feature.icon className="h-4 w-4 text-white sm:h-5 sm:w-5" />
      </div>

      {/* Content */}
      <h3
        className="relative z-10 mb-1.5 text-sm font-semibold text-slate-100 sm:mb-2 sm:text-base"
        style={{ transform: 'translateZ(20px)' }}
      >
        {feature.title}
      </h3>
      <p
        className="relative z-10 text-xs leading-relaxed text-slate-400 sm:text-sm"
        style={{ transform: 'translateZ(10px)' }}
      >
        {feature.description}
      </p>
    </motion.div>
  );
}

export default function Features() {
  return (
    <section id="features" className="relative overflow-hidden bg-[#0a0a0f] py-20 md:py-28 lg:py-36">
      {/* Background accents */}
      <div className="pointer-events-none absolute inset-0">
        <div
          className="absolute top-0 left-[15%] h-[400px] w-[400px] rounded-full opacity-[0.06] blur-[120px] md:h-[500px] md:w-[500px]"
          style={{ background: 'radial-gradient(circle, #7c3aed 0%, transparent 70%)' }}
        />
        <div
          className="absolute right-[10%] bottom-0 h-[400px] w-[400px] rounded-full opacity-[0.05] blur-[120px] md:h-[500px] md:w-[500px]"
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
          className="mb-10 text-center md:mb-16"
        >
          <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-4 py-1.5 text-xs font-medium text-violet-300">
            Features
          </span>
          <h2 className="mb-3 text-2xl font-bold tracking-tight text-slate-100 sm:text-3xl md:mb-4 md:text-5xl">
            Everything you need to{' '}
            <span className="bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
              understand code
            </span>
          </h2>
          <p className="mx-auto max-w-xl text-sm text-slate-400 sm:text-base md:text-lg">
            A comprehensive toolkit designed for developers who want to read, analyze, and learn
            from code faster than ever before.
          </p>
        </motion.div>

        {/* Features grid with 3D tilt */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
          className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4"
          style={{ perspective: '800px' }}
        >
          {features.map((feature) => (
            <TiltCard key={feature.title} feature={feature} />
          ))}
        </motion.div>
      </div>
    </section>
  );
}
