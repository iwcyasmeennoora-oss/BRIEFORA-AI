import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Reveal } from './ui/MotionPrimitives';

interface FinalCtaSectionProps {
  onNavigate: (path: string) => void;
}

export const FinalCtaSection: React.FC<FinalCtaSectionProps> = ({ onNavigate }) => {
  return (
    <section className="border-b border-white/[0.06] bg-[#070B16] py-24 sm:py-28 lg:py-32">
      <Reveal y={22} className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
        <h2 className="font-editorial text-[clamp(2.4rem,5vw,4.2rem)] font-medium leading-[1.08] tracking-[-0.02em] text-[#F8F9FA]">
          Let&rsquo;s Build Something
          <br />
          <span className="italic text-[#D4AF6A]">Amazing</span> Together.
        </h2>

        <div className="mt-9 flex justify-center">
          <button
            type="button"
            onClick={() => onNavigate('/start-project')}
            className="group inline-flex h-11 items-center justify-center gap-2 rounded-md bg-[#D4AF6A] px-7 text-[13.5px] font-semibold text-[#070B16] shadow-[0_8px_24px_-10px_rgba(212,175,106,0.45)] transition-all duration-200 hover:bg-[#E0BF7E] active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF6A]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070B16] whitespace-nowrap cursor-pointer"
          >
            <span>Start Your Project</span>
            <ArrowRight
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </button>
        </div>
      </Reveal>
    </section>
  );
};
