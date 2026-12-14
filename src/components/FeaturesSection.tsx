import React from 'react';
import { motion } from 'motion/react';
import {
  BrainCircuit,
  Kanban,
  Globe,
  Users,
  ShieldCheck,
  Activity,
  BarChart3,
  Lock,
} from 'lucide-react';
import { FEATURES, FeatureItem } from '../data/landingData';

const FeatureIcon: React.FC<{ name: FeatureItem['iconName']; className?: string }> = ({
  name,
  className = 'h-5 w-5',
}) => {
  switch (name) {
    case 'brain':
      return <BrainCircuit className={className} aria-hidden="true" />;
    case 'kanban':
      return <Kanban className={className} aria-hidden="true" />;
    case 'globe':
      return <Globe className={className} aria-hidden="true" />;
    case 'users':
      return <Users className={className} aria-hidden="true" />;
    case 'shield-check':
      return <ShieldCheck className={className} aria-hidden="true" />;
    case 'activity':
      return <Activity className={className} aria-hidden="true" />;
    case 'bar-chart':
      return <BarChart3 className={className} aria-hidden="true" />;
    case 'lock':
      return <Lock className={className} aria-hidden="true" />;
  }
};

export const FeaturesSection: React.FC = () => {
  return (
    <section
      id="features"
      className="relative overflow-hidden border-b border-white/[0.06] bg-[#080D1B] py-20 sm:py-24 lg:py-28"
    >
      {/* Subtle centered radial warmth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-[320px] w-[720px] rounded-full bg-[#D4AF6A]/[0.04] blur-[120px]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Centered Editorial Header */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="text-xs font-medium tracking-[0.18em] text-[#D4AF6A] uppercase">
            Capabilities
          </p>
          <h2 className="mt-3 font-editorial text-[clamp(2.1rem,3.6vw,3.1rem)] font-medium leading-[1.1] tracking-[-0.02em] text-[#F8F3EA] text-balance">
            Designed for calm,{' '}
            <span className="italic text-[#E8CFA0]">accountable delivery.</span>
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#9AA6BC] sm:text-base">
            Everything your agency needs to move from initial brief to confident client sign-off.
          </p>
        </motion.div>

        {/* Balanced 4x2 Luxury Card Grid with Smooth Staggered Transitions */}
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature, index) => (
            <motion.article
              key={feature.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.42,
                delay: (index % 4) * 0.06,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="group relative flex flex-col justify-between rounded-2xl border border-[#E8D5B5]/14 bg-[#0B1224]/90 p-7 shadow-[inset_0_1px_0_rgba(232,213,181,0.06)] transition-all duration-200 hover:-translate-y-1 hover:border-[#D4AF6A]/45 hover:bg-[#0F1830]"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#D4AF6A]/30 bg-[#070B16] text-[#EADBC2] transition-colors duration-200 group-hover:border-[#D4AF6A]/65 group-hover:text-[#F8F3EA]">
                    <FeatureIcon name={feature.iconName} className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-xs text-[#6E7B94] tabular-nums transition-colors duration-200 group-hover:text-[#D4AF6A]">
                    0{index + 1}
                  </span>
                </div>

                <h3 className="mt-6 font-display text-[17px] font-semibold tracking-tight text-[#F8F3EA]">
                  {feature.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#9AA6BC]">
                  {feature.description}
                </p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
};
