import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Quote, ChevronLeft, ChevronRight, Star } from 'lucide-react';

const testimonials = [
  {
    id: 1, name: 'Sarah Chen', role: 'Senior Engineer', company: 'Stripe', avatar: 'SC',
    color: '#7c3aed',
    quote: 'CodeFlow completely changed how our team onboards new engineers. What used to take weeks of code reading now takes hours. The flowchart generation alone is worth 10x the price.',
    stars: 5,
  },
  {
    id: 2, name: 'Marcus Rivera', role: 'Tech Lead', company: 'Vercel', avatar: 'MR',
    color: '#22d3ee',
    quote: 'I use CodeFlow daily to review pull requests. The AI explanations catch edge cases I would have missed, and the complexity analysis has helped us ship 40% faster.',
    stars: 5,
  },
  {
    id: 3, name: 'Aria Patel', role: 'Full-Stack Developer', company: 'Linear', avatar: 'AP',
    color: '#10b981',
    quote: 'As someone who contributes to open source, CodeFlow is invaluable. I can understand any unfamiliar codebase in minutes instead of hours. The dependency maps are gorgeous.',
    stars: 5,
  },
  {
    id: 4, name: "James O'Connor", role: 'CTO', company: 'Raycast', avatar: 'JO',
    color: '#f59e0b',
    quote: 'We rolled CodeFlow out to our entire engineering org. The security analysis has already caught three critical vulnerabilities before they reached production.',
    stars: 5,
  },
  {
    id: 5, name: 'Yuki Tanaka', role: 'Staff Engineer', company: 'Figma', avatar: 'YT',
    color: '#ec4899',
    quote: "The AI Tutor feature is a game-changer for learning. I went from struggling with Rust's borrow checker to confidently writing production code in just two weeks.",
    stars: 5,
  },
];

const slideVariants = {
  enter: (direction) => ({ x: direction > 0 ? 280 : -280, opacity: 0, scale: 0.96 }),
  center: { x: 0, opacity: 1, scale: 1, transition: { type: 'spring', stiffness: 100, damping: 20 } },
  exit: (direction) => ({ x: direction > 0 ? -280 : 280, opacity: 0, scale: 0.96, transition: { type: 'spring', stiffness: 100, damping: 20 } }),
};

export default function Testimonials() {
  const [[page, direction], setPage] = useState([0, 0]);
  const [paused, setPaused] = useState(false);

  const index = ((page % testimonials.length) + testimonials.length) % testimonials.length;

  const paginate = useCallback((newDirection) => {
    setPage(([prev]) => [prev + newDirection, newDirection]);
  }, []);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => paginate(1), 5000);
    return () => clearInterval(timer);
  }, [paused, paginate]);

  const current = testimonials[index];

  return (
    <section className="relative overflow-hidden py-24 md:py-32 lg:py-40" style={{ background: '#050508' }}>
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />

      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-[40%] left-[50%] h-[500px] w-[700px] -translate-x-1/2 rounded-full opacity-[0.05] blur-[140px]"
          style={{ background: 'radial-gradient(circle, #7c3aed 0%, transparent 70%)' }} />
      </div>

      <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ type: 'spring', stiffness: 80 }}
          className="mb-14 text-center md:mb-20"
        >
          <span className="mb-5 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold uppercase tracking-wider"
            style={{ borderColor: 'rgba(124,58,237,0.2)', background: 'rgba(124,58,237,0.08)', color: '#c4b5fd' }}>
            Testimonials
          </span>
          <h2 className="mb-4 text-3xl font-bold tracking-tight text-slate-100 sm:text-4xl md:text-5xl" style={{ fontFamily: 'Outfit, sans-serif' }}>
            Loved by{' '}
            <span className="bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">developers</span>
          </h2>
          <p className="mx-auto max-w-xl text-base text-slate-400 sm:text-lg">
            Join thousands of engineers who ship better code, faster.
          </p>
        </motion.div>

        {/* Carousel */}
        <div className="relative" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          <button onClick={() => paginate(-1)}
            className="absolute top-1/2 z-20 -translate-y-1/2 hidden md:flex items-center justify-center rounded-full p-3 text-slate-400 transition-all hover:text-white"
            style={{ left: '-52px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', backdropFilter: 'blur(8px)' }}>
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button onClick={() => paginate(1)}
            className="absolute top-1/2 z-20 -translate-y-1/2 hidden md:flex items-center justify-center rounded-full p-3 text-slate-400 transition-all hover:text-white"
            style={{ right: '-52px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', backdropFilter: 'blur(8px)' }}>
            <ChevronRight className="h-5 w-5" />
          </button>

          <div className="relative overflow-hidden">
            <AnimatePresence custom={direction} mode="wait">
              <motion.div key={page} custom={direction} variants={slideVariants} initial="enter" animate="center" exit="exit" className="w-full">
                <div className="relative rounded-2xl p-[1.5px] overflow-hidden">
                  <div className="absolute inset-0 rounded-2xl" style={{ background: 'conic-gradient(from 0deg, #7c3aed, #22d3ee, transparent, transparent, #7c3aed)', opacity: 0.4, animation: 'spin-slow 6s linear infinite' }} />
                  <div className="relative rounded-2xl p-6 sm:p-8 md:p-10 overflow-hidden" style={{ background: '#0a0a12', border: '1px solid rgba(255,255,255,0.04)' }}>
                    <Quote className="mb-4 h-8 w-8 sm:h-9 sm:w-9" style={{ color: `${current.color}40` }} />
                    <div className="mb-4 flex gap-1">
                      {Array.from({ length: current.stars }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <p className="mb-6 text-sm leading-relaxed text-slate-300 italic sm:text-base md:text-lg text-safe">
                      &ldquo;{current.quote}&rdquo;
                    </p>
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full text-sm font-bold text-white shadow-lg flex-shrink-0"
                        style={{ background: current.color, boxShadow: `0 4px 16px ${current.color}40` }}>
                        {current.avatar}
                      </div>
                      <div>
                        <p className="text-base font-semibold text-slate-100">{current.name}</p>
                        <p className="text-sm text-slate-400">{current.role} at <span className="text-slate-300">{current.company}</span></p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Dot indicators */}
          <div className="mt-8 flex justify-center gap-2">
            {testimonials.map((_, i) => (
              <button key={i} onClick={() => setPage([i, i > index ? 1 : -1])}
                className="h-2 rounded-full transition-all duration-300"
                style={{
                  width: i === index ? '32px' : '8px',
                  background: i === index ? 'linear-gradient(90deg, #7c3aed, #22d3ee)' : 'rgba(255,255,255,0.1)',
                }} />
            ))}
          </div>

          {/* Mobile navigation */}
          <div className="mt-5 flex justify-center gap-3 md:hidden">
            <button onClick={() => paginate(-1)}
              className="rounded-full p-2.5 text-slate-400 transition-all hover:text-white"
              style={{ border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.04)' }}>
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button onClick={() => paginate(1)}
              className="rounded-full p-2.5 text-slate-400 transition-all hover:text-white"
              style={{ border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.04)' }}>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
