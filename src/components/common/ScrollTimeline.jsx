import { useState, useEffect, useCallback } from 'react';

const SECTIONS = [
  { id: 'hero', label: 'Home', offset: 0 },
  { id: 'features', label: 'Features', offset: 0 },
  { id: 'demo', label: 'Demo', offset: 0 },
  { id: 'testimonials', label: 'Reviews', offset: 0 },
  { id: 'pricing', label: 'Pricing', offset: 0 },
  { id: 'footer', label: 'Contact', offset: 0 },
];

export default function ScrollTimeline() {
  const [scrollPercent, setScrollPercent] = useState(0);
  const [sectionPositions, setSectionPositions] = useState([]);
  const [activeSection, setActiveSection] = useState('hero');
  const [isVisible, setIsVisible] = useState(false);

  // Calculate section positions
  const updatePositions = useCallback(() => {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (docHeight <= 0) return;

    const positions = SECTIONS.map((section) => {
      const el = document.getElementById(section.id);
      if (!el) return { ...section, percent: 0 };
      const rect = el.getBoundingClientRect();
      const absoluteTop = rect.top + window.scrollY;
      return {
        ...section,
        percent: Math.min((absoluteTop / docHeight) * 100, 100),
      };
    });

    setSectionPositions(positions);
  }, []);

  // Handle scroll
  const handleScroll = useCallback(() => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (docHeight <= 0) return;

    const percent = Math.min((scrollTop / docHeight) * 100, 100);
    setScrollPercent(percent);
    setIsVisible(scrollTop > 100);

    // Determine active section
    for (let i = sectionPositions.length - 1; i >= 0; i--) {
      const sectionEl = document.getElementById(sectionPositions[i]?.id);
      if (sectionEl) {
        const rect = sectionEl.getBoundingClientRect();
        if (rect.top <= window.innerHeight * 0.4) {
          setActiveSection(sectionPositions[i].id);
          break;
        }
      }
    }
  }, [sectionPositions]);

  useEffect(() => {
    updatePositions();
    // Recalculate on resize
    window.addEventListener('resize', updatePositions);
    // Small delay for DOM to settle
    const timer = setTimeout(updatePositions, 500);
    return () => {
      window.removeEventListener('resize', updatePositions);
      clearTimeout(timer);
    };
  }, [updatePositions]);

  useEffect(() => {
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

  const scrollToSection = (sectionId) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Track dimensions
  const trackTop = 80; // px from top
  const trackBottom = 40; // px from bottom
  const trackHeight = `calc(100vh - ${trackTop + trackBottom}px)`;

  // Ball position within the track
  const ballTop = trackTop + (scrollPercent / 100) * (window.innerHeight - trackTop - trackBottom);

  return (
    <div
      className="scroll-timeline"
      style={{
        opacity: isVisible ? 1 : 0,
        transition: 'opacity 0.5s ease',
      }}
    >
      {/* Track (background line) */}
      <div className="scroll-timeline-track">
        {/* Filled portion */}
        <div
          className="scroll-timeline-fill"
          style={{ height: `${scrollPercent}%` }}
        />
      </div>

      {/* Animated compass/diamond indicator */}
      <div
        className="scroll-timeline-indicator"
        style={{
          top: `${ballTop}px`,
        }}
      >
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none" className="scroll-timeline-icon">
          <path d="M11 1L14.5 7.5L21 11L14.5 14.5L11 21L7.5 14.5L1 11L7.5 7.5L11 1Z" 
            fill="url(#diamond-grad)" stroke="rgba(167,139,250,0.6)" strokeWidth="1" />
          <defs>
            <linearGradient id="diamond-grad" x1="1" y1="1" x2="21" y2="21">
              <stop offset="0%" stopColor="#a78bfa" />
              <stop offset="50%" stopColor="#7c3aed" />
              <stop offset="100%" stopColor="#22d3ee" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Section markers */}
      {sectionPositions.map((section) => {
        const markerTop = trackTop + (section.percent / 100) * (window.innerHeight - trackTop - trackBottom);
        const isActive = activeSection === section.id;

        return (
          <div key={section.id}>
            {/* Marker dot */}
            <div
              className={`scroll-timeline-marker ${isActive ? 'active' : ''}`}
              style={{ top: `${markerTop}px` }}
            />
            {/* Label */}
            <div
              className={`scroll-timeline-label ${isActive ? 'active' : ''}`}
              style={{ top: `${markerTop}px` }}
              onClick={() => scrollToSection(section.id)}
            >
              {section.label}
            </div>
          </div>
        );
      })}
    </div>
  );
}
