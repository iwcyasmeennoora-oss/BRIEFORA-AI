import React, { useState } from 'react';
import { Check, ArrowRight } from 'lucide-react';
import { PRICING_TIERS } from '../data/landingData';

interface PricingSectionProps {
  onNavigate: (path: string) => void;
}

export const PricingSection: React.FC<PricingSectionProps> = ({ onNavigate }) => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('annual');

  return (
    <section
      id="pricing"
      className="border-b border-white/[0.06] bg-[#080D1B] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <p className="text-xs font-medium tracking-[0.16em] text-[#D4AF6A] uppercase">
              Transparent Plans
            </p>
            <h2 className="mt-3 font-display text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-tight tracking-[-0.02em] text-[#F8F3EA] text-balance">
              Structured workspaces scaled to your agency cadence.
            </h2>
          </div>

          {/* Interactive Billing Cycle Segmented Control */}
          <div
            role="group"
            aria-label="Billing Cycle"
            className="inline-flex w-fit items-center rounded-lg border border-white/[0.08] bg-[#070B16] p-1"
          >
            <button
              type="button"
              onClick={() => setBillingCycle('monthly')}
              aria-pressed={billingCycle === 'monthly'}
              className={`rounded-md px-4 py-2 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#D4AF6A] whitespace-nowrap cursor-pointer ${
                billingCycle === 'monthly'
                  ? 'bg-[#141F3A] text-[#F8F3EA]'
                  : 'text-[#8E9BB3] hover:text-[#F4EFE6]'
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle('annual')}
              aria-pressed={billingCycle === 'annual'}
              className={`rounded-md px-4 py-2 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#D4AF6A] whitespace-nowrap cursor-pointer ${
                billingCycle === 'annual'
                  ? 'bg-[#141F3A] text-[#EADBC2] border border-[#D4AF6A]/30'
                  : 'text-[#8E9BB3] hover:text-[#F4EFE6]'
              }`}
            >
              Annual · Save 20%
            </button>
          </div>
        </div>

        {/* Pricing Tiers */}
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {PRICING_TIERS.map((tier) => {
            const displayedPrice =
              billingCycle === 'annual' ? tier.annualPrice : tier.monthlyPrice;

            return (
              <div
                key={tier.id}
                className={`flex flex-col justify-between rounded-2xl border p-6 sm:p-8 ${
                  tier.highlighted
                    ? 'border-[#D4AF6A]/45 bg-[#0E162C]'
                    : 'border-white/[0.08] bg-[#0B1122]'
                }`}
              >
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-display text-xl font-semibold text-[#F8F3EA]">
                      {tier.name}
                    </h3>
                    {tier.highlighted && (
                      <span className="text-xs font-medium text-[#D4AF6A]">Recommended</span>
                    )}
                  </div>
                  <p className="mt-2 text-sm text-[#9AA6BC]">{tier.audience}</p>

                  <div className="mt-6 border-y border-white/[0.07] py-5">
                    <div className="flex items-baseline gap-2">
                      <span className="font-display text-3xl font-semibold tracking-tight text-[#F8F3EA] tabular-nums sm:text-4xl">
                        {displayedPrice}
                      </span>
                      <span className="text-xs text-[#8E9BB3]">{tier.periodLabel}</span>
                    </div>
                  </div>

                  <ul className="mt-6 space-y-3.5">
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

                <div className="mt-8">
                  <button
                    type="button"
                    onClick={() => onNavigate(`/start-project?plan=${tier.id}`)}
                    className={`inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg px-5 text-sm font-semibold transition-all duration-150 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF6A] cursor-pointer ${
                      tier.highlighted
                        ? 'bg-[#D4AF6A] text-[#070B16] hover:bg-[#E2BF7D]'
                        : 'border border-[#E8D5B5]/25 bg-transparent text-[#F4EFE6] hover:border-[#D4AF6A]/50 hover:bg-white/[0.04]'
                    }`}
                  >
                    <span>{tier.ctaLabel}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
