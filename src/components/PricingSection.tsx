import React from 'react';
import { motion } from 'motion/react';
import { Check, ArrowRight } from 'lucide-react';
import { PRICING_TIERS } from '../data/landingData';
import { LUXURY_EASE, Reveal, VIEWPORT_CONFIG } from './ui/MotionPrimitives';

interface PricingSectionProps {
  onNavigate: (path: string) => void;
}

export const PricingSection: React.FC<PricingSectionProps> = ({ onNavigate }) => {
  return (
    <section
      id="pricing"
      className="border-b border-white/[0.06] bg-[#070B16] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[#D4AF6A]">
            Pricing
          </p>
          <h2 className="font-editorial mt-3 text-[clamp(2rem,3.4vw,2.85rem)] font-medium leading-[1.1] tracking-[-0.015em] text-[#F8F9FA]">
            Structured plans for every <span className="italic text-[#D4AF6A]">agency stage.</span>
          </h2>
        </Reveal>

        <div className="mt-14 grid gap-5 lg:grid-cols-3">
          {PRICING_TIERS.map((tier, index) => {
            const featured = Boolean(tier.highlighted);
            return (
              <motion.div
                key={tier.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_CONFIG}
                transition={{ duration: 0.65, delay: index * 0.09, ease: LUXURY_EASE }}
                className={`flex flex-col justify-between rounded-xl border p-7 transition-all duration-300 hover:-translate-y-1 sm:p-8 ${
                  featured
                    ? 'border-[#D4AF6A]/45 bg-[#0E1529] hover:border-[#D4AF6A]/70 hover:shadow-[0_22px_45px_-26px_rgba(212,175,106,0.28)]'
                    : 'border-white/[0.08] bg-[#0B1122] hover:border-white/[0.2] hover:shadow-[0_20px_40px_-26px_rgba(0,0,0,0.85)]'
                }`}
              >
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-editorial text-[24px] font-medium text-[#F8F9FA]">
                      {tier.tierLabel}
                    </h3>
                    {featured && (
                      <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#D4AF6A]">
                        Popular
                      </span>
                    )}
                  </div>

                  <p className="mt-1.5 text-[13.5px] text-[#8F99AA]">{tier.audience}</p>

                  <div className="my-6 h-px bg-white/[0.08]" />

                  <ul className="space-y-3">
                    {tier.includes.map((point) => (
                      <li key={point} className="flex items-start gap-2.5 text-[13.5px] text-[#CBD5E1]">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF6A]"
                          aria-hidden="true"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-9">
                  <button
                    type="button"
                    onClick={() => onNavigate(`/start-project?plan=${tier.id}`)}
                    className={`group inline-flex h-11 w-full items-center justify-center gap-2 rounded-md px-5 text-[13.5px] font-semibold transition-all duration-200 active:scale-[0.985] cursor-pointer ${
                      featured
                        ? 'bg-[#D4AF6A] text-[#070B16] hover:bg-[#E0BF7E]'
                        : 'border border-white/[0.14] bg-transparent text-[#F8F9FA] hover:border-[#D4AF6A]/45 hover:bg-white/[0.06]'
                    }`}
                  >
                    <span>{tier.ctaLabel}</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
