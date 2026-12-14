import React from 'react';
import { motion } from 'motion/react';
import { Shield, KeyRound, LockKeyhole } from 'lucide-react';
import { SECURITY_PILLARS } from '../data/landingData';

const PILLAR_ICONS = [Shield, KeyRound, LockKeyhole];

export const SecuritySection: React.FC = () => {
  return (
    <section
      id="security"
      className="border-b border-white/[0.06] bg-[#080D1B] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          {/* Left Column */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <p className="text-xs font-medium tracking-[0.18em] text-[#D4AF6A] uppercase">
              Security &amp; Privacy
            </p>
            <h2 className="mt-3 font-editorial text-[clamp(2.1rem,3.4vw,3rem)] font-medium leading-[1.1] tracking-[-0.02em] text-[#F8F3EA] text-balance">
              Client trust protected at{' '}
              <span className="italic text-[#E8CFA0]">every layer.</span>
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-[#A8B4CA]">
              Built to keep sensitive client briefs, internal plans, and shared deliverables strictly
              governed.
            </p>
          </motion.div>

          {/* Right Column: Three Concise Trust Points */}
          <div className="lg:col-span-7">
            <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
              {SECURITY_PILLARS.map((pillar, idx) => {
                const Icon = PILLAR_ICONS[idx] ?? Shield;
                return (
                  <motion.div
                    key={pillar.title}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.4,
                      delay: idx * 0.08,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="flex items-start gap-5 py-6 sm:py-7"
                  >
                    <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#D4AF6A]/30 bg-[#0C1326] text-[#EADBC2]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="font-display text-lg font-semibold text-[#F8F3EA]">
                        {pillar.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#9AA6BC] sm:text-base">
                        {pillar.description}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
