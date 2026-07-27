import { useCallback, useEffect, useState } from 'react';

const SECTIONS = [
  { id: 'hero', label: 'Home' },
  { id: 'features', label: 'Features' },
  { id: 'demo', label: 'Demo' },
  { id: 'testimonials', label: 'Reviews' },
  { id: 'insights', label: 'Insights' },
  { id: 'footer', label: 'Contact' },
];

export default function ScrollTimeline() {
  const [progress, setProgress] = useState(0);
  const [positions, setPositions] = useState([]);
  const [activeSection, setActiveSection] = useState('hero');
  const [isVisible, setIsVisible] = useState(false);

  const updatePositions = useCallback(() => {
    const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
    const nextPositions = SECTIONS.map((section) => {
      const element = document.getElementById(section.id);
      const top = element ? element.getBoundingClientRect().top + window.scrollY : 0;
      return { ...section, position: scrollableHeight > 0 ? Math.min(top / scrollableHeight, 1) : 0 };
    });
    setPositions(nextPositions);
  }, []);

  useEffect(() => {
    let frame;
    const update = () => {
      frame = undefined;
      const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
      const nextProgress = scrollableHeight > 0 ? Math.min(window.scrollY / scrollableHeight, 1) : 0;
      const threshold = window.innerHeight * 0.42;
      const current = [...SECTIONS].reverse().find(({ id }) => {
        const element = document.getElementById(id);
        return element && element.getBoundingClientRect().top <= threshold;
      });

      setProgress(nextProgress);
      setIsVisible(window.scrollY > 80);
      setActiveSection(current?.id ?? 'hero');
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    updatePositions();
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', updatePositions);
    window.addEventListener('load', updatePositions);
    const observer = new ResizeObserver(updatePositions);
    observer.observe(document.body);

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', updatePositions);
      window.removeEventListener('load', updatePositions);
      observer.disconnect();
    };
  }, [updatePositions]);

  const scrollToSection = (sectionId) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const viewportHeight = window.innerHeight;
  const trackTop = Math.min(Math.max(viewportHeight * 0.14, 112), 150);
  const trackBottom = 72;
  const trackLength = viewportHeight - trackTop - trackBottom;

  return (
    <nav className={`scroll-timeline ${isVisible ? 'is-visible' : ''}`} aria-label="Page sections">
      <div className="scroll-timeline-header" aria-hidden="true">
        <span>Explore</span>
        <strong>{Math.round(progress * 100)}%</strong>
      </div>

      <div className="scroll-timeline-rail" aria-hidden="true">
        <div className="scroll-timeline-fill" style={{ height: `${progress * 100}%` }} />
      </div>

      <div className="scroll-timeline-indicator" style={{ top: `${trackTop + trackLength * progress}px` }} aria-hidden="true">
        <span />
      </div>

      <ol className="scroll-timeline-sections">
        {positions.map((section, index) => {
          const isActive = activeSection === section.id;
          return (
            <li key={section.id} className={isActive ? 'is-active' : ''} style={{ top: `${trackTop + trackLength * section.position}px` }}>
              <button
                type="button"
                onClick={() => scrollToSection(section.id)}
                aria-current={isActive ? 'location' : undefined}
                aria-label={`Go to ${section.label}`}
              >
                <span className="scroll-timeline-dot" />
                <span className="scroll-timeline-name"><em>0{index + 1}</em>{section.label}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
