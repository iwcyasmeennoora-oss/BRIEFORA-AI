import React from 'react';
import { Shield, KeyRound, LockKeyhole } from 'lucide-react';
import { SECURITY_PILLARS } from '../data/landingData';

const PILLAR_ICONS = [Shield, KeyRound, LockKeyhole];

export const SecuritySection: React.FC = () => {
  return (
    <section
      id="security"
      className="border-b border-white/[0.06] bg-[#070B16] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[#D4AF6A]">
              Security &amp; Privacy
            </p>
            <h2 className="font-editorial mt-3 text-[clamp(2rem,3.4vw,2.85rem)] font-medium leading-[1.1] tracking-[-0.015em] text-[#F8F9FA]">
              Client trust protected
              <br />
              at <span className="italic text-[#D4AF6A]">every layer.</span>
            </h2>
            <p className="mt-4 max-w-md text-[14.5px] leading-relaxed text-[#8F99AA]">
              Built to keep sensitive client briefs, internal plans, and shared deliverables
              strictly governed.
            </p>
          </div>

          <div className="space-y-4 lg:col-span-7">
            {SECURITY_PILLARS.map((pillar, idx) => {
              const Icon = PILLAR_ICONS[idx] ?? Shield;
              return (
                <div
                  key={pillar.title}
                  className="flex items-start gap-4 rounded-xl border border-white/[0.08] bg-[#0B1122] p-6"
                >
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/[0.1] bg-[#070B16] text-[#D4AF6A]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-sans text-[15.5px] font-semibold text-[#F8F9FA]">
                      {pillar.title}
                    </h3>
                    <p className="mt-1.5 text-[14px] leading-relaxed text-[#8F99AA]">
                      {pillar.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
