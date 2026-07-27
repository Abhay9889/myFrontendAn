import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Github, Twitter, Linkedin, Youtube, Mail, ArrowUpRight, Zap } from 'lucide-react';
import AnimatedTrishul from '../common/AnimatedTrishul.jsx';

const linkGroups = [
  {
    title: 'Product',
    links: [
      { label: 'Features', href: '#features', type: 'anchor' },
      { label: 'Insights', href: '#insights', type: 'anchor' },
      { label: 'Changelog', type: 'soon' },
      { label: 'Integrations', type: 'soon' },
      { label: 'API', type: 'soon' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Documentation', type: 'soon' },
      { label: 'Tutorials', type: 'soon' },
      { label: 'Blog', type: 'soon' },
      { label: 'Community', type: 'soon' },
      { label: 'Status', type: 'soon' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About', type: 'soon' },
      { label: 'Careers', type: 'soon' },
      { label: 'Press', type: 'soon' },
      { label: 'Contact', type: 'soon' },
      { label: 'Partners', type: 'soon' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy Policy', type: 'soon' },
      { label: 'Terms of Service', type: 'soon' },
      { label: 'Cookie Policy', type: 'soon' },
      { label: 'Security', type: 'soon' },
      { label: 'GDPR', type: 'soon' },
    ],
  },
];

const socials = [
  { icon: Github, href: 'https://github.com', label: 'GitHub' },
  { icon: Twitter, href: 'https://twitter.com', label: 'Twitter' },
  { icon: Linkedin, href: 'https://linkedin.com', label: 'LinkedIn' },
  { icon: Youtube, href: 'https://youtube.com', label: 'YouTube' },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100, damping: 14 } },
};

function FooterLink({ link }) {
  if (link.type === 'anchor') {
    return (
      <a href={link.href} className="text-sm transition-colors duration-200"
        style={{ color: '#64748b' }}
        onMouseEnter={(e) => e.currentTarget.style.color = '#94a3b8'}
        onMouseLeave={(e) => e.currentTarget.style.color = '#64748b'}>
        {link.label}
      </a>
    );
  }
  if (link.type === 'external') {
    return (
      <a href={link.href} target="_blank" rel="noopener noreferrer"
        className="text-sm transition-colors duration-200"
        style={{ color: '#64748b' }}
        onMouseEnter={(e) => e.currentTarget.style.color = '#94a3b8'}
        onMouseLeave={(e) => e.currentTarget.style.color = '#64748b'}>
        {link.label}
      </a>
    );
  }
  return (
    <span className="group relative cursor-default text-sm transition-colors duration-200"
      style={{ color: '#64748b' }} title="Coming Soon"
      onMouseEnter={(e) => e.currentTarget.style.color = '#94a3b8'}
      onMouseLeave={(e) => e.currentTarget.style.color = '#64748b'}>
      {link.label}
      <span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 rounded-md px-2 py-0.5 text-[10px] opacity-0 transition-opacity group-hover:opacity-100 whitespace-nowrap"
        style={{ background: 'rgba(124,58,237,0.15)', color: '#c4b5fd', border: '1px solid rgba(124,58,237,0.2)', backdropFilter: 'blur(8px)' }}>
        Coming Soon
      </span>
    </span>
  );
}

export default function Footer() {
  return (
    <footer className="relative" style={{ background: '#050508' }}>
      {/* Top border */}
      <div className="h-px bg-gradient-to-r from-transparent via-violet-500/30 to-transparent" />

      {/* ── CTA Banner ── */}
      <div className="relative overflow-hidden" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        {/* Radial glow */}
        <div className="pointer-events-none absolute inset-0"
          style={{ background: 'radial-gradient(ellipse at 50% 50%, rgba(124,58,237,0.1) 0%, transparent 60%)' }} />

        <div className="relative mx-auto max-w-4xl px-4 py-16 text-center sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ type: 'spring', stiffness: 80 }}
          >
            <div className="mb-3 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wider"
              style={{ border: '1px solid rgba(124,58,237,0.2)', background: 'rgba(124,58,237,0.08)', color: '#c4b5fd' }}>
              <Zap className="h-3 w-3" /> Ready to get started?
            </div>

            <h2 className="mb-5 text-2xl font-bold sm:text-3xl md:text-4xl" style={{ fontFamily: 'Outfit, sans-serif' }}>
              <span className="bg-gradient-to-r from-violet-400 via-white to-cyan-400 bg-clip-text text-transparent">
                Start analyzing your code today
              </span>
            </h2>

            <p className="mb-8 text-sm text-slate-500">
              Join 10,000+ engineers who trust CodeFlow for code intelligence
            </p>

            <div className="flex flex-wrap justify-center gap-3">
              <Link to="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl px-7 py-3.5 text-sm font-semibold text-white shadow-lg transition-all"
                style={{ background: 'linear-gradient(135deg, #7c3aed, #22d3ee)', boxShadow: '0 8px 30px rgba(124,58,237,0.3)' }}
                onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 40px rgba(124,58,237,0.45)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 8px 30px rgba(124,58,237,0.3)'; }}>
                Start for Free <ArrowUpRight className="h-4 w-4" />
              </Link>
              <a href="mailto:hello@codeflow.ai"
                className="inline-flex items-center gap-2 rounded-xl px-7 py-3.5 text-sm font-semibold transition-all"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#cbd5e1' }}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; }}>
                <Mail className="h-4 w-4" /> Contact Sales
              </a>
            </div>
          </motion.div>
        </div>
      </div>

      {/* ── Footer Content ── */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-40px' }}
        className="mx-auto max-w-7xl px-4 pt-14 pb-8 sm:px-6"
      >
        <div className="grid gap-10 sm:gap-12 sm:grid-cols-2 md:grid-cols-6">
          <motion.div variants={itemVariants} className="md:col-span-2">
            <Link to="/" className="mb-4 inline-flex items-center gap-2.5">
              <AnimatedTrishul size={34} />
              <span className="text-lg font-bold tracking-tight text-slate-100" style={{ fontFamily: 'Outfit, sans-serif' }}>
                Code<span className="bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">Flow</span>
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-safe" style={{ color: '#64748b' }}>
              Transform complex code into visual, interactive experiences. Built for developers who want to understand code at a deeper level.
            </p>

            <div className="mt-6 flex gap-2.5">
              {socials.map((social) => (
                <a key={social.label} href={social.href} target="_blank" rel="noopener noreferrer" aria-label={social.label}
                  className="flex h-9 w-9 items-center justify-center rounded-lg transition-all duration-200"
                  style={{ border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.03)', color: '#64748b' }}
                  onMouseEnter={(e) => { e.currentTarget.style.color = '#94a3b8'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.color = '#64748b'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; }}>
                  <social.icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </motion.div>

          {linkGroups.map((group) => (
            <motion.div key={group.title} variants={itemVariants}>
              <h4 className="mb-4 text-sm font-semibold text-slate-300">{group.title}</h4>
              <ul className="space-y-2.5">
                {group.links.map((link) => (
                  <li key={link.label}><FooterLink link={link} /></li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-3 pt-8 sm:flex-row"
          style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          <p className="text-sm" style={{ color: '#475569' }}>
            &copy; {new Date().getFullYear()} CodeFlow AI. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            {/* Status indicator */}
            <span className="flex items-center gap-2 text-xs" style={{ color: '#475569' }}>
              <span className="flex h-2 w-2">
                <span className="absolute inline-flex h-2 w-2 rounded-full bg-emerald-400 opacity-75" style={{ animation: 'ping 2s infinite' }} />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              All systems operational
            </span>
            <span style={{ color: '#1e293b' }}>|</span>
            {['Privacy', 'Terms', 'Cookies'].map(item => (
              <span key={item} className="cursor-default text-sm transition-colors"
                style={{ color: '#475569' }}
                onMouseEnter={(e) => e.currentTarget.style.color = '#64748b'}
                onMouseLeave={(e) => e.currentTarget.style.color = '#475569'}>
                {item}
              </span>
            ))}
          </div>
        </div>
      </motion.div>
    </footer>
  );
}
