import { useRef, useEffect, useState } from 'react';

export default function CursorGlow() {
  const circleRef = useRef(null);
  const dotRef = useRef(null);
  const mouse = useRef({ x: -100, y: -100 });
  const circlePos = useRef({ x: -100, y: -100 });
  const dotPos = useRef({ x: -100, y: -100 });
  const raf = useRef(null);
  const [isTouch, setIsTouch] = useState(true);
  const [isHovering, setIsHovering] = useState(false);

  useEffect(() => {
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

    const handleHoverIn = () => setIsHovering(true);
    const handleHoverOut = () => setIsHovering(false);

    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    // Attach hover listeners to interactive elements
    const attachHoverListeners = () => {
      const interactiveEls = document.querySelectorAll('a, button, [role="button"], input[type="submit"]');
      interactiveEls.forEach((el) => {
        el.addEventListener('mouseenter', handleHoverIn);
        el.addEventListener('mouseleave', handleHoverOut);
      });
      return interactiveEls;
    };

    let interactiveEls = attachHoverListeners();

    // Re-attach on DOM changes
    const observer = new MutationObserver(() => {
      interactiveEls.forEach((el) => {
        el.removeEventListener('mouseenter', handleHoverIn);
        el.removeEventListener('mouseleave', handleHoverOut);
      });
      interactiveEls = attachHoverListeners();
    });
    observer.observe(document.body, { childList: true, subtree: true });

    const lerp = (a, b, t) => a + (b - a) * t;

    const animate = () => {
      // Circle follows with slight delay
      circlePos.current.x = lerp(circlePos.current.x, mouse.current.x, 0.15);
      circlePos.current.y = lerp(circlePos.current.y, mouse.current.y, 0.15);

      // Dot follows with more delay
      dotPos.current.x = lerp(dotPos.current.x, mouse.current.x, 0.08);
      dotPos.current.y = lerp(dotPos.current.y, mouse.current.y, 0.08);

      if (circleRef.current) {
        circleRef.current.style.transform = `translate3d(${circlePos.current.x - 16}px, ${circlePos.current.y - 16}px, 0) scale(${isHovering ? 1.8 : 1})`;
      }
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${dotPos.current.x - 3}px, ${dotPos.current.y - 3}px, 0)`;
      }

      raf.current = requestAnimationFrame(animate);
    };
    raf.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(raf.current);
      observer.disconnect();
      interactiveEls.forEach((el) => {
        el.removeEventListener('mouseenter', handleHoverIn);
        el.removeEventListener('mouseleave', handleHoverOut);
      });
    };
  }, [isTouch, isHovering]);

  if (isTouch) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-[9999] overflow-hidden">
      {/* Main circle cursor */}
      <div
        ref={circleRef}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: 32,
          height: 32,
          borderRadius: '50%',
          border: '1.5px solid rgba(167,139,250,0.5)',
          willChange: 'transform',
          transition: 'width 0.3s, height 0.3s, border-color 0.3s',
          mixBlendMode: 'difference',
        }}
      />
      {/* Trailing dot */}
      <div
        ref={dotRef}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: 6,
          height: 6,
          borderRadius: '50%',
          background: 'rgba(167,139,250,0.8)',
          willChange: 'transform',
        }}
      />
    </div>
  );
}
