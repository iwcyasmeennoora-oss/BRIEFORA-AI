import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Play } from 'lucide-react';
import heroArchImg from '../assets/images/hero_midnight_architecture_1797259443590.jpg';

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
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section
      id="home"
      className="relative flex min-h-[calc(100vh-4rem)] flex-col justify-between overflow-hidden border-b border-white/[0.07] bg-[#070B16]"
    >
      {/* Full-bleed midnight architecture backdrop matching video */}
      <div className="pointer-events-none absolute inset-0">
        {!imgFailed && (
          <img
            src={heroArchImg}
            alt=""
            aria-hidden="true"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover object-center opacity-35"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#070B16]/85 via-[#070B16]/70 to-[#070B16]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#070B16]/85 via-transparent to-[#070B16]/85"
        />
      </div>

      {/* Centered Editorial Hero Copy */}
      <div className="relative z-10 mx-auto flex flex-1 max-w-4xl flex-col items-center justify-center px-4 py-20 text-center sm:px-6 lg:px-8">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="font-mono text-[11.5px] font-medium uppercase tracking-[0.2em] text-[#D4AF6A]"
        >
          Intelligent Brief-to-Delivery Workspace
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
          className="font-editorial mt-5 text-[clamp(2.9rem,6vw,5.15rem)] font-medium leading-[1.06] tracking-[-0.02em] text-[#F8F9FA]"
        >
          From Client Vision
          <br />
          to <span className="italic text-[#D4AF6A]">Project Delivery.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          className="mt-6 max-w-xl text-[15.5px] leading-[1.7] text-[#A8B2C1] sm:text-[16.5px]"
        >
          Transform client requirements into structured project plans with AI-powered analysis and
          intelligent delivery management.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="mt-9 flex flex-wrap items-center justify-center gap-3.5"
        >
          <button
            type="button"
            onClick={() => onNavigate('/start-project')}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-[#D4AF6A] px-6 text-[13.5px] font-semibold text-[#070B16] transition-colors duration-150 hover:bg-[#E0BF7E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF6A]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070B16] whitespace-nowrap cursor-pointer"
          >
            <span>Start Your Project</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onExplorePlatform}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-white/[0.16] bg-[#0B1122]/75 px-6 text-[13.5px] font-medium text-[#F8F9FA] backdrop-blur-sm transition-colors duration-150 hover:border-[#D4AF6A]/45 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF6A]/40 whitespace-nowrap cursor-pointer"
          >
            <Play className="h-3.5 w-3.5 fill-current text-[#D4AF6A]" aria-hidden="true" />
            <span>Explore the Platform</span>
          </button>
        </motion.div>
      </div>

      {/* Bottom 3-Column Strip matching video */}
      <div className="relative z-10 border-t border-white/[0.07] bg-[#070B16]/75 backdrop-blur-sm">
        <div className="mx-auto grid max-w-5xl divide-y divide-white/[0.07] px-4 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-6 lg:px-8">
          {HERO_PILLARS.map((pillar) => (
            <div
              key={pillar.index}
              className="flex items-center justify-center gap-3 py-5 text-[13px]"
            >
              <span className="font-mono text-[11.5px] text-[#D4AF6A] tabular-nums">
                {pillar.index}
              </span>
              <span className="font-medium text-[#E2E8F0]">{pillar.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
