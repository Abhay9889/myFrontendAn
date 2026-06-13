import { useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, Sparkles } from 'lucide-react';

const plans = [
  {
    name: 'Free',
    price: '$0',
    period: 'forever',
    description: 'Perfect for trying things out',
    cta: 'Get Started Free',
    ctaLink: '/dashboard',
    highlighted: false,
    features: [
      '5 analyses per day',
      'AI-powered (Llama 3.3 70B)',
      'Basic flowcharts',
      'Single file analysis',
      'Community support',
    ],
  },
  {
    name: 'Pro',
    price: '$19',
    period: '/mo',
    description: 'For professional developers',
    cta: 'Upgrade to Pro',
    ctaLink: '/dashboard',
    highlighted: true,
    features: [
      'Unlimited analyses',
      'Interactive flowcharts',
      'Multi-file analysis',
      'Priority support',
      'Advanced AI with GPT-4o',
      'Complexity graphs',
      'Security scanning',
      'Export to PDF & SVG',
    ],
  },
  {
    name: 'Team',
    price: '$49',
    period: '/mo per seat',
    description: 'For growing engineering teams',
    cta: 'Start Team Trial',
    ctaLink: '/dashboard',
    highlighted: false,
    features: [
      'Everything in Pro',
      'Team workspace',
      'Shared analysis library',
      'Admin dashboard',
      'SSO & SAML',
      'Priority onboarding',
      'API access',
    ],
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: '',
    description: 'For large organizations',
    cta: 'Contact Sales',
    ctaLink: '/dashboard',
    highlighted: false,
    features: [
      'Everything in Team',
      'Unlimited seats',
      'On-premise deployment',
      'Custom AI training',
      'Dedicated account manager',
      'SLA guarantee',
      'Audit logs',
      'Custom integrations',
    ],
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.15 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring', stiffness: 90, damping: 14 },
  },
};

// ── Spotlight Card Component ──
function SpotlightCard({ plan }) {
  const spotlightRef = useRef(null);
  const isTouchDevice = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;

  const handleMouseMove = useCallback((e) => {
    if (isTouchDevice || !spotlightRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    spotlightRef.current.style.opacity = '1';
    spotlightRef.current.style.background = `radial-gradient(circle 250px at ${x}px ${y}px, ${
      plan.highlighted ? 'rgba(124,58,237,0.12)' : 'rgba(124,58,237,0.08)'
    }, transparent)`;
  }, [isTouchDevice, plan.highlighted]);

  const handleMouseLeave = useCallback(() => {
    if (spotlightRef.current) spotlightRef.current.style.opacity = '0';
  }, []);

  return (
    <motion.div
      variants={cardVariants}
      whileHover={{
        scale: 1.02,
        transition: { type: 'spring', stiffness: 300 },
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`group relative flex flex-col rounded-2xl border p-5 backdrop-blur-sm transition-shadow duration-300 sm:p-6 mt-2 ${
        plan.highlighted
          ? 'border-violet-500/30 bg-white/[0.04] shadow-2xl shadow-violet-500/10'
          : 'border-white/[0.06] bg-white/[0.02] hover:shadow-xl hover:shadow-white/[0.02]'
      }`}
    >
      {/* Spotlight overlay */}
      <div
        ref={spotlightRef}
        className="pointer-events-none absolute inset-0 z-0 rounded-2xl opacity-0 transition-opacity duration-300"
      />

      {/* Gradient glow for highlighted */}
      {plan.highlighted && (
        <>
          <div className="pointer-events-none absolute -inset-px rounded-2xl bg-gradient-to-b from-violet-500/20 via-transparent to-cyan-500/20 opacity-100" />
          <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-500 to-cyan-400 px-3 py-0.5 text-[10px] font-bold text-white shadow-lg shadow-violet-500/30 sm:px-4 sm:py-1 sm:text-xs">
              <Sparkles className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
              Most Popular
            </span>
          </div>
        </>
      )}

      <div className="relative z-10 flex flex-1 flex-col">
        {/* Plan name */}
        <h3 className="mb-1 text-base font-semibold text-slate-100 sm:text-lg">{plan.name}</h3>
        <p className="mb-4 text-xs text-slate-500 sm:mb-5 sm:text-sm">{plan.description}</p>

        {/* Price */}
        <div className="mb-4 flex items-baseline gap-1 sm:mb-6">
          <span className="text-3xl font-extrabold text-slate-100 sm:text-4xl">{plan.price}</span>
          {plan.period && (
            <span className="text-xs text-slate-500 sm:text-sm">{plan.period}</span>
          )}
        </div>

        {/* Features */}
        <ul className="mb-6 flex-1 space-y-2 sm:mb-8 sm:space-y-3">
          {plan.features.map((feature) => (
            <li key={feature} className="flex items-start gap-2 sm:gap-3">
              <Check
                className={`mt-0.5 h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4 ${
                  plan.highlighted ? 'text-violet-400' : 'text-slate-500'
                }`}
              />
              <span className="text-xs text-slate-400 sm:text-sm">{feature}</span>
            </li>
          ))}
        </ul>

        {/* CTA */}
        <Link
          to={plan.ctaLink}
          className={`inline-flex items-center justify-center rounded-xl px-5 py-2.5 text-xs font-semibold transition-all duration-300 sm:px-6 sm:py-3 sm:text-sm ${
            plan.highlighted
              ? 'bg-gradient-to-r from-violet-500 to-cyan-400 text-white shadow-lg shadow-violet-500/25 hover:shadow-xl hover:shadow-violet-500/40 hover:brightness-110'
              : 'border border-white/[0.08] bg-white/[0.03] text-slate-300 hover:border-white/[0.15] hover:bg-white/[0.06]'
          }`}
        >
          {plan.cta}
        </Link>
      </div>
    </motion.div>
  );
}

export default function Pricing() {
  return (
    <section id="pricing" className="relative overflow-hidden bg-[#0a0a0f] py-20 md:py-28 lg:py-36">
      {/* Background */}
      <div className="pointer-events-none absolute inset-0">
        <div
          className="absolute top-[20%] right-[20%] h-[400px] w-[400px] rounded-full opacity-[0.06] blur-[120px] md:h-[500px] md:w-[500px]"
          style={{ background: 'radial-gradient(circle, #7c3aed 0%, transparent 70%)' }}
        />
        <div
          className="absolute bottom-[20%] left-[20%] h-[300px] w-[300px] rounded-full opacity-[0.05] blur-[100px] md:h-[400px] md:w-[400px]"
          style={{ background: 'radial-gradient(circle, #22d3ee 0%, transparent 70%)' }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ type: 'spring', stiffness: 80 }}
          className="mb-10 text-center md:mb-16"
        >
          <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-4 py-1.5 text-xs font-medium text-violet-300">
            Pricing
          </span>
          <h2 className="mb-3 text-2xl font-bold tracking-tight text-slate-100 sm:text-3xl md:mb-4 md:text-5xl">
            Simple, transparent{' '}
            <span className="bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
              pricing
            </span>
          </h2>
          <p className="mx-auto max-w-xl text-sm text-slate-400 sm:text-base md:text-lg">
            Start free, upgrade when you're ready. No hidden fees, cancel anytime.
          </p>
        </motion.div>

        {/* Pricing grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
          className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4"
          style={{ paddingTop: '18px' }}
        >
          {plans.map((plan) => (
            <SpotlightCard key={plan.name} plan={plan} />
          ))}
        </motion.div>

        {/* Bottom note */}
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.8 }}
          className="mt-8 text-center text-xs text-slate-500 sm:mt-12 sm:text-sm"
        >
          All plans include a 14-day free trial · No credit card required · Cancel anytime
        </motion.p>
      </div>
    </section>
  );
}
