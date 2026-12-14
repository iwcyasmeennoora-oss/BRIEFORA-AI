import React from 'react';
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
  const featuredItems = FEATURES.filter((f) => f.featured);
  const standardItems = FEATURES.filter((f) => !f.featured);

  return (
    <section
      id="features"
      className="border-b border-white/[0.06] bg-[#070B16] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-[0.16em] text-[#D4AF6A] uppercase">
              Platform Capabilities
            </p>
            <h2 className="mt-3 font-display text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-tight tracking-[-0.02em] text-[#F8F3EA] text-balance">
              Built for the operational rigor of modern digital agencies.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#9AA6BC] sm:text-base">
            Every capability connects brief intelligence with calm, accountable client delivery—without
            bloated project clutter.
          </p>
        </div>

        {/* Marquee Bento Row (2 Primary Capabilities) */}
        <div className="mt-12 grid gap-5 lg:grid-cols-2">
          {featuredItems.map((feature) => (
            <article
              key={feature.id}
              className="flex flex-col justify-between rounded-2xl border border-[#E8D5B5]/18 bg-[#0B1122] p-6 transition-colors duration-150 hover:border-[#D4AF6A]/40 sm:p-8"
            >
              <div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs font-medium tracking-[0.08em] text-[#D4AF6A] uppercase">
                    {feature.subtitle}
                  </span>
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D4AF6A]/30 bg-[#D4AF6A]/10 text-[#EADBC2]">
                    <FeatureIcon name={feature.iconName} className="h-5 w-5" />
                  </span>
                </div>

                <h3 className="mt-5 font-display text-xl font-semibold text-[#F8F3EA] sm:text-2xl">
                  {feature.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#B2BDD0] sm:text-base">
                  {feature.description}
                </p>
              </div>

              <div className="mt-7 border-t border-white/[0.07] pt-4 text-xs text-[#8E9BB3]">
                {feature.id === 'ai-brief-analyst'
                  ? 'Scope extraction · Dependency mapping · Gap detection'
                  : 'Phased milestones · Role assignment · Timeline governance'}
              </div>
            </article>
          ))}
        </div>

        {/* Supporting Capabilities Grid (6 Cards) */}
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {standardItems.map((feature) => (
            <article
              key={feature.id}
              className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0B1122] p-6 transition-colors duration-150 hover:border-[#E8D5B5]/28"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-medium text-[#9AA6BC]">{feature.subtitle}</span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.08] bg-[#070B16] text-[#D4AF6A]">
                    <FeatureIcon name={feature.iconName} className="h-4 w-4" />
                  </span>
                </div>

                <h3 className="mt-4 font-display text-lg font-semibold text-[#F8F3EA]">
                  {feature.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#9AA6BC]">
                  {feature.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
