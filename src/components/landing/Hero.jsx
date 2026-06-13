import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Code2, ChevronRight, Menu, X, Users, Clock } from 'lucide-react';
import AnimatedTrishul from '../common/AnimatedTrishul.jsx';

// ── Typewriter phrases ──
const CYCLE_WORDS = ['Understand', 'Visualize', 'Debug', 'Analyze'];
const STATIC_SUFFIX = ' Any';
const SECOND_LINE = 'Code Instantly';

// ── Floating code snippets ──
const floatingSnippets = [
  { code: 'const analyze = (ast) => {', top: '20%', left: '6%', delay: 0, rotate: -6 },
  { code: 'fn traverse(&self) -> Node', top: '28%', right: '5%', delay: 0.5, rotate: 4 },
  { code: 'def optimize(graph):', top: '65%', left: '4%', delay: 1.0, rotate: 3 },
  { code: 'graph.toFlowchart()', top: '72%', right: '6%', delay: 1.5, rotate: -4 },
  { code: 'import { parse } from "ast"', top: '42%', left: '2%', delay: 0.8, rotate: -2 },
  { code: 'complexity: O(n log n)', top: '50%', right: '3%', delay: 1.2, rotate: 5 },
];

const stats = [
  { icon: Users, value: 10, suffix: 'K+', label: 'Developers', delay: 0.6 },
  { icon: Code2, value: 50, suffix: 'M+', label: 'Lines Analyzed', delay: 0.7 },
  { icon: Clock, value: 99.9, suffix: '%', label: 'Uptime', delay: 0.8, decimals: 1 },
];

const navLinks = [
  { label: 'Features', href: '#features' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'About', href: '#pricing' },
];

// ── Particle Canvas Hook ──
function useParticleCanvas(canvasRef) {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    let mouse = { x: -9999, y: -9999 };
    const isMobile = window.innerWidth < 768;
    const PARTICLE_COUNT = isMobile ? 30 : 70;
    const CONNECT_DIST = 120;

    function resize() {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    const colors = ['rgba(124,58,237,', 'rgba(34,211,238,', 'rgba(255,255,255,'];
    const particles = Array.from({ length: PARTICLE_COUNT }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r: Math.random() * 1.5 + 0.5,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: Math.random() * 0.5 + 0.3,
    }));

    function handleMouse(e) {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    }
    if (!isMobile) {
      canvas.parentElement.addEventListener('mousemove', handleMouse);
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;
        if (!isMobile) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 150 && dist > 0) {
            const force = (150 - dist) / 150 * 0.8;
            p.x += (dx / dist) * force;
            p.y += (dy / dist) * force;
          }
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color + p.alpha + ')';
        ctx.fill();
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const ddx = p.x - q.x;
          const ddy = p.y - q.y;
          const d = Math.sqrt(ddx * ddx + ddy * ddy);
          if (d < CONNECT_DIST) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(124,58,237,${0.08 * (1 - d / CONNECT_DIST)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }
      animId = requestAnimationFrame(draw);
    }
    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      if (!isMobile) canvas.parentElement?.removeEventListener('mousemove', handleMouse);
    };
  }, [canvasRef]);
}

// ── Typewriter Hook ──
function useTypewriter(words, typingSpeed = 80, deletingSpeed = 40, pauseDuration = 2000) {
  const [text, setText] = useState('');
  const [wordIndex, setWordIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const currentWord = words[wordIndex];
    const timeout = setTimeout(() => {
      if (!isDeleting) {
        setText(currentWord.substring(0, text.length + 1));
        if (text === currentWord) {
          setTimeout(() => setIsDeleting(true), pauseDuration);
          return;
        }
      } else {
        setText(currentWord.substring(0, text.length - 1));
        if (text === '') {
          setIsDeleting(false);
          setWordIndex((prev) => (prev + 1) % words.length);
        }
      }
    }, isDeleting ? deletingSpeed : typingSpeed);
    return () => clearTimeout(timeout);
  }, [text, wordIndex, isDeleting, words, typingSpeed, deletingSpeed, pauseDuration]);

  return text;
}

// ── Animated Counter ──
function AnimatedCounter({ value, suffix = '', decimals = 0, duration = 2000 }) {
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
}

export default function Hero() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const canvasRef = useRef(null);
  const typedWord = useTypewriter(CYCLE_WORDS);

  useParticleCanvas(canvasRef);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <section className="relative min-h-screen overflow-hidden" style={{ background: '#0a0a0f' }}>
      {/* Particle Canvas */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 z-0"
        style={{ width: '100%', height: '100%' }}
      />

      {/* Ambient gradient blobs */}
      <div className="pointer-events-none absolute inset-0">
        <div
          className="absolute rounded-full blur-[120px]"
          style={{ top: '-20%', left: '20%', width: '600px', height: '600px', background: 'radial-gradient(circle, #7c3aed 0%, transparent 70%)', opacity: 0.15 }}
        />
        <div
          className="absolute rounded-full blur-[100px]"
          style={{ top: '10%', right: '10%', width: '400px', height: '400px', background: 'radial-gradient(circle, #22d3ee 0%, transparent 70%)', opacity: 0.1 }}
        />
        <div
          className="absolute rounded-full blur-[130px]"
          style={{ bottom: '-10%', left: '40%', width: '500px', height: '500px', background: 'radial-gradient(circle, #8b5cf6 0%, transparent 70%)', opacity: 0.1 }}
        />
      </div>

      {/* Grid overlay */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
          opacity: 0.03,
        }}
      />

      {/* Floating code snippets — desktop only */}
      {floatingSnippets.map((snippet, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: snippet.delay + 0.8, duration: 0.8, type: 'spring' }}
          className="animate-float pointer-events-none absolute z-0 hidden lg:block"
          style={{ top: snippet.top, left: snippet.left, right: snippet.right, transform: `rotate(${snippet.rotate}deg)`, animationDelay: `${snippet.delay}s` }}
        >
          <div className="rounded-lg border border-white/[0.06] bg-white/[0.03] px-4 py-2 font-mono text-xs text-slate-500 shadow-lg backdrop-blur-sm">
            {snippet.code}
          </div>
        </motion.div>
      ))}

      {/* ─── FIXED NAVIGATION ─── */}
      <motion.nav
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, type: 'spring', stiffness: 100 }}
        className="fixed top-0 left-0 right-0 z-50"
        style={{
          background: scrolled ? 'rgba(10,10,15,0.92)' : 'rgba(10,10,15,0.75)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          transition: 'background 0.4s ease',
        }}
      >
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {/* Logo */}
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
            <AnimatedTrishul size={36} />
            <span style={{ fontSize: '18px', fontWeight: 700, color: '#f1f5f9' }}>
              Code<span style={{ background: 'linear-gradient(90deg, #a78bfa, #22d3ee)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Flow</span>
            </span>
          </Link>

          {/* Desktop nav links */}
          <div className="hidden md:flex" style={{ gap: '32px', alignItems: 'center' }}>
            {navLinks.map((link) => (
              <a key={link.label} href={link.href} style={{ fontSize: '14px', fontWeight: 500, color: '#94a3b8', textDecoration: 'none', transition: 'color 0.2s' }}
                onMouseEnter={(e) => e.target.style.color = '#f1f5f9'}
                onMouseLeave={(e) => e.target.style.color = '#94a3b8'}
              >{link.label}</a>
            ))}
          </div>

          {/* Desktop CTA */}
          <div className="hidden md:flex" style={{ gap: '16px', alignItems: 'center' }}>
            <Link to="/auth" style={{ fontSize: '14px', fontWeight: 500, color: '#94a3b8', textDecoration: 'none' }}>Sign In</Link>
            <Link to="/auth" style={{ fontSize: '14px', fontWeight: 600, color: 'white', background: 'linear-gradient(90deg, #7c3aed, #22d3ee)', padding: '10px 20px', borderRadius: '10px', textDecoration: 'none', boxShadow: '0 4px 20px rgba(124,58,237,0.3)' }}>
              Get Started
            </Link>
          </div>

          {/* Mobile menu button */}
          <button className="md:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </motion.nav>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed left-0 right-0 z-[60] md:hidden"
          style={{ top: '64px', background: 'rgba(8,8,12,0.98)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)', borderBottom: '1px solid rgba(255,255,255,0.08)', padding: '20px 24px', boxShadow: '0 8px 32px rgba(0,0,0,0.5)' }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {navLinks.map((link) => (
              <a key={link.label} href={link.href} onClick={() => setMobileMenuOpen(false)}
                style={{ fontSize: '14px', fontWeight: 500, color: '#94a3b8', textDecoration: 'none' }}
              >{link.label}</a>
            ))}
            <hr style={{ border: 'none', borderTop: '1px solid rgba(255,255,255,0.06)' }} />
            <Link to="/auth" style={{ fontSize: '14px', color: '#94a3b8', textDecoration: 'none' }}>Sign In</Link>
            <Link to="/auth" style={{ fontSize: '14px', fontWeight: 600, color: 'white', background: 'linear-gradient(90deg, #7c3aed, #22d3ee)', padding: '10px 20px', borderRadius: '10px', textDecoration: 'none', textAlign: 'center' }}>
              Get Started
            </Link>
          </div>
        </motion.div>
      )}

      {/* ─── HERO CONTENT ─── */}
      <div className="relative z-10 mx-auto max-w-5xl" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '160px 24px 80px' }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 100 }}
          style={{ width: '100%', maxWidth: '780px', position: 'relative' }}
        >
          {/* Laptop Frame */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(30,30,40,0.95), rgba(20,20,30,0.98))',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '16px 16px 0 0',
            padding: '12px 16px 0',
            boxShadow: '0 20px 80px rgba(0,0,0,0.5), 0 0 60px rgba(124,58,237,0.08)',
          }}>
            {/* Browser dots */}
            <div style={{ display: 'flex', gap: '6px', marginBottom: '12px' }}>
              <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#ff5f57' }} />
              <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#febc2e' }} />
              <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#28c840' }} />
              <div style={{ flex: 1, height: '10px', marginLeft: '8px', borderRadius: '6px', background: 'rgba(255,255,255,0.04)', display: 'flex', alignItems: 'center', paddingLeft: '8px' }}>
                <span style={{ fontSize: '7px', color: '#475569', fontFamily: 'monospace' }}>codeflow.ai/analyze</span>
              </div>
            </div>
            {/* Screen content */}
            <div style={{
              background: 'rgba(10,10,15,0.9)',
              borderRadius: '8px 8px 0 0',
              padding: 'clamp(24px, 4vw, 48px) clamp(16px, 3vw, 32px)',
              textAlign: 'center',
              minHeight: '180px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <h1 style={{ fontSize: 'clamp(1.8rem, 4.5vw, 3.5rem)', fontWeight: 800, lineHeight: 1.1, letterSpacing: '-0.02em' }}>
                <span style={{ background: 'linear-gradient(90deg, #a78bfa, #ffffff, #22d3ee)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                  {typedWord}{STATIC_SUFFIX}
                </span>
                <span style={{ display: 'inline-block', width: '3px', height: '0.85em', background: '#a78bfa', borderRadius: '4px', marginLeft: '4px', verticalAlign: 'middle', animation: 'pulse 1s infinite' }} />
                <br />
                <span style={{ background: 'linear-gradient(90deg, #a78bfa, #ffffff, #22d3ee)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                  {SECOND_LINE}
                </span>
              </h1>
            </div>
          </div>
          {/* Laptop base */}
          <div style={{
            background: 'linear-gradient(180deg, rgba(40,40,50,0.95), rgba(25,25,35,0.98))',
            border: '1px solid rgba(255,255,255,0.06)',
            borderTop: 'none',
            borderRadius: '0 0 20px 20px',
            height: '18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <div style={{ width: '60px', height: '4px', borderRadius: '4px', background: 'rgba(255,255,255,0.08)' }} />
          </div>
        </motion.div>



        {/* Subheadline */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, type: 'spring', stiffness: 100 }}
          style={{ marginTop: '24px', maxWidth: '640px', fontSize: 'clamp(1rem, 2vw, 1.25rem)', lineHeight: 1.7, color: '#94a3b8', textAlign: 'center' }}
        >
          Transform complex codebases into visual, interactive experiences.
          AI-powered explanations, flowcharts, and deep analysis — all in seconds.
        </motion.p>

        {/* CTA buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, type: 'spring', stiffness: 100 }}
          style={{ marginTop: '40px', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '16px' }}
        >
          <Link
            to="/dashboard"
            className="group"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '14px 32px', borderRadius: '14px', background: 'linear-gradient(90deg, #7c3aed, #22d3ee)', color: 'white', fontSize: '16px', fontWeight: 600, textDecoration: 'none', boxShadow: '0 8px 30px rgba(124,58,237,0.25)', transition: 'all 0.3s' }}
          >
            Start Analyzing
            <ChevronRight style={{ width: '16px', height: '16px' }} />
          </Link>
          <button
            style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', padding: '14px 32px', borderRadius: '14px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', color: '#cbd5e1', fontSize: '16px', fontWeight: 600, cursor: 'pointer', backdropFilter: 'blur(8px)', transition: 'all 0.3s' }}
          >
            <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ width: 0, height: 0, borderTop: '5px solid transparent', borderBottom: '5px solid transparent', borderLeft: '8px solid white', marginLeft: '2px' }} />
            </div>
            Watch Demo
          </button>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, type: 'spring', stiffness: 100 }}
          style={{ marginTop: '80px', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '40px', width: '100%', maxWidth: '600px' }}
        >
          {stats.map((stat) => (
            <div key={stat.label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
              <stat.icon style={{ width: '20px', height: '20px', color: '#a78bfa', marginBottom: '4px' }} />
              <span style={{ fontSize: 'clamp(1.5rem, 3vw, 2rem)', fontWeight: 700, color: '#f1f5f9' }}>
                <AnimatedCounter value={stat.value} suffix={stat.suffix} decimals={stat.decimals || 0} />
              </span>
              <span style={{ fontSize: '13px', color: '#64748b' }}>{stat.label}</span>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Bottom gradient fade */}
      <div className="pointer-events-none absolute right-0 bottom-0 left-0" style={{ height: '120px', background: 'linear-gradient(to top, #0a0a0f, transparent)' }} />
    </section>
  );
}
