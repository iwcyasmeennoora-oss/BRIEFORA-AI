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
          {/* Left Column: Security & Privacy Narrative */}
          <div className="lg:col-span-5">
            <p className="text-xs font-medium tracking-[0.16em] text-[#D4AF6A] uppercase">
              Privacy & Access Control
            </p>
            <h2 className="mt-3 font-display text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-tight tracking-[-0.02em] text-[#F8F3EA] text-balance">
              Client confidentiality enforced at every layer of delivery.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#A8B4CA]">
              Agencies are trusted with unreleased roadmaps, commercial briefs, and proprietary
              client strategy. BRIEFORA AI is engineered to keep every client record private,
              compartmentalized, and governed by explicit role permissions.
            </p>

            <div className="mt-8 rounded-xl border border-[#E8D5B5]/16 bg-[#0B1122] p-5">
              <p className="text-xs font-medium text-[#D4AF6A]">Data Handling Standard</p>
              <p className="mt-2 text-sm leading-relaxed text-[#D6DFEE]">
                Client briefs and internal agency working plans remain strictly separated. Clients
                only access approved milestones and deliverables shared to their portal.
              </p>
            </div>
          </div>

          {/* Right Column: Three Structured Security Pillars */}
          <div className="lg:col-span-7">
            <div className="divide-y divide-white/[0.08] rounded-2xl border border-white/[0.08] bg-[#0B1122]">
              {SECURITY_PILLARS.map((pillar, idx) => {
                const Icon = PILLAR_ICONS[idx] ?? Shield;
                return (
                  <div key={pillar.title} className="flex items-start gap-4 p-6 sm:p-7">
                    <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#D4AF6A]/30 bg-[#D4AF6A]/10 text-[#EADBC2]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="font-display text-lg font-semibold text-[#F8F3EA]">
                        {pillar.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#9AA6BC] sm:text-[15px]">
                        {pillar.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
