import { useEffect, useRef, useState, memo } from 'react';
import { motion } from 'framer-motion';
import { Play, CheckCircle2, Code2, GitBranch, BarChart3, FileText, ArrowRight } from 'lucide-react';

// ── Code Lines (fibonacci.py) ──
const codeLines = [
  { indent: 0, text: 'def fibonacci(n):', parts: [{ text: 'def ', c: '#c084fc' }, { text: 'fibonacci', c: '#a78bfa' }, { text: '(', c: '#94a3b8' }, { text: 'n', c: '#fb923c' }, { text: '):', c: '#94a3b8' }] },
  { indent: 1, text: '    """Calculate the nth Fibonacci number."""', parts: [{ text: '    """Calculate the nth Fibonacci number."""', c: '#475569' }] },
  { indent: 1, text: '    if n <= 1:', parts: [{ text: '    ', c: '' }, { text: 'if ', c: '#c084fc' }, { text: 'n ', c: '#94a3b8' }, { text: '<= ', c: '#94a3b8' }, { text: '1', c: '#fb923c' }, { text: ':', c: '#94a3b8' }] },
  { indent: 2, text: '        return n', parts: [{ text: '        ', c: '' }, { text: 'return ', c: '#c084fc' }, { text: 'n', c: '#94a3b8' }] },
  { indent: 1, text: '    return fibonacci(n-1) + fibonacci(n-2)', parts: [{ text: '    ', c: '' }, { text: 'return ', c: '#c084fc' }, { text: 'fibonacci', c: '#a78bfa' }, { text: '(n-', c: '#94a3b8' }, { text: '1', c: '#fb923c' }, { text: ') + ', c: '#94a3b8' }, { text: 'fibonacci', c: '#a78bfa' }, { text: '(n-', c: '#94a3b8' }, { text: '2', c: '#fb923c' }, { text: ')', c: '#94a3b8' }] },
  { indent: 0, text: '', parts: [] },
  { indent: 0, text: 'def main():', parts: [{ text: 'def ', c: '#c084fc' }, { text: 'main', c: '#a78bfa' }, { text: '():', c: '#94a3b8' }] },
  { indent: 1, text: '    n = 10', parts: [{ text: '    n ', c: '#94a3b8' }, { text: '= ', c: '#94a3b8' }, { text: '10', c: '#fb923c' }] },
  { indent: 1, text: '    for i in range(n):', parts: [{ text: '    ', c: '' }, { text: 'for ', c: '#c084fc' }, { text: 'i ', c: '#94a3b8' }, { text: 'in ', c: '#c084fc' }, { text: 'range', c: '#a78bfa' }, { text: '(n):', c: '#94a3b8' }] },
  { indent: 2, text: '        result = fibonacci(i)', parts: [{ text: '        result ', c: '#94a3b8' }, { text: '= ', c: '#94a3b8' }, { text: 'fibonacci', c: '#a78bfa' }, { text: '(i)', c: '#94a3b8' }] },
  { indent: 2, text: '        print(f"F({i}) = {result}")', parts: [{ text: '        ', c: '' }, { text: 'print', c: '#a78bfa' }, { text: '(', c: '#94a3b8' }, { text: 'f"F({i}) = {result}"', c: '#22d3ee' }, { text: ')', c: '#94a3b8' }] },
];

// ── Pipeline Steps ──
const pipelineSteps = [
  { icon: Code2, label: 'Tokenizing', time: '0.12s', status: 'complete' },
  { icon: GitBranch, label: 'Parsing AST', time: '0.34s', status: 'complete' },
  { icon: GitBranch, label: 'Generating Flowchart', time: 'running...', status: 'active' },
  { icon: BarChart3, label: 'Complexity Analysis', time: '', status: 'pending' },
  { icon: FileText, label: 'Generating Report', time: '', status: 'pending' },
];

// ── Flowchart Nodes ──
const flowNodes = [
  { label: 'Start', color: '#10b981' },
  { label: 'n ≤ 1?', color: '#f59e0b' },
  { label: 'Return n', color: '#22d3ee' },
  { label: 'Recurse', color: '#7c3aed' },
  { label: 'End', color: '#ef4444' },
];

// ── Code Rain Canvas ──
const CODE_TOKENS = '{ } ( ) => const let var function if else for while return import export class def fn pub async await = + - * / ; : . ,'.split(' ');

function useCodeRain(canvasRef) {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    const isMobile = window.innerWidth < 768;

    function resize() { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight; }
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
      alpha: 0.02 + Math.random() * 0.03,
      headAlpha: 0.15 + Math.random() * 0.1,
      nextSwap: Math.random() * 200,
      counter: 0,
    }));

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.font = `${isMobile ? 11 : 12}px 'JetBrains Mono', monospace`;

      for (let i = 0; i < drops.length; i++) {
        const d = drops[i];
        // Trail
        ctx.fillStyle = d.color + d.alpha + ')';
        ctx.fillText(d.char, i * colWidth + colWidth / 2, d.y);
        // Head (brighter)
        ctx.fillStyle = d.color + d.headAlpha + ')';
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
        }
      }
      animId = requestAnimationFrame(draw);
    }
    draw();

    return () => { cancelAnimationFrame(animId); window.removeEventListener('resize', resize); };
  }, [canvasRef]);
}

// ── Typing Animation for Code ──
function TypingCode({ lines }) {
  const [visibleLines, setVisibleLines] = useState(0);
  const [activeLine, setActiveLine] = useState(0);

  useEffect(() => {
    if (visibleLines >= lines.length) {
      // Reset after pause
      const timer = setTimeout(() => { setVisibleLines(0); setActiveLine(0); }, 3000);
      return () => clearTimeout(timer);
    }
    const timer = setTimeout(() => {
      setVisibleLines((v) => v + 1);
      setActiveLine(visibleLines);
    }, 200 + Math.random() * 150);
    return () => clearTimeout(timer);
  }, [visibleLines, lines.length]);

  return (
    <div className="font-mono text-[12px] sm:text-[13px] leading-[1.7]">
      {lines.map((line, i) => (
        <div
          key={i}
          className="flex gap-3"
          style={{
            opacity: i < visibleLines ? 1 : 0,
            transition: 'opacity 0.15s ease',
            background: i === activeLine && i < visibleLines ? 'rgba(124,58,237,0.08)' : 'transparent',
            borderLeft: i === activeLine && i < visibleLines ? '2px solid #7c3aed' : '2px solid transparent',
            paddingLeft: '4px',
          }}
        >
          <span className="w-6 text-right select-none" style={{ color: '#334155', fontSize: '11px' }}>
            {i + 1}
          </span>
          <span>
            {line.parts.map((part, j) => (
              <span key={j} style={{ color: part.c || '#94a3b8' }}>{part.text}</span>
            ))}
            {line.parts.length === 0 && '\u00A0'}
          </span>
        </div>
      ))}
      {/* Blinking cursor */}
      <div className="flex gap-3">
        <span className="w-6" />
        <span
          className="inline-block w-[2px] h-[15px] bg-violet-400"
          style={{ animation: 'blinkCursor 0.8s step-end infinite' }}
        />
      </div>
    </div>
  );
}

export default function InteractiveDemo() {
  const codeRainRef = useRef(null);
  useCodeRain(codeRainRef);

  const [activeStep, setActiveStep] = useState(2);
  const [glowNode, setGlowNode] = useState(0);

  // Animate flowchart glow
  useEffect(() => {
    const timer = setInterval(() => {
      setGlowNode((prev) => (prev + 1) % flowNodes.length);
    }, 1200);
    return () => clearInterval(timer);
  }, []);

  return (
    <section id="demo" className="relative overflow-hidden py-24 md:py-32 lg:py-40" style={{ background: '#050508' }}>
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />

      {/* Code rain canvas */}
      <canvas ref={codeRainRef} className="pointer-events-none absolute inset-0 z-0 h-full w-full" />

      {/* Ambient glow */}
      <div className="pointer-events-none absolute inset-0">
        <div
          className="absolute top-[30%] left-[50%] h-[600px] w-[600px] -translate-x-1/2 rounded-full opacity-[0.05] blur-[130px]"
          style={{ background: 'radial-gradient(circle, #7c3aed 0%, transparent 70%)' }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ type: 'spring', stiffness: 80 }}
          className="mb-14 text-center md:mb-20"
        >
          <span className="mb-5 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold uppercase tracking-wider" style={{ borderColor: 'rgba(34,211,238,0.2)', background: 'rgba(34,211,238,0.08)', color: '#67e8f9' }}>
            <Play className="h-3 w-3" /> Live Demo
          </span>
          <h2 className="mb-4 text-3xl font-bold tracking-tight text-slate-100 sm:text-4xl md:text-5xl" style={{ fontFamily: 'Outfit, sans-serif' }}>
            See it in{' '}
            <span className="bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">action</span>
          </h2>
          <p className="mx-auto max-w-2xl text-base text-slate-400 sm:text-lg leading-relaxed">
            Paste any code and watch CodeFlow transform it into visual insights in real time.
          </p>
        </motion.div>

        {/* Demo area */}
        <div className="grid items-start gap-6 md:gap-8 lg:grid-cols-2">
          {/* LEFT — Code editor mockup */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ type: 'spring', stiffness: 80 }}
            className="rounded-2xl overflow-hidden"
            style={{ border: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.02)', backdropFilter: 'blur(12px)' }}
          >
            {/* Title bar */}
            <div className="flex items-center gap-2 px-4 py-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.02)' }}>
              <div className="h-3 w-3 rounded-full" style={{ background: '#ef4444' }} />
              <div className="h-3 w-3 rounded-full" style={{ background: '#eab308' }} />
              <div className="h-3 w-3 rounded-full" style={{ background: '#22c55e' }} />
              <span className="ml-3 font-mono text-xs text-slate-500">fibonacci.py</span>
              <span className="ml-auto text-[10px] px-2 py-0.5 rounded-md" style={{ color: '#64748b', background: 'rgba(255,255,255,0.04)' }}>Python</span>
            </div>

            {/* Code area */}
            <div className="p-5">
              <TypingCode lines={codeLines} />
            </div>

            {/* Status bar */}
            <div className="flex items-center justify-between px-4 py-2" style={{ borderTop: '1px solid rgba(255,255,255,0.04)', background: 'rgba(255,255,255,0.01)' }}>
              <span className="font-mono text-[10px] text-slate-600">Python 3.11 · UTF-8</span>
              <span className="font-mono text-[10px] text-slate-600">Line 11, Col 1</span>
            </div>
          </motion.div>

          {/* RIGHT — Analysis output */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ type: 'spring', stiffness: 80, delay: 0.1 }}
            className="space-y-5"
          >
            {/* Pipeline tracker */}
            <div className="rounded-2xl p-6 overflow-hidden" style={{ border: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.02)', backdropFilter: 'blur(12px)' }}>
              <h3 className="mb-5 text-xs font-semibold uppercase tracking-wider text-slate-500">Transformation Pipeline</h3>
              <div className="space-y-3.5">
                {pipelineSteps.map((step, i) => (
                  <div key={step.label} className="flex items-center gap-3.5">
                    <div
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                      style={{
                        background: step.status === 'active'
                          ? 'linear-gradient(135deg, #7c3aed, #22d3ee)'
                          : step.status === 'complete'
                          ? 'rgba(16,185,129,0.1)'
                          : 'rgba(255,255,255,0.03)',
                        border: `1px solid ${step.status === 'active' ? 'transparent' : step.status === 'complete' ? 'rgba(16,185,129,0.2)' : 'rgba(255,255,255,0.06)'}`,
                        boxShadow: step.status === 'active' ? '0 4px 16px rgba(124,58,237,0.3)' : 'none',
                      }}
                    >
                      {step.status === 'complete' ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      ) : (
                        <step.icon className={`h-4 w-4 ${step.status === 'active' ? 'text-white' : 'text-slate-600'}`} />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className={`text-sm font-medium ${step.status === 'pending' ? 'text-slate-600' : 'text-slate-200'}`}>{step.label}</p>
                    </div>
                    {step.status === 'complete' && <span className="text-[11px] text-emerald-400/70 font-mono">{step.time}</span>}
                    {step.status === 'active' && (
                      <span className="flex items-center gap-1.5 text-[11px] text-violet-400">
                        <span className="h-2 w-2 rounded-full bg-violet-400" style={{ animation: 'pulse 1.5s ease-in-out infinite', boxShadow: '0 0 8px rgba(124,58,237,0.5)' }} />
                        running...
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Mini flowchart */}
            <div className="rounded-2xl p-6 overflow-hidden" style={{ border: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.02)', backdropFilter: 'blur(12px)' }}>
              <h3 className="mb-5 text-xs font-semibold uppercase tracking-wider text-slate-500">Generated Flowchart</h3>
              <div className="flex flex-col items-center gap-1.5">
                {flowNodes.map((node, i) => (
                  <div key={node.label} className="flex flex-col items-center">
                    <div
                      className="flex items-center justify-center rounded-lg px-6 py-2 text-xs font-bold text-white min-w-[110px] text-center transition-all duration-500"
                      style={{
                        background: `${node.color}${glowNode === i ? '' : '80'}`,
                        boxShadow: glowNode === i ? `0 0 20px ${node.color}60, 0 0 40px ${node.color}20` : 'none',
                        transform: glowNode === i ? 'scale(1.05)' : 'scale(1)',
                      }}
                    >
                      {node.label}
                    </div>
                    {i < flowNodes.length - 1 && (
                      <div className="h-5 w-px" style={{ background: glowNode > i ? '#7c3aed' : 'rgba(255,255,255,0.1)', transition: 'background 0.3s' }} />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Complexity badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4, type: 'spring' }}
              className="flex items-center gap-4 rounded-xl px-5 py-4"
              style={{ background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.15)', borderLeft: '3px solid #10b981' }}
            >
              <CheckCircle2 className="h-5 w-5 text-emerald-400 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-lg font-bold text-emerald-300" style={{ fontFamily: 'Outfit, sans-serif' }}>O(2ⁿ) Exponential</span>
                </div>
                <p className="text-xs text-emerald-400/70 text-safe">
                  Detected recursive pattern · Suggestion: use memoization for O(n)
                </p>
              </div>
              <span className="text-xs text-emerald-400 hidden sm:flex items-center gap-1 cursor-pointer hover:underline flex-shrink-0">
                View Full Report <ArrowRight size={12} />
              </span>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
