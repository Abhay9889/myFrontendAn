import { useEffect, useRef, useState } from 'react';

export default function AtmosphereLayer() {
  const [mouse, setMouse] = useState({ x: 0.5, y: 0.5 });
  const rafRef = useRef(null);
  const targetRef = useRef({ x: 0.5, y: 0.5 });
  const currentRef = useRef({ x: 0.5, y: 0.5 });

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const handleMouse = (e) => {
      targetRef.current.x = e.clientX / window.innerWidth;
      targetRef.current.y = e.clientY / window.innerHeight;
    };
    window.addEventListener('mousemove', handleMouse, { passive: true });

    const lerp = (a, b, t) => a + (b - a) * t;

    const animate = () => {
      currentRef.current.x = lerp(currentRef.current.x, targetRef.current.x, 0.03);
      currentRef.current.y = lerp(currentRef.current.y, targetRef.current.y, 0.03);
      setMouse({ x: currentRef.current.x, y: currentRef.current.y });
      rafRef.current = requestAnimationFrame(animate);
    };
    rafRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('mousemove', handleMouse);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const offsetX = (mouse.x - 0.5) * 5; // 5% parallax
  const offsetY = (mouse.y - 0.5) * 5;

  return (
    <div className="pointer-events-none fixed inset-0 z-[1]" style={{ overflow: 'hidden' }}>
      {/* ── Nebula blobs ── */}
      <div
        className="absolute rounded-full"
        style={{
          top: '-15%',
          left: '15%',
          width: '700px',
          height: '700px',
          background: 'radial-gradient(circle, rgba(124,58,237,0.08) 0%, transparent 70%)',
          filter: 'blur(80px)',
          transform: `translate(${offsetX * 1.2}%, ${offsetY * 1.2}%)`,
          transition: 'transform 0.1s linear',
        }}
      />
      <div
        className="absolute rounded-full"
        style={{
          top: '20%',
          right: '5%',
          width: '500px',
          height: '500px',
          background: 'radial-gradient(circle, rgba(34,211,238,0.06) 0%, transparent 70%)',
          filter: 'blur(60px)',
          transform: `translate(${-offsetX * 0.8}%, ${offsetY * 0.8}%)`,
          transition: 'transform 0.1s linear',
        }}
      />
      <div
        className="absolute rounded-full"
        style={{
          bottom: '-10%',
          left: '35%',
          width: '600px',
          height: '600px',
          background: 'radial-gradient(circle, rgba(79,70,229,0.07) 0%, transparent 70%)',
          filter: 'blur(90px)',
          transform: `translate(${offsetX * 0.6}%, ${-offsetY * 0.6}%)`,
          transition: 'transform 0.1s linear',
        }}
      />

      {/* ── Perspective grid floor ── */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: '-20%',
          right: '-20%',
          height: '60vh',
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
          perspective: '1200px',
          transformOrigin: 'center bottom',
          transform: 'rotateX(60deg)',
          maskImage: 'linear-gradient(to top, rgba(0,0,0,0.5) 0%, transparent 80%)',
          WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,0.5) 0%, transparent 80%)',
        }}
      />

      {/* ── Scanlines ── */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          backgroundImage:
            'repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(255,255,255,0.015) 3px, rgba(255,255,255,0.015) 4px)',
          zIndex: 2,
        }}
      />

      {/* ── Chromatic aberration vignette ── */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          background:
            'radial-gradient(ellipse at center, transparent 50%, rgba(124,58,237,0.04) 80%, rgba(5,5,8,0.6) 100%)',
          zIndex: 3,
        }}
      />
    </div>
  );
}
