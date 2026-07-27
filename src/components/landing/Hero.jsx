import { useState, useEffect, useRef, useCallback, Suspense, lazy, memo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, Menu, X, Users, Clock, ArrowUpRight, Code2 } from 'lucide-react';
import AnimatedTrishul from '../common/AnimatedTrishul.jsx';

// ── Constants ──
const CYCLE_WORDS = ['Understand', 'Visualize', 'Debug', 'Analyze', 'Optimize'];
const STATIC_SUFFIX = ' Any';
const SECOND_LINE = 'Code Instantly';

const navLinks = [
  { label: 'Features', href: '#features' },
  { label: 'Demo', href: '#demo' },
  { label: 'Insights', href: '#insights' },
];

const floatingSnippets = [
  { code: 'const analyze = (ast) => {', x: '6%', y: '22%', delay: 2000, rotate: -6 },
  { code: 'fn traverse(&self) -> Node', x: '80%', y: '28%', delay: 2100, rotate: 4 },
  { code: 'def optimize(graph):', x: '4%', y: '60%', delay: 2200, rotate: 3 },
  { code: 'graph.toFlowchart()', x: '82%', y: '68%', delay: 2300, rotate: -4 },
  { code: 'import { parse } from "ast"', x: '3%', y: '42%', delay: 2050, rotate: -2 },
  { code: 'complexity: O(n log n)', x: '85%', y: '48%', delay: 2150, rotate: 5 },
];

const stats = [
  { icon: Users, value: 10, suffix: 'K+', label: 'Developers' },
  { icon: Code2, value: 50, suffix: 'M+', label: 'Lines Analyzed' },
  { icon: Clock, value: 99.9, suffix: '%', label: 'Uptime', decimals: 1 },
];

// ── Animated Counter ──
const AnimatedCounter = memo(function AnimatedCounter({ value, suffix = '', decimals = 0, duration = 2000 }) {
  const [count, setCount] = useState(0);
  const [hasAnimated, setHasAnimated] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated) {
          setHasAnimated(true);
          const start = performance.now();
          function animate(now) {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(eased * value);
            if (progress < 1) requestAnimationFrame(animate);
          }
          requestAnimationFrame(animate);
        }
      },
      { threshold: 0.5 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [value, duration, hasAnimated]);

  return (
    <span ref={ref}>
      {decimals > 0 ? count.toFixed(decimals) : Math.floor(count)}
      {suffix}
    </span>
  );
});

// ── Word Cycler (blur transitions) ──
function WordCycler({ words }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % words.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [words.length]);

  return (
    <span className="inline-block relative min-w-[140px] sm:min-w-[200px] md:min-w-[260px]">
      <AnimatePresence mode="wait">
        <motion.span
          key={words[index]}
          initial={{ opacity: 0, y: 8, filter: 'blur(8px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -8, filter: 'blur(8px)' }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="inline-block"
          style={{
            background: 'linear-gradient(90deg, #a78bfa, #22d3ee, #a78bfa)',
            backgroundSize: '200% 100%',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            animation: 'gradientShift 3s ease infinite',
          }}
        >
          {words[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

// ── Floating Code Snippet ──
const FloatingSnippet = memo(function FloatingSnippet({ snippet, visible }) {
  const ref = useRef(null);
  const timeRef = useRef(Math.random() * 1000);

  useEffect(() => {
    if (!visible || !ref.current) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let mouseX = -9999, mouseY = -9999;
    const handleMouse = (e) => { mouseX = e.clientX; mouseY = e.clientY; };
    window.addEventListener('mousemove', handleMouse, { passive: true });

    let animId;
    const animate = () => {
      timeRef.current += 1;
      const t = timeRef.current;

      // Lissajous drift
      const driftX = Math.sin(t * 0.0008 + snippet.delay * 0.001) * 25;
      const driftY = Math.cos(t * 0.0012 + snippet.delay * 0.001) * 18;

      // Mouse repel
      const el = ref.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = cx - mouseX;
        const dy = cy - mouseY;
        const dist = Math.sqrt(dx * dx + dy * dy);

        let repelX = 0, repelY = 0;
        if (dist < 120 && dist > 0) {
          const force = (120 - dist) / 120 * 30;
          repelX = (dx / dist) * force;
          repelY = (dy / dist) * force;
        }

        el.style.transform = `translate(${driftX + repelX}px, ${driftY + repelY}px) rotate(${snippet.rotate}deg)`;
      }

      animId = requestAnimationFrame(animate);
    };
    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', handleMouse);
    };
  }, [visible, snippet]);

  return (
    <div
      ref={ref}
      className="absolute z-0 pointer-events-none hidden xl:block"
      style={{
        left: snippet.x,
        top: snippet.y,
        opacity: visible ? 1 : 0,
        transition: 'opacity 0.8s ease',
        willChange: 'transform',
      }}
    >
      <div
        className="rounded-lg px-4 py-2 font-mono text-xs shadow-xl"
        style={{
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.06)',
          backdropFilter: 'blur(12px)',
          color: '#64748b',
        }}
      >
        {snippet.code.split(/(\b(?:const|fn|def|import|from)\b|=>|->|\(|\)|{|}|"[^"]*")/).map((part, i) => {
          if (/^(const|fn|def|import|from)$/.test(part)) return <span key={i} style={{ color: '#c084fc' }}>{part}</span>;
          if (/^["']/.test(part)) return <span key={i} style={{ color: '#22d3ee' }}>{part}</span>;
          if (/^(=>|->)$/.test(part)) return <span key={i} style={{ color: '#a78bfa' }}>{part}</span>;
          return <span key={i}>{part}</span>;
        })}
      </div>
    </div>
  );
});

// ── Live Counter Badge ──
function LiveBadge({ visible }) {
  const [linesCount, setLinesCount] = useState(2847391);

  useEffect(() => {
    if (!visible) return;
    const interval = setInterval(() => {
      setLinesCount((prev) => prev + Math.floor(Math.random() * 3) + 1);
    }, 3500);
    return () => clearInterval(interval);
  }, [visible]);

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={visible ? { opacity: 1, y: 0 } : {}}
      transition={{ delay: 0.1, type: 'spring', stiffness: 100 }}
    >
      <span
        className="inline-flex items-center gap-3 px-5 py-2 rounded-full text-xs font-semibold"
        style={{
          background: 'rgba(124,58,237,0.08)',
          border: '1px solid rgba(124,58,237,0.2)',
          color: '#c4b5fd',
          letterSpacing: '0.03em',
        }}
      >
        {/* Pulse rings */}
        <span className="relative flex h-2.5 w-2.5">
          <span
            className="absolute inset-0 rounded-full bg-emerald-400"
            style={{ animation: 'ping 2s cubic-bezier(0, 0, 0.2, 1) infinite' }}
          />
          <span
            className="absolute inset-[-3px] rounded-full border border-emerald-400/30"
            style={{ animation: 'ping 2s cubic-bezier(0, 0, 0.2, 1) infinite', animationDelay: '0.5s' }}
          />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
        </span>
        Code analysis workspace
        <span className="text-slate-500 hidden sm:inline">
          · {linesCount.toLocaleString()} lines today
        </span>
      </span>
    </motion.div>
  );
}

// ── Main Hero Component ──
export default function Hero() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [entryPhase, setEntryPhase] = useState(0); // 0=hidden, 1-10=stages

  // ── Orchestrated entry sequence ──
  useEffect(() => {
    const timers = [];
    const schedule = (ms, phase) => {
      timers.push(setTimeout(() => setEntryPhase(phase), ms));
    };

    schedule(200, 1);   // Grid materializes
    schedule(400, 2);   // Nebula fades in
    schedule(600, 3);   // Stars spawn
    schedule(800, 4);   // Badge slides in
    schedule(1000, 5);  // Headline
    schedule(1400, 6);  // Subheadline
    schedule(1600, 7);  // CTA buttons
    schedule(1800, 8);  // Stats
    schedule(2000, 9);  // Floating snippets
    schedule(2200, 10); // Complete

    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <section
      className="relative min-h-screen overflow-hidden"
      style={{ background: '#050508' }}
    >
      {/* ─── FIXED NAVIGATION ─── */}
      <motion.nav
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, type: 'spring', stiffness: 100 }}
        className="fixed top-0 left-0 right-0 z-50"
        style={{
          background: 'rgba(5,5,8,0.80)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
        }}
      >
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px', height: '64px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
            <AnimatedTrishul size={34} />
            <span style={{ fontSize: '18px', fontWeight: 700, color: '#f1f5f9', letterSpacing: '-0.02em', fontFamily: 'Outfit, sans-serif' }}>
              Code<span style={{ background: 'linear-gradient(90deg, #a78bfa, #22d3ee)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Flow</span>
            </span>
          </Link>

          <div className="hidden md:flex" style={{ gap: '36px', alignItems: 'center' }}>
            {navLinks.map((link) => (
              <a key={link.label} href={link.href}
                style={{ fontSize: '14px', fontWeight: 500, color: '#94a3b8', textDecoration: 'none', transition: 'color 0.2s' }}
                onMouseEnter={(e) => e.target.style.color = '#f1f5f9'}
                onMouseLeave={(e) => e.target.style.color = '#94a3b8'}
              >{link.label}</a>
            ))}
          </div>

          <div className="hidden md:flex" style={{ gap: '12px', alignItems: 'center' }}>
            <Link to="/auth" style={{ fontSize: '14px', fontWeight: 500, color: '#94a3b8', textDecoration: 'none', padding: '8px 16px', borderRadius: '10px', transition: 'all 0.2s' }}
              onMouseEnter={(e) => e.currentTarget.style.color = '#f1f5f9'}
              onMouseLeave={(e) => e.currentTarget.style.color = '#94a3b8'}
            >Sign In</Link>
            <Link to="/auth" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '14px', fontWeight: 600, color: 'white', background: 'linear-gradient(135deg, #7c3aed, #22d3ee)', padding: '9px 20px', borderRadius: '10px', textDecoration: 'none', boxShadow: '0 4px 20px rgba(124,58,237,0.3)', transition: 'all 0.3s' }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 8px 28px rgba(124,58,237,0.4)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(124,58,237,0.3)'; }}
            >
              Get Started <ArrowUpRight size={14} />
            </Link>
          </div>

          <button
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '10px', color: '#94a3b8', cursor: 'pointer', padding: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              style={{ overflow: 'hidden', background: 'rgba(5,5,8,0.97)', borderTop: '1px solid rgba(255,255,255,0.06)', backdropFilter: 'blur(24px)' }}
            >
              <div style={{ padding: '16px 24px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {navLinks.map((link) => (
                  <a key={link.label} href={link.href} onClick={() => setMobileMenuOpen(false)}
                    style={{ fontSize: '15px', fontWeight: 500, color: '#94a3b8', textDecoration: 'none', padding: '10px 12px', borderRadius: '10px', transition: 'all 0.2s' }}
                  >{link.label}</a>
                ))}
                <div style={{ height: '1px', background: 'rgba(255,255,255,0.06)', margin: '8px 0' }} />
                <Link to="/auth" onClick={() => setMobileMenuOpen(false)} style={{ fontSize: '15px', color: '#94a3b8', textDecoration: 'none', padding: '10px 12px', borderRadius: '10px' }}>Sign In</Link>
                <Link to="/auth" onClick={() => setMobileMenuOpen(false)} style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px', fontSize: '15px', fontWeight: 600, color: 'white', background: 'linear-gradient(135deg, #7c3aed, #22d3ee)', padding: '12px', borderRadius: '10px', textDecoration: 'none', marginTop: '4px' }}>
                  Get Started <ArrowUpRight size={14} />
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>

      {/* ── Floating Code Snippets ── */}
      {floatingSnippets.map((snippet, i) => (
        <FloatingSnippet key={i} snippet={snippet} visible={entryPhase >= 9} />
      ))}

      {/* ─── HERO CONTENT ─── */}
      <div style={{ position: 'relative', zIndex: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', maxWidth: '960px', margin: '0 auto', padding: '160px 24px 100px' }}>

        {/* Badge */}
        <LiveBadge visible={entryPhase >= 4} />

        {/* Headline with word cycler */}
        <motion.h1
          initial={{ opacity: 0 }}
          animate={entryPhase >= 5 ? { opacity: 1 } : {}}
          transition={{ duration: 0.5 }}
          style={{
            marginTop: '32px',
            fontSize: 'clamp(2.8rem, 7vw, 4.8rem)',
            fontWeight: 900,
            lineHeight: 1.08,
            letterSpacing: '-0.03em',
            textAlign: 'center',
            width: '100%',
            fontFamily: 'Outfit, sans-serif',
          }}
        >
          <WordCycler words={CYCLE_WORDS} />
          <span style={{
            background: 'linear-gradient(135deg, #e2e8f0 0%, #ffffff 50%, #cbd5e1 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}>
            {STATIC_SUFFIX}
          </span>
          {/* Cursor */}
          <span
            style={{
              display: 'inline-block',
              width: '3px',
              height: '0.75em',
              background: '#22d3ee',
              borderRadius: '4px',
              marginLeft: '6px',
              verticalAlign: 'middle',
              animation: 'blinkCursor 0.7s step-end infinite',
            }}
          />
          <br />
          <span style={{
            background: 'linear-gradient(135deg, #e2e8f0 0%, #ffffff 50%, #cbd5e1 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}>
            {SECOND_LINE}
          </span>
        </motion.h1>

        {/* Subheadline */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={entryPhase >= 6 ? { opacity: 1, y: 0 } : {}}
          transition={{ type: 'spring', stiffness: 100 }}
          style={{ marginTop: '28px', maxWidth: '640px', fontSize: 'clamp(1rem, 2vw, 1.2rem)', lineHeight: 1.75, color: '#94a3b8', textAlign: 'center' }}
          className="text-safe"
        >
          Transform complex codebases into visual, interactive experiences.
          AI-powered explanations, flowcharts, and deep analysis — all in seconds.
        </motion.p>

        {/* CTA buttons */}
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={entryPhase >= 7 ? { opacity: 1, scale: 1 } : {}}
          transition={{ type: 'spring', stiffness: 120, damping: 14 }}
          style={{ marginTop: '44px', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '14px' }}
        >
          <Link
            to="/dashboard"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '14px 32px', borderRadius: '14px', background: 'linear-gradient(135deg, #7c3aed, #22d3ee)', color: 'white', fontSize: '16px', fontWeight: 600, textDecoration: 'none', boxShadow: '0 8px 30px rgba(124,58,237,0.3)', transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)' }}
            onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 40px rgba(124,58,237,0.45)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 8px 30px rgba(124,58,237,0.3)'; }}
          >
            Start Analyzing <ChevronRight size={16} />
          </Link>
          <a
            href="#demo"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', padding: '14px 32px', borderRadius: '14px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', color: '#cbd5e1', fontSize: '16px', fontWeight: 600, textDecoration: 'none', backdropFilter: 'blur(8px)', transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)' }}
            onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.18)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; }}
          >
            <div style={{ width: '26px', height: '26px', borderRadius: '50%', background: 'rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(255,255,255,0.12)' }}>
              <div style={{ width: 0, height: 0, borderTop: '5px solid transparent', borderBottom: '5px solid transparent', borderLeft: '8px solid white', marginLeft: '2px' }} />
            </div>
            Watch Demo
          </a>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={entryPhase >= 8 ? { opacity: 1, y: 0 } : {}}
          transition={{ type: 'spring', stiffness: 100 }}
          style={{ marginTop: '72px', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0', width: '100%', maxWidth: '480px', borderRadius: '20px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.02)' }}
        >
          {stats.map((stat, idx) => (
            <div key={stat.label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', padding: '20px 12px', borderRight: idx < 2 ? '1px solid rgba(255,255,255,0.06)' : 'none' }}>
              <stat.icon style={{ width: '16px', height: '16px', color: '#a78bfa', marginBottom: '2px' }} />
              <span style={{ fontSize: 'clamp(1.4rem, 3vw, 1.8rem)', fontWeight: 800, color: '#f1f5f9', letterSpacing: '-0.02em', fontFamily: 'Outfit, sans-serif' }}>
                <AnimatedCounter value={stat.value} suffix={stat.suffix} decimals={stat.decimals || 0} />
              </span>
              <span style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 500 }}>{stat.label}</span>
            </div>
          ))}
        </motion.div>

        {/* Trusted by */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={entryPhase >= 10 ? { opacity: 1 } : {}}
          transition={{ delay: 0.2 }}
          style={{ marginTop: '40px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}
        >
          <span style={{ fontSize: '11px', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600 }}>Trusted by engineers at</span>
          <div style={{ display: 'flex', gap: '28px', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
            {['Stripe', 'Vercel', 'Linear', 'Figma', 'Raycast'].map(company => (
              <span key={company} style={{ fontSize: '13px', fontWeight: 600, color: '#334155', letterSpacing: '0.02em' }}>{company}</span>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Bottom gradient fade */}
      <div className="pointer-events-none absolute right-0 bottom-0 left-0" style={{ height: '140px', background: 'linear-gradient(to top, #050508, transparent)' }} />
    </section>
  );
}
