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
import { LUXURY_EASE, Reveal, VIEWPORT_CONFIG } from './ui/MotionPrimitives';

const FeatureIcon: React.FC<{ name: FeatureItem['iconName']; className?: string }> = ({
  name,
  className = 'h-4.5 w-4.5',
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
      className="border-b border-white/[0.06] bg-[#070B16] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[#D4AF6A]">
            Capabilities
          </p>
          <h2 className="font-editorial mt-3 text-[clamp(2rem,3.6vw,3rem)] font-medium leading-[1.1] tracking-[-0.015em] text-[#F8F9FA]">
            Designed for calm,
            <br />
            <span className="italic text-[#D4AF6A]">accountable</span> delivery.
          </h2>
          <p className="mt-4 text-[14.5px] leading-relaxed text-[#8F99AA]">
            Everything your agency needs to move from initial brief to confident client sign-off.
          </p>
        </Reveal>

        {/* Exact 4x2 dark feature card grid from video */}
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature, index) => (
            <motion.article
              key={feature.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_CONFIG}
              transition={{ duration: 0.58, delay: index * 0.045, ease: LUXURY_EASE }}
              className="group flex flex-col rounded-xl border border-white/[0.08] bg-[#0B1122] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#D4AF6A]/40 hover:bg-[#0E1529] hover:shadow-[0_18px_36px_-22px_rgba(0,0,0,0.85)]"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.1] bg-[#070B16] text-[#D4AF6A] transition-colors duration-300 group-hover:border-[#D4AF6A]/45">
                  <FeatureIcon name={feature.iconName} />
                </span>
                <span className="font-mono text-[11.5px] text-[#667085] tabular-nums transition-colors duration-300 group-hover:text-[#A5B1C4]">
                  0{index + 1}
                </span>
              </div>
              <h3 className="mt-5 font-sans text-[15.5px] font-semibold text-[#F8F9FA]">
                {feature.title}
              </h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-[#8F99AA]">
                {feature.description}
              </p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
};
