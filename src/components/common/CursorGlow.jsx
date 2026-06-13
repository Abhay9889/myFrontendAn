import { useRef, useEffect, useState } from 'react';

const GLOW_SIZE = 350;

export default function CursorGlow() {
  const glowRef = useRef(null);
  const mouse = useRef({ x: 0, y: 0 });
  const pos = useRef({ x: 0, y: 0 });
  const raf = useRef(null);
  const [isTouch, setIsTouch] = useState(true); // default hidden

  useEffect(() => {
    // Detect touch/coarse pointer devices
    const mq = window.matchMedia('(pointer: coarse)');
    setIsTouch(mq.matches);

    const handleChange = (e) => setIsTouch(e.matches);
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    if (isTouch) return;

    const handleMouseMove = (e) => {
      mouse.current.x = e.clientX;
      mouse.current.y = e.clientY;
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    // Lerp animation loop
    const lerp = (a, b, t) => a + (b - a) * t;

    const animate = () => {
      pos.current.x = lerp(pos.current.x, mouse.current.x, 0.08);
      pos.current.y = lerp(pos.current.y, mouse.current.y, 0.08);

      if (glowRef.current) {
        glowRef.current.style.transform = `translate3d(${pos.current.x - GLOW_SIZE / 2}px, ${pos.current.y - GLOW_SIZE / 2}px, 0)`;
      }

      raf.current = requestAnimationFrame(animate);
    };

    raf.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, [isTouch]);

  if (isTouch) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-[9999] overflow-hidden">
      <div
        ref={glowRef}
        style={{
          width: GLOW_SIZE,
          height: GLOW_SIZE,
          background:
            'radial-gradient(circle, rgba(124,58,237,0.10) 0%, rgba(34,211,238,0.07) 40%, transparent 70%)',
          willChange: 'transform',
        }}
        className="absolute top-0 left-0 rounded-full blur-[100px]"
      />
    </div>
  );
}
