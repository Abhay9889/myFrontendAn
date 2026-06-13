import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Github, Twitter, Linkedin, Youtube } from 'lucide-react';
import AnimatedTrishul from '../common/AnimatedTrishul.jsx';

const linkGroups = [
  {
    title: 'Product',
    links: [
      { label: 'Features', href: '#features', type: 'anchor' },
      { label: 'Pricing', href: '#pricing', type: 'anchor' },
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
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring', stiffness: 100, damping: 14 },
  },
};

function FooterLink({ link }) {
  if (link.type === 'anchor') {
    return (
      <a
        href={link.href}
        className="text-sm text-slate-500 transition-colors duration-200 hover:text-slate-300"
      >
        {link.label}
      </a>
    );
  }

  if (link.type === 'external') {
    return (
      <a
        href={link.href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-sm text-slate-500 transition-colors duration-200 hover:text-slate-300"
      >
        {link.label}
      </a>
    );
  }

  // "Coming soon" links — still look like links but show tooltip
  return (
    <span
      className="group relative cursor-default text-sm text-slate-500 transition-colors duration-200 hover:text-slate-400"
      title="Coming Soon"
    >
      {link.label}
      <span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 rounded-md bg-violet-500/20 px-2 py-0.5 text-[10px] text-violet-300 opacity-0 transition-opacity group-hover:opacity-100 whitespace-nowrap border border-violet-500/20 backdrop-blur-sm">
        Coming Soon
      </span>
    </span>
  );
}

export default function Footer() {
  return (
    <footer className="relative bg-[#0a0a0f]">
      {/* Glass-style top border */}
      <div className="h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />

      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-40px' }}
        className="mx-auto max-w-7xl px-4 pt-12 pb-6 sm:px-6 sm:pt-16 sm:pb-8"
      >
        <div className="grid gap-10 sm:gap-12 md:grid-cols-6">
          {/* Logo & tagline */}
          <motion.div variants={itemVariants} className="md:col-span-2">
            <Link to="/" className="mb-4 inline-flex items-center gap-2.5">
              <AnimatedTrishul size={36} />
              <span className="text-base font-bold tracking-tight text-slate-100 sm:text-lg">
                Code
                <span className="bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
                  Flow
                </span>
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-xs leading-relaxed text-slate-500 sm:text-sm">
              Transform complex code into visual, interactive experiences. Built for developers who
              want to understand code at a deeper level.
            </p>

            {/* Social icons */}
            <div className="mt-5 flex gap-2.5 sm:mt-6 sm:gap-3">
              {socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.06] bg-white/[0.02] text-slate-500 transition-all duration-200 hover:border-white/[0.12] hover:bg-white/[0.05] hover:text-slate-300 sm:h-9 sm:w-9"
                >
                  <social.icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </a>
              ))}
            </div>
          </motion.div>

          {/* Link columns */}
          {linkGroups.map((group) => (
            <motion.div key={group.title} variants={itemVariants}>
              <h4 className="mb-3 text-xs font-semibold text-slate-200 sm:mb-4 sm:text-sm">{group.title}</h4>
              <ul className="space-y-2 sm:space-y-2.5">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <FooterLink link={link} />
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/[0.06] pt-6 sm:mt-16 sm:gap-4 sm:pt-8 md:flex-row">
          <p className="text-xs text-slate-400 sm:text-sm">
            &copy; {new Date().getFullYear()} CodeFlow AI. All rights reserved.
          </p>
          <div className="flex gap-4 sm:gap-6">
            <span className="cursor-default text-[10px] text-slate-400 transition-colors hover:text-slate-200 sm:text-xs">
              Privacy
            </span>
            <span className="cursor-default text-[10px] text-slate-400 transition-colors hover:text-slate-200 sm:text-xs">
              Terms
            </span>
            <span className="cursor-default text-[10px] text-slate-400 transition-colors hover:text-slate-200 sm:text-xs">
              Cookies
            </span>
          </div>
        </div>
      </motion.div>
    </footer>
  );
}
