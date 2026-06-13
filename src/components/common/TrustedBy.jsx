import { motion } from 'framer-motion';

const companies = [
  'Google',
  'Microsoft',
  'Stripe',
  'Vercel',
  'Figma',
  'Linear',
  'Raycast',
  'Netflix',
  'Spotify',
  'GitHub',
];

function CompanyPill({ name }) {
  return (
    <div
      className="flex-none px-5 py-2.5 sm:px-7 sm:py-3 md:px-8 md:py-3.5
        rounded-full
        bg-white/[0.03] backdrop-blur-sm
        border border-white/[0.06]
        text-white/40 hover:text-white/70
        text-xs sm:text-sm md:text-base
        font-medium font-sans tracking-wide
        whitespace-nowrap
        transition-colors duration-300
        select-none cursor-default"
    >
      {name}
    </div>
  );
}

export default function TrustedBy() {
  return (
    <section className="relative py-12 md:py-20 overflow-hidden">
      {/* Heading */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-50px' }}
        transition={{ duration: 0.6 }}
        className="text-center mb-8 md:mb-12 px-4"
      >
        <p className="text-xs sm:text-sm font-medium tracking-widest uppercase text-violet-400/80 mb-3">
          Social Proof
        </p>
        <h3 className="text-lg sm:text-xl md:text-2xl font-semibold text-white/50">
          Trusted by teams at{' '}
          <span className="text-white/80">leading companies</span>
        </h3>
      </motion.div>

      {/* Ticker wrapper */}
      <div className="relative">
        {/* Left fade mask */}
        <div
          className="absolute left-0 top-0 bottom-0 w-16 sm:w-24 md:w-40 z-10 pointer-events-none"
          style={{
            background:
              'linear-gradient(to right, var(--color-bg-primary) 0%, transparent 100%)',
          }}
        />
        {/* Right fade mask */}
        <div
          className="absolute right-0 top-0 bottom-0 w-16 sm:w-24 md:w-40 z-10 pointer-events-none"
          style={{
            background:
              'linear-gradient(to left, var(--color-bg-primary) 0%, transparent 100%)',
          }}
        />

        {/* Scrolling track */}
        <div className="group flex overflow-hidden">
          <div
            className="flex shrink-0 gap-3 sm:gap-4 md:gap-6"
            style={{
              animation: 'ticker-scroll 30s linear infinite',
            }}
          >
            {/* Original list */}
            {companies.map((name) => (
              <CompanyPill key={`a-${name}`} name={name} />
            ))}
            {/* Duplicate for seamless loop */}
            {companies.map((name) => (
              <CompanyPill key={`b-${name}`} name={name} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
