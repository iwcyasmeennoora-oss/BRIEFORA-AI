import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Compass } from 'lucide-react';

interface HeroSectionProps {
  onNavigate: (path: string) => void;
  onExplorePlatform: () => void;
  onOpenDemo?: () => void;
}

const HERO_PILLARS = [
  { index: '01', label: 'AI Brief Analysis' },
  { index: '02', label: 'Structured Delivery Plans' },
  { index: '03', label: 'Private Client Portals' },
];

export const HeroSection: React.FC<HeroSectionProps> = ({
  onNavigate,
  onExplorePlatform,
}) => {
  const [bgFailed, setBgFailed] = useState(false);

  return (
    <section
      id="home"
      className="relative flex min-h-[calc(100vh-4rem)] items-center overflow-hidden border-b border-white/[0.08] bg-[#070B16] py-16 sm:py-24"
    >
      {/* Prominent Architectural Background Image */}
      {!bgFailed && (
        <motion.div
          initial={{ opacity: 0, scale: 1.03 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
        >
          <img
            src="/src/assets/images/hero_midnight_architecture_1797259443590.jpg"
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setBgFailed(true)}
            className="h-full w-full object-cover object-center opacity-75"
          />
        </motion.div>
      )}

      {/* Balanced Contrast Scrim (preserves architectural depth while keeping typography legible) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#070B16]/72 via-[#070B16]/48 to-[#070B16]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(7,11,22,0.58)_0%,rgba(7,11,22,0.32)_55%,rgba(7,11,22,0.82)_100%)]"
      />

      <div className="relative mx-auto w-full max-w-5xl px-4 text-center sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          {/* Editorial Eyebrow */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="mb-6 flex items-center justify-center gap-4"
          >
            <span aria-hidden="true" className="h-px w-8 bg-[#D4AF6A]/75 sm:w-12" />
            <p className="text-[11px] font-medium tracking-[0.22em] text-[#EAD09F] uppercase sm:text-xs">
              Intelligent Brief-to-Delivery Workspace
            </p>
            <span aria-hidden="true" className="h-px w-8 bg-[#D4AF6A]/75 sm:w-12" />
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="font-editorial text-[clamp(2.75rem,5.4vw,4.75rem)] font-medium leading-[1.06] tracking-[-0.025em] text-[#F8F3EA] drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)] text-balance"
          >
            From Client Vision to{' '}
            <span className="italic text-[#EAD09F]">Project Delivery.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto mt-6 max-w-2xl text-base leading-[1.7] text-[#E2E8F0] drop-shadow-[0_2px_12px_rgba(0,0,0,0.75)] sm:text-[18px]"
          >
            Transform client requirements into structured project plans with AI-powered analysis and
            intelligent delivery management.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="mt-10 flex flex-col items-center justify-center gap-3.5 sm:flex-row"
          >
            <button
              type="button"
              onClick={() => onNavigate('/start-project')}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#D4AF6A] px-7 text-sm font-semibold text-[#070B16] shadow-[0_14px_36px_-10px_rgba(212,175,106,0.5),inset_0_1px_0_rgba(255,255,255,0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#E2BF7D] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F8F3EA] sm:w-auto whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Start Your Project</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onExplorePlatform}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg border border-[#E8D5B5]/40 bg-[#0A1124]/75 backdrop-blur-md px-7 text-sm font-medium text-[#F8F3EA] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D4AF6A]/75 hover:bg-[#111B36]/90 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF6A] sm:w-auto whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Compass className="h-4 w-4 text-[#D4AF6A]" aria-hidden="true" />
              <span>Explore the Platform</span>
            </button>
          </motion.div>
        </div>

        {/* Clean Editorial Signature Anchor */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto mt-16 max-w-3xl border-t border-white/[0.15] pt-8"
        >
          <div className="grid gap-5 sm:grid-cols-3 sm:divide-x sm:divide-white/[0.15]">
            {HERO_PILLARS.map((pillar) => (
              <div
                key={pillar.index}
                className="flex items-center justify-center gap-2.5 text-xs tracking-[0.04em] sm:px-4"
              >
                <span className="font-mono text-[#D4AF6A] tabular-nums">{pillar.index}</span>
                <span aria-hidden="true" className="text-[#7888A6]">
                  ·
                </span>
                <span className="font-medium text-[#F5EAD6]">{pillar.label}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};
