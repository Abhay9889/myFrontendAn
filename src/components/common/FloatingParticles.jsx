import { useMemo } from 'react';

/**
 * Lightweight floating particles using CSS animations.
 * Each particle is a small glowing dot that drifts in a unique path.
 */
export default function FloatingParticles({
  count = 28,
  color = 'rgba(216,255,99,0.35)',
  className = '',
}) {
  const particles = useMemo(() => {
    return Array.from({ length: count }, (_, i) => {
      const size = 2 + Math.random() * 3;
      return {
        id: i,
        size,
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 100}%`,
        duration: 10 + Math.random() * 18,
        delay: Math.random() * -20,
        driftX: -40 + Math.random() * 80,
        driftY: -60 + Math.random() * 120,
        opacity: 0.15 + Math.random() * 0.45,
      };
    });
  }, [count]);

  return (
    <div
      className={`aw-particles ${className}`}
      aria-hidden="true"
    >
      {particles.map((p) => (
        <span
          key={p.id}
          className="aw-particle"
          style={{
            '--p-size': `${p.size}px`,
            '--p-left': p.left,
            '--p-top': p.top,
            '--p-dur': `${p.duration}s`,
            '--p-delay': `${p.delay}s`,
            '--p-dx': `${p.driftX}px`,
            '--p-dy': `${p.driftY}px`,
            '--p-opacity': p.opacity,
            '--p-color': color,
          }}
        />
      ))}
    </div>
  );
}
