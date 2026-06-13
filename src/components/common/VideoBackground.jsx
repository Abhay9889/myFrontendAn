import { useRef, useEffect, useState } from 'react';

const VIDEO_URL =
  'https://cdn.pixabay.com/video/2020/08/08/46009-449623854_large.mp4';

export default function VideoBackground({ overlay = true, className = '' }) {
  const videoRef = useRef(null);
  const containerRef = useRef(null);
  const [loaded, setLoaded] = useState(false);

  // Pause video when off-screen for performance
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (videoRef.current) {
          if (entry.isIntersecting) {
            videoRef.current.play().catch(() => {});
          } else {
            videoRef.current.pause();
          }
        }
      },
      { threshold: 0.1 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className={`aw-video-wrap ${className}`}
      aria-hidden="true"
    >
      {/* Gradient fallback while video loads */}
      <div
        className="aw-video-fallback"
        style={{ opacity: loaded ? 0 : 1 }}
      />

      <video
        ref={videoRef}
        className="aw-video-el"
        src={VIDEO_URL}
        autoPlay
        loop
        muted
        playsInline
        onCanPlayThrough={() => setLoaded(true)}
      />

      {overlay && <div className="aw-video-overlay" />}
    </div>
  );
}
