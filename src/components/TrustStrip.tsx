import React from 'react';

const STUDIO_WORDMARKS = [
  { name: 'ATELIER VANCE', style: 'font-sans font-semibold tracking-[0.16em]' },
  { name: 'MERIDIAN DIGITAL', style: 'font-sans font-medium tracking-[0.14em]' },
  { name: 'NORTHBRIDGE', style: 'font-sans font-semibold tracking-[0.18em]' },
  { name: 'Kestrel Labs', style: 'font-editorial text-[16px] italic' },
  { name: 'HALCYON STUDIO', style: 'font-sans font-medium tracking-[0.14em]' },
];

export const TrustStrip: React.FC = () => {
  return (
    <section
      aria-label="Agency Credibility"
      className="border-b border-white/[0.06] bg-[#080D1B] py-7"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#667085] whitespace-nowrap shrink-0">
          Trusted by modern digital agencies
        </p>

        <div className="flex flex-wrap items-center gap-x-8 gap-y-2.5 text-[12px] text-[#8F99AA]">
          {STUDIO_WORDMARKS.map((mark) => (
            <span key={mark.name} className={mark.style}>
              {mark.name}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};
