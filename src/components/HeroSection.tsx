import React, { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowRight, Play } from 'lucide-react';
import heroArchImg from '../assets/images/hero_midnight_architecture_1797259443590.jpg';
import { LUXURY_EASE } from './ui/MotionPrimitives';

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
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '12%']);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1, 1.05]);
  const copyY = useTransform(scrollYProgress, [0, 1], ['0%', '10%']);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.78], [1, 0.25]);

  return (
    <section
      ref={sectionRef}
      id="home"
      className="relative flex min-h-[calc(100vh-4rem)] flex-col justify-between overflow-hidden border-b border-white/[0.07] bg-[#070B16]"
    >
      {/* Full-bleed midnight architecture backdrop — clearly visible with gentle parallax */}
      <motion.div
        style={{ y: bgY, scale: bgScale }}
        className="pointer-events-none absolute inset-0 will-change-transform"
      >
        {!imgFailed && (
          <motion.img
            src={heroArchImg}
            alt=""
            aria-hidden="true"
            onError={() => setImgFailed(true)}
            initial={{ opacity: 0.7, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.4, ease: LUXURY_EASE }}
            className="h-full w-full object-cover object-[center_45%] brightness-[0.94] contrast-[1.05] saturate-[1.04]"
          />
        )}
        {/* Localized center radial scrim for crisp text contrast while keeping side architecture vivid */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_58%_54%_at_50%_48%,rgba(7,11,22,0.68)_0%,rgba(7,11,22,0.34)_60%,rgba(7,11,22,0.12)_100%)]"
        />
        {/* Delicate top & bottom edge fades to blend seamlessly with navbar and pillar strip */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#070B16]/65 via-transparent via-40% to-[#070B16]/88"
        />
      </motion.div>

      {/* Centered Editorial Hero Copy */}
      <motion.div
        style={{ y: copyY, opacity: copyOpacity }}
        className="relative z-10 mx-auto flex flex-1 max-w-4xl flex-col items-center justify-center px-4 py-20 text-center sm:px-6 lg:px-8 will-change-transform"
      >
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.08, ease: LUXURY_EASE }}
          className="font-mono text-[11.5px] font-medium uppercase tracking-[0.22em] text-[#DFBE7B] [text-shadow:0_2px_16px_rgba(7,11,22,0.85)]"
        >
          Intelligent Brief-to-Delivery Workspace
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.16, ease: LUXURY_EASE }}
          className="font-editorial mt-5 text-[clamp(2.9rem,6vw,5.15rem)] font-medium leading-[1.06] tracking-[-0.02em] text-[#F8F7F4] [text-shadow:0_4px_28px_rgba(7,11,22,0.75)]"
        >
          From Client Vision
          <br />
          to <span className="italic text-[#DFBE7B]">Project Delivery.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.28, ease: LUXURY_EASE }}
          className="mt-6 max-w-xl text-[15.5px] leading-[1.7] text-[#D7DFEA] [text-shadow:0_2px_18px_rgba(7,11,22,0.85)] sm:text-[16.5px]"
        >
          Transform client requirements into structured project plans with AI-powered analysis and
          intelligent delivery management.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.38, ease: LUXURY_EASE }}
          className="mt-9 flex flex-wrap items-center justify-center gap-3.5"
        >
          <button
            type="button"
            onClick={() => onNavigate('/start-project')}
            className="group inline-flex h-11 items-center justify-center gap-2 rounded-md bg-[#D8B46A] px-6 text-[13.5px] font-semibold text-[#070B16] shadow-[0_8px_24px_-8px_rgba(216,180,106,0.45)] transition-all duration-200 hover:bg-[#E4C582] active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B46A]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070B16] whitespace-nowrap cursor-pointer"
          >
            <span>Start Your Project</span>
            <ArrowRight
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            onClick={onExplorePlatform}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-white/[0.24] bg-[#070B16]/55 px-6 text-[13.5px] font-medium text-[#F8F7F4] backdrop-blur-md transition-all duration-200 hover:border-[#D8B46A]/55 hover:bg-[#0B1122]/75 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B46A]/45 whitespace-nowrap cursor-pointer"
          >
            <Play className="h-3.5 w-3.5 fill-current text-[#D8B46A]" aria-hidden="true" />
            <span>Explore the Platform</span>
          </button>
        </motion.div>
      </motion.div>

      {/* Bottom 3-Column Strip with refined glass translucency */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.75, delay: 0.48, ease: LUXURY_EASE }}
        className="relative z-10 border-t border-white/[0.1] bg-[#070B16]/62 backdrop-blur-md"
      >
        <div className="mx-auto grid max-w-5xl divide-y divide-white/[0.08] px-4 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-6 lg:px-8">
          {HERO_PILLARS.map((pillar) => (
            <div
              key={pillar.index}
              className="flex items-center justify-center gap-3 py-5 text-[13px]"
            >
              <span className="font-mono text-[11.5px] text-[#D8B46A] tabular-nums">
                {pillar.index}
              </span>
              <span className="font-medium text-[#EDEFF3]">{pillar.label}</span>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  );
};
