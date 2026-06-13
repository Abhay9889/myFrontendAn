import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Play, CheckCircle2, Code2, GitBranch, BarChart3 } from 'lucide-react';

const codeLines = [
  { indent: 0, text: 'def fibonacci(n):', color: 'text-violet-400' },
  { indent: 1, text: 'if n <= 1:', color: 'text-cyan-400' },
  { indent: 2, text: 'return n', color: 'text-emerald-400' },
  { indent: 1, text: 'return fibonacci(n-1) + fibonacci(n-2)', color: 'text-amber-400' },
  { indent: 0, text: '', color: '' },
  { indent: 0, text: 'for i in range(n):', color: 'text-violet-400' },
  { indent: 1, text: 'result = fibonacci(i)', color: 'text-cyan-400' },
  { indent: 1, text: 'print(f"F({i}) = {result}")', color: 'text-emerald-400' },
];

const flowNodes = [
  { label: 'Start', color: 'from-emerald-500 to-emerald-600', x: '50%' },
  { label: 'n ≤ 1?', color: 'from-amber-500 to-amber-600', x: '50%' },
  { label: 'Loop', color: 'from-violet-500 to-violet-600', x: '30%' },
  { label: 'Print', color: 'from-cyan-500 to-cyan-600', x: '70%' },
  { label: 'End', color: 'from-rose-500 to-rose-600', x: '50%' },
];

const transformSteps = [
  { icon: Code2, label: 'Parsing', description: 'Abstract Syntax Tree', status: 'complete' },
  { icon: GitBranch, label: 'Flowchart', description: 'Visual flow generation', status: 'complete' },
  { icon: BarChart3, label: 'Analysis', description: 'Complexity: O(2ⁿ)', status: 'active' },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15, delayChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 25 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring', stiffness: 100, damping: 14 },
  },
};

// ── Code Rain Background ──
const CODE_TOKENS = '{ } ( ) => const let var function if else for while return import export class def fn pub async await = + - * / ; : . , [ ] < > ! & | ? #'.split(' ');

function useCodeRain(canvasRef) {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    const isMobile = window.innerWidth < 768;

    function resize() {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    const colWidth = isMobile ? 40 : 25;
    const cols = Math.floor(canvas.width / colWidth);
    const colors = ['rgba(124,58,237,', 'rgba(34,211,238,'];

    const drops = Array.from({ length: cols }, () => ({
      y: Math.random() * canvas.height,
      speed: 0.5 + Math.random() * 1.5,
      char: CODE_TOKENS[Math.floor(Math.random() * CODE_TOKENS.length)],
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 0.03 + Math.random() * 0.04,
      nextSwap: Math.random() * 200,
      counter: 0,
    }));

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.font = `${isMobile ? 11 : 13}px 'JetBrains Mono', monospace`;

      for (let i = 0; i < drops.length; i++) {
        const d = drops[i];
        ctx.fillStyle = d.color + d.alpha + ')';
        ctx.fillText(d.char, i * colWidth + colWidth / 2, d.y);

        d.y += d.speed;
        d.counter++;

        if (d.counter > d.nextSwap) {
          d.char = CODE_TOKENS[Math.floor(Math.random() * CODE_TOKENS.length)];
          d.counter = 0;
          d.nextSwap = 100 + Math.random() * 200;
        }

        if (d.y > canvas.height + 20) {
          d.y = -20;
          d.speed = 0.5 + Math.random() * 1.5;
          d.alpha = 0.03 + Math.random() * 0.04;
          d.char = CODE_TOKENS[Math.floor(Math.random() * CODE_TOKENS.length)];
        }
      }
      animId = requestAnimationFrame(draw);
    }
    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [canvasRef]);
}

export default function InteractiveDemo() {
  const codeRainRef = useRef(null);
  useCodeRain(codeRainRef);

  return (
    <section className="relative overflow-hidden bg-[#0a0a0f] py-20 md:py-28 lg:py-36">
      {/* Code rain canvas */}
      <canvas
        ref={codeRainRef}
        className="pointer-events-none absolute inset-0 z-0 h-full w-full"
      />

      {/* Subtle ambient glow */}
      <div className="pointer-events-none absolute inset-0">
        <div
          className="absolute top-[30%] left-[50%] h-[400px] w-[400px] -translate-x-1/2 rounded-full opacity-[0.07] blur-[120px] md:h-[600px] md:w-[600px]"
          style={{ background: 'radial-gradient(circle, #7c3aed 0%, transparent 70%)' }}
        />
      </div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-100px' }}
        className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6"
      >
        {/* Section header */}
        <motion.div variants={itemVariants} className="mb-10 text-center md:mb-16">
          <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-500/20 bg-cyan-500/10 px-4 py-1.5 text-xs font-medium text-cyan-300">
            <Play className="h-3 w-3" />
            Live Demo
          </span>
          <h2 className="mb-3 text-2xl font-bold tracking-tight text-slate-100 sm:text-3xl md:mb-4 md:text-5xl">
            See it in{' '}
            <span className="bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
              action
            </span>
          </h2>
          <p className="mx-auto max-w-xl text-sm text-slate-400 sm:text-base md:text-lg">
            Paste any code and watch CodeFlow transform it into visual insights in real time.
          </p>
        </motion.div>

        {/* Demo area */}
        <div className="grid items-start gap-6 md:gap-8 lg:grid-cols-2">
          {/* Left — Code editor mockup */}
          <motion.div
            variants={itemVariants}
            className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-1 shadow-2xl backdrop-blur-sm"
          >
            {/* Title bar */}
            <div className="flex items-center gap-2 rounded-t-xl border-b border-white/[0.06] bg-white/[0.02] px-3 py-2.5 sm:px-4 sm:py-3">
              <div className="h-2.5 w-2.5 rounded-full bg-red-500/70 sm:h-3 sm:w-3" />
              <div className="h-2.5 w-2.5 rounded-full bg-yellow-500/70 sm:h-3 sm:w-3" />
              <div className="h-2.5 w-2.5 rounded-full bg-green-500/70 sm:h-3 sm:w-3" />
              <span className="ml-2 font-mono text-[10px] text-slate-500 sm:ml-3 sm:text-xs">fibonacci.py</span>
            </div>

            {/* Code lines */}
            <div className="p-3 sm:p-5">
              {codeLines.map((line, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3 + i * 0.08, type: 'spring', stiffness: 120 }}
                  className="flex items-center gap-2 py-[3px] sm:gap-3"
                >
                  <span className="w-4 select-none text-right font-mono text-[10px] text-slate-600 sm:w-5 sm:text-xs">
                    {i + 1}
                  </span>
                  <span className={`font-mono text-xs sm:text-sm ${line.color}`} style={{ paddingLeft: `${line.indent * 20}px` }}>
                    {line.text || '\u00A0'}
                  </span>
                </motion.div>
              ))}
            </div>

            {/* Typing cursor */}
            <div className="px-3 pb-3 sm:px-5 sm:pb-4">
              <motion.div
                animate={{ opacity: [1, 0] }}
                transition={{ repeat: Infinity, duration: 0.8, ease: 'steps(2)' }}
                className="ml-6 h-4 w-[2px] bg-violet-400 sm:ml-8 sm:h-5"
              />
            </div>
          </motion.div>

          {/* Right — Analysis panel */}
          <motion.div variants={itemVariants} className="space-y-4 sm:space-y-6">
            {/* Transformation steps */}
            <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4 backdrop-blur-sm sm:p-6">
              <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-400 sm:mb-5 sm:text-sm">
                Transformation Pipeline
              </h3>
              <div className="space-y-3 sm:space-y-4">
                {transformSteps.map((step, i) => (
                  <motion.div
                    key={step.label}
                    initial={{ opacity: 0, x: 30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.5 + i * 0.2, type: 'spring', stiffness: 100 }}
                    className="flex items-center gap-3 sm:gap-4"
                  >
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg sm:h-10 sm:w-10 ${
                        step.status === 'active'
                          ? 'bg-gradient-to-br from-violet-500 to-cyan-400 shadow-lg shadow-violet-500/30'
                          : 'bg-white/[0.04] ring-1 ring-white/[0.08]'
                      }`}
                    >
                      <step.icon className={`h-4 w-4 sm:h-5 sm:w-5 ${step.status === 'active' ? 'text-white' : 'text-slate-400'}`} />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-semibold text-slate-200 sm:text-sm">{step.label}</p>
                      <p className="text-[10px] text-slate-500 sm:text-xs">{step.description}</p>
                    </div>
                    {step.status === 'complete' && <CheckCircle2 className="h-4 w-4 text-emerald-400 sm:h-5 sm:w-5" />}
                    {step.status === 'active' && (
                      <motion.div
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ repeat: Infinity, duration: 1.5 }}
                        className="h-2 w-2 rounded-full bg-violet-400 shadow-lg shadow-violet-400/50 sm:h-2.5 sm:w-2.5"
                      />
                    )}
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Mini flowchart */}
            <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4 backdrop-blur-sm sm:p-6">
              <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-400 sm:mb-5 sm:text-sm">
                Generated Flowchart
              </h3>
              <div className="flex flex-col items-center gap-2">
                {flowNodes.map((node, i) => (
                  <motion.div
                    key={node.label}
                    initial={{ opacity: 0, scale: 0.5 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.8 + i * 0.15, type: 'spring', stiffness: 120 }}
                    className="flex flex-col items-center"
                  >
                    <div
                      className={`flex items-center justify-center rounded-lg bg-gradient-to-r ${node.color} px-4 py-1.5 text-[10px] font-bold text-white shadow-lg sm:px-5 sm:py-2 sm:text-xs`}
                    >
                      {node.label}
                    </div>
                    {i < flowNodes.length - 1 && (
                      <motion.div
                        initial={{ scaleY: 0 }}
                        whileInView={{ scaleY: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.9 + i * 0.15, duration: 0.3 }}
                        className="my-1 h-4 w-px origin-top bg-slate-600 sm:h-5"
                      />
                    )}
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Analysis badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 1.4, type: 'spring' }}
              className="flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] px-4 py-2.5 sm:px-5 sm:py-3"
            >
              <CheckCircle2 className="h-4 w-4 text-emerald-400 sm:h-5 sm:w-5" />
              <div>
                <p className="text-xs font-semibold text-emerald-300 sm:text-sm">Analysis Complete</p>
                <p className="text-[10px] text-emerald-400/70 sm:text-xs">
                  Detected recursive pattern · Suggestion: use memoization for O(n)
                </p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
