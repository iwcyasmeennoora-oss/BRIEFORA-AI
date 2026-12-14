import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';

interface FinalCtaSectionProps {
  onNavigate: (path: string) => void;
}

export const FinalCtaSection: React.FC<FinalCtaSectionProps> = ({ onNavigate }) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section className="relative overflow-hidden border-b border-white/[0.06] bg-[#070B16] py-28 sm:py-36">
      {/* Subtle architectural background image with dark contrast scrim */}
      {!imgFailed && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <img
            src="/src/assets/images/agency_studio_preview_1797256865492.jpg"
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#070B16] via-[#070B16]/82 to-[#050811]" />
        </div>
      )}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[340px] w-[620px] rounded-full bg-[#D4AF6A]/[0.08] blur-[130px]"
      />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8"
      >
        <h2 className="mx-auto max-w-3xl font-editorial text-[clamp(2.35rem,4.5vw,3.75rem)] font-medium leading-[1.08] tracking-[-0.02em] text-[#F8F3EA] text-balance">
          Let&apos;s Build Something{' '}
          <span className="italic text-[#E8CFA0]">Amazing Together.</span>
        </h2>

        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={() => onNavigate('/start-project')}
            className="inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-lg bg-[#D4AF6A] px-8 text-sm font-semibold text-[#070B16] shadow-[0_14px_36px_-10px_rgba(212,175,106,0.45),inset_0_1px_0_rgba(255,255,255,0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#E2BF7D] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F8F3EA] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Start Your Project</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </motion.div>
    </section>
  );
};
