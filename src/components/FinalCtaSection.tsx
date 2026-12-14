import React from 'react';
import { ArrowRight } from 'lucide-react';

interface FinalCtaSectionProps {
  onNavigate: (path: string) => void;
}

export const FinalCtaSection: React.FC<FinalCtaSectionProps> = ({ onNavigate }) => {
  return (
    <section className="relative overflow-hidden border-b border-white/[0.06] bg-[#070B16] py-20 sm:py-24 lg:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[320px] w-[620px] rounded-full bg-[#D4AF6A]/[0.06] blur-[110px]"
      />

      <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-[#E8D5B5]/20 bg-[#0B1122] px-6 py-12 sm:px-12 sm:py-16">
          <p className="text-xs font-medium tracking-[0.16em] text-[#D4AF6A] uppercase">
            Begin With Clarity
          </p>
          <h2 className="mx-auto mt-3 max-w-2xl font-display text-[clamp(1.85rem,3.6vw,2.85rem)] font-semibold leading-[1.12] tracking-[-0.02em] text-[#F8F3EA] text-balance">
            Let&apos;s Build Something Amazing Together
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[#A8B4CA]">
            Bring structure to every client brief, align your delivery team, and present every
            milestone with confidence.
          </p>

          <div className="mt-8 flex justify-center">
            <button
              type="button"
              onClick={() => onNavigate('/start-project')}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-[#D4AF6A] px-7 py-3 text-sm font-semibold text-[#070B16] transition-all duration-150 hover:bg-[#E2BF7D] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F8F3EA] cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Start Your Project</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
