import React from 'react';

const STUDIO_WORDMARKS = [
  { name: 'ATELIER VANCE', style: 'font-editorial tracking-[0.06em]' },
  { name: 'MERIDIAN DIGITAL', style: 'font-display font-semibold tracking-[0.14em]' },
  { name: 'NORTHBRIDGE', style: 'font-display font-medium tracking-[0.18em]' },
  { name: 'Kestrel Labs', style: 'font-editorial italic tracking-[0.02em]' },
  { name: 'HALCYON STUDIO', style: 'font-display font-semibold tracking-[0.12em]' },
];

export const TrustStrip: React.FC = () => {
  return (
    <section
      aria-label="Agency Credibility"
      className="border-b border-white/[0.06] bg-[#060A15] py-9 sm:py-10"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <p className="text-xs font-medium tracking-[0.14em] text-[#7F8CA6] uppercase whitespace-nowrap shrink-0">
          Crafted for modern digital agencies
        </p>

        <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-[#A5B1C7]">
          {STUDIO_WORDMARKS.map((mark) => (
            <span key={mark.name} className={`${mark.style} opacity-85`}>
              {mark.name}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};
