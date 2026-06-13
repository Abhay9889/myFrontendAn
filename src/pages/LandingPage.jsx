import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ChevronUp } from 'lucide-react';
import Hero from '../components/landing/Hero.jsx';
import Features from '../components/landing/Features.jsx';
import InteractiveDemo from '../components/landing/InteractiveDemo.jsx';
import Testimonials from '../components/landing/Testimonials.jsx';
import Pricing from '../components/landing/Pricing.jsx';
import Footer from '../components/landing/Footer.jsx';
import ScrollTimeline from '../components/common/ScrollTimeline.jsx';

export default function LandingPage() {
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowBackToTop(window.scrollY > 400);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45 }}
    >
      {/* Scroll Timeline — vertical line with animated ball */}
      <ScrollTimeline />

      <div id="hero">
        <Hero />
      </div>
      <div className="section-divider" />
      <div id="features">
        <Features />
      </div>
      <div className="section-divider" />
      <div id="demo">
        <InteractiveDemo />
      </div>
      <div className="section-divider" />
      <div id="testimonials">
        <Testimonials />
      </div>
      <div className="section-divider" />
      <div id="pricing">
        <Pricing />
      </div>
      <div className="section-divider" />
      <div id="footer">
        <Footer />
      </div>

      {/* Back to top */}
      {showBackToTop && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="back-to-top"
          aria-label="Back to top"
        >
          <ChevronUp />
        </motion.button>
      )}
    </motion.main>
  );
}
