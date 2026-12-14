import React from 'react';
import { motion } from 'motion/react';
import { Check, ArrowRight } from 'lucide-react';
import { PRICING_TIERS } from '../data/landingData';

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
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-2xl"
        >
          <p className="text-xs font-medium tracking-[0.18em] text-[#D4AF6A] uppercase">
            Plans
          </p>
          <h2 className="mt-3 font-editorial text-[clamp(2.1rem,3.6vw,3.1rem)] font-medium leading-[1.1] tracking-[-0.02em] text-[#F8F3EA] text-balance">
            Structured editions for{' '}
            <span className="italic text-[#E8CFA0]">every agency stage.</span>
          </h2>
        </motion.div>

        {/* Minimal 3-Column Architectural Plan Strip */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="mt-14 grid overflow-hidden rounded-2xl border border-[#E8D5B5]/18 bg-[#0A1022] divide-y divide-white/[0.08] lg:grid-cols-3 lg:divide-x lg:divide-y-0"
        >
          {PRICING_TIERS.map((tier) => (
            <div
              key={tier.id}
              className={`flex flex-col justify-between p-7 transition-colors duration-200 sm:p-9 ${
                tier.highlighted
                  ? 'bg-[#0E1730] border-t-2 border-t-[#D4AF6A]'
                  : 'bg-[#0A1022] hover:bg-[#0C1327]'
              }`}
            >
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-display text-2xl font-semibold text-[#F8F3EA]">
                    {tier.name}
                  </h3>
                  {tier.highlighted && (
                    <span className="text-xs font-medium text-[#D4AF6A]">Recommended</span>
                  )}
                </div>

                <p className="mt-2 text-sm text-[#9AA6BC]">{tier.audience}</p>

                <div className="mt-7 border-y border-white/[0.07] py-4">
                  <span className="font-editorial text-2xl font-medium text-[#EADBC2]">
                    {tier.tierLabel}
                  </span>
                </div>

                <ul className="mt-7 space-y-3.5">
                  {tier.includes.map((point) => (
                    <li key={point} className="flex items-start gap-3 text-sm text-[#CFD8E7]">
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
                  className={`inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg px-5 text-sm font-semibold transition-all duration-150 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF6A] cursor-pointer ${
                    tier.highlighted
                      ? 'bg-[#D4AF6A] text-[#070B16] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] hover:bg-[#E2BF7D]'
                      : 'border border-[#E8D5B5]/25 bg-transparent text-[#F4EFE6] hover:border-[#D4AF6A]/50 hover:bg-white/[0.04]'
                  }`}
                >
                  <span>{tier.ctaLabel}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};
