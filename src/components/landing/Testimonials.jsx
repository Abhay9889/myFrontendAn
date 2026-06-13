import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Quote, ChevronLeft, ChevronRight, Star } from 'lucide-react';

const testimonials = [
  {
    id: 1,
    name: 'Sarah Chen',
    role: 'Senior Engineer',
    company: 'Stripe',
    avatar: 'SC',
    color: 'from-violet-500 to-indigo-500',
    quote:
      'CodeFlow completely changed how our team onboards new engineers. What used to take weeks of code reading now takes hours. The flowchart generation alone is worth 10x the price.',
    stars: 5,
  },
  {
    id: 2,
    name: 'Marcus Rivera',
    role: 'Tech Lead',
    company: 'Vercel',
    avatar: 'MR',
    color: 'from-cyan-500 to-blue-500',
    quote:
      'I use CodeFlow daily to review pull requests. The AI explanations catch edge cases I would have missed, and the complexity analysis has helped us ship 40% faster.',
    stars: 5,
  },
  {
    id: 3,
    name: 'Aria Patel',
    role: 'Full-Stack Developer',
    company: 'Linear',
    avatar: 'AP',
    color: 'from-emerald-500 to-teal-500',
    quote:
      'As someone who contributes to open source, CodeFlow is invaluable. I can understand any unfamiliar codebase in minutes instead of hours. The dependency maps are gorgeous.',
    stars: 5,
  },
  {
    id: 4,
    name: "James O'Connor",
    role: 'CTO',
    company: 'Raycast',
    avatar: 'JO',
    color: 'from-amber-500 to-orange-500',
    quote:
      'We rolled CodeFlow out to our entire engineering org. The security analysis has already caught three critical vulnerabilities before they reached production. Incredible tool.',
    stars: 5,
  },
  {
    id: 5,
    name: 'Yuki Tanaka',
    role: 'Staff Engineer',
    company: 'Figma',
    avatar: 'YT',
    color: 'from-pink-500 to-rose-500',
    quote:
      "The AI Tutor feature is a game-changer for learning. I went from struggling with Rust's borrow checker to confidently writing production code in just two weeks.",
    stars: 5,
  },
];

const slideVariants = {
  enter: (direction) => ({
    x: direction > 0 ? 300 : -300,
    opacity: 0,
    scale: 0.95,
  }),
  center: {
    x: 0,
    opacity: 1,
    scale: 1,
    transition: { type: 'spring', stiffness: 100, damping: 18 },
  },
  exit: (direction) => ({
    x: direction > 0 ? -300 : 300,
    opacity: 0,
    scale: 0.95,
    transition: { type: 'spring', stiffness: 100, damping: 18 },
  }),
};

export default function Testimonials() {
  const [[page, direction], setPage] = useState([0, 0]);
  const [paused, setPaused] = useState(false);

  const index = ((page % testimonials.length) + testimonials.length) % testimonials.length;

  const paginate = useCallback(
    (newDirection) => {
      setPage(([prev]) => [prev + newDirection, newDirection]);
    },
    [],
  );

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => paginate(1), 5000);
    return () => clearInterval(timer);
  }, [paused, paginate]);

  const current = testimonials[index];

  return (
    <section className="relative overflow-hidden bg-[#0a0a0f] py-20 md:py-28 lg:py-36">
      {/* Background */}
      <div className="pointer-events-none absolute inset-0">
        <div
          className="absolute top-[40%] left-[50%] h-[400px] w-[500px] -translate-x-1/2 rounded-full opacity-[0.06] blur-[140px] md:h-[500px] md:w-[700px]"
          style={{ background: 'radial-gradient(circle, #7c3aed 0%, transparent 70%)' }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ type: 'spring', stiffness: 80 }}
          className="mb-10 text-center md:mb-16"
        >
          <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-4 py-1.5 text-xs font-medium text-violet-300">
            Testimonials
          </span>
          <h2 className="mb-3 text-2xl font-bold tracking-tight text-slate-100 sm:text-3xl md:mb-4 md:text-5xl">
            Loved by{' '}
            <span className="bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
              developers
            </span>
          </h2>
          <p className="mx-auto max-w-xl text-sm text-slate-400 sm:text-base md:text-lg">
            Join thousands of engineers who ship better code, faster.
          </p>
        </motion.div>

        {/* Carousel */}
        <div
          className="relative"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          {/* Navigation arrows */}
          <button
            onClick={() => paginate(-1)}
            className="absolute top-1/2 -left-2 z-20 hidden -translate-y-1/2 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03] p-2 text-slate-400 backdrop-blur-sm transition-all hover:border-white/[0.15] hover:text-white md:-left-14 md:flex"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={() => paginate(1)}
            className="absolute top-1/2 -right-2 z-20 hidden -translate-y-1/2 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03] p-2 text-slate-400 backdrop-blur-sm transition-all hover:border-white/[0.15] hover:text-white md:-right-14 md:flex"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          {/* Card with rotating gradient border */}
          <div className="relative min-h-[280px] overflow-hidden sm:min-h-[300px]">
            <AnimatePresence custom={direction} mode="wait">
              <motion.div
                key={page}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                className="absolute inset-0"
              >
                {/* Rotating gradient border wrapper */}
                <div className="rotating-border-wrapper relative rounded-2xl p-[2px]">
                  {/* Spinning gradient pseudo-element */}
                  <div
                    className="absolute inset-0 rounded-2xl animate-spin-slow"
                    style={{
                      background: 'conic-gradient(from 0deg, #7c3aed, #22d3ee, transparent, transparent, #7c3aed)',
                      opacity: 0.6,
                    }}
                  />
                  {/* Inner card content */}
                  <div className="relative rounded-2xl border border-white/[0.04] bg-[#0a0a0f] p-6 sm:p-8 md:p-12">
                    {/* Quote icon */}
                    <Quote className="mb-4 h-8 w-8 text-violet-500/30 sm:mb-6 sm:h-10 sm:w-10" />

                    {/* Stars */}
                    <div className="mb-4 flex gap-1 sm:mb-6">
                      {Array.from({ length: current.stars }).map((_, i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400 sm:h-4 sm:w-4" />
                      ))}
                    </div>

                    {/* Quote text */}
                    <p className="mb-6 text-sm leading-relaxed text-slate-300 italic sm:mb-8 sm:text-lg md:text-xl">
                      &ldquo;{current.quote}&rdquo;
                    </p>

                    {/* Author */}
                    <div className="flex items-center gap-3 sm:gap-4">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br ${current.color} text-xs font-bold text-white shadow-lg sm:h-12 sm:w-12 sm:text-sm`}
                      >
                        {current.avatar}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-100 sm:text-base">{current.name}</p>
                        <p className="text-xs text-slate-400 sm:text-sm">
                          {current.role} at {current.company}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Dot indicators */}
          <div className="mt-6 flex justify-center gap-2 sm:mt-8">
            {testimonials.map((_, i) => (
              <button
                key={i}
                onClick={() => setPage([i, i > index ? 1 : -1])}
                className={`h-2 rounded-full transition-all duration-300 ${
                  i === index
                    ? 'w-8 bg-gradient-to-r from-violet-500 to-cyan-400'
                    : 'w-2 bg-white/10 hover:bg-white/20'
                }`}
              />
            ))}
          </div>

          {/* Mobile swipe hint */}
          <div className="mt-4 flex justify-center gap-3 md:hidden">
            <button
              onClick={() => paginate(-1)}
              className="rounded-full border border-white/[0.08] bg-white/[0.03] p-2 text-slate-400 transition-all hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={() => paginate(1)}
              className="rounded-full border border-white/[0.08] bg-white/[0.03] p-2 text-slate-400 transition-all hover:text-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
