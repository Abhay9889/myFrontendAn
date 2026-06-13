import { motion } from 'framer-motion';
import trishulImg from '../../assets/trishul.jpg';

/**
 * AnimatedTrishul — Glowing, animated trishul brand icon.
 *
 * Props:
 *  - size      : number (px) — overall container size, default 36
 *  - className : extra classes
 *  - onClick   : click handler
 *  - animate   : boolean — enable/disable animation (default true)
 */
export default function AnimatedTrishul({ size = 36, className = '', onClick, animate = true }) {
  return (
    <motion.div
      className={`animated-trishul-wrapper ${className}`}
      onClick={onClick}
      style={{
        width: size,
        height: size,
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: onClick ? 'pointer' : 'default',
        flexShrink: 0,
      }}
      whileHover={animate ? { scale: 1.12 } : undefined}
      whileTap={animate ? { scale: 0.95 } : undefined}
    >
      {/* Outer glow ring */}
      {animate && (
        <motion.div
          className="trishul-glow-ring"
          style={{
            position: 'absolute',
            inset: -3,
            borderRadius: '50%',
            background: 'conic-gradient(from 0deg, #7c3aed, #22d3ee, #a78bfa, #7c3aed)',
            opacity: 0.5,
          }}
          animate={{
            rotate: 360,
            opacity: [0.3, 0.6, 0.3],
          }}
          transition={{
            rotate: { duration: 4, repeat: Infinity, ease: 'linear' },
            opacity: { duration: 2, repeat: Infinity, ease: 'easeInOut' },
          }}
        />
      )}

      {/* Inner glow pulse */}
      {animate && (
        <motion.div
          style={{
            position: 'absolute',
            inset: -1,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(124,58,237,0.4) 0%, transparent 70%)',
          }}
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.5, 0.2, 0.5],
          }}
          transition={{
            duration: 2.5,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      )}

      {/* Trishul image container */}
      <motion.div
        style={{
          width: '100%',
          height: '100%',
          borderRadius: '50%',
          overflow: 'hidden',
          position: 'relative',
          zIndex: 2,
          boxShadow: '0 0 12px rgba(124,58,237,0.4), 0 0 24px rgba(34,211,238,0.15)',
          border: '1.5px solid rgba(167,139,250,0.3)',
        }}
        animate={animate ? {
          boxShadow: [
            '0 0 12px rgba(124,58,237,0.4), 0 0 24px rgba(34,211,238,0.15)',
            '0 0 20px rgba(124,58,237,0.6), 0 0 40px rgba(34,211,238,0.25)',
            '0 0 12px rgba(124,58,237,0.4), 0 0 24px rgba(34,211,238,0.15)',
          ],
        } : undefined}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        <img
          src={trishulImg}
          alt="CodeFlow Trishul"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
          }}
        />
      </motion.div>
    </motion.div>
  );
}
