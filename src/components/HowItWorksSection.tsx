import React from 'react';
import { motion } from 'motion/react';
import { FileText, Sparkles, CheckSquare, Layers, Send } from 'lucide-react';
import { WORKFLOW_STEPS, WorkflowStep } from '../data/landingData';
import { LUXURY_EASE, Reveal, VIEWPORT_CONFIG } from './ui/MotionPrimitives';

const StepIcon: React.FC<{ name: WorkflowStep['iconName'] }> = ({ name }) => {
  switch (name) {
    case 'file-text':
      return <FileText className="h-4.5 w-4.5" aria-hidden="true" />;
    case 'sparkles':
      return <Sparkles className="h-4.5 w-4.5" aria-hidden="true" />;
    case 'check-square':
      return <CheckSquare className="h-4.5 w-4.5" aria-hidden="true" />;
    case 'layers':
      return <Layers className="h-4.5 w-4.5" aria-hidden="true" />;
    case 'send':
      return <Send className="h-4.5 w-4.5" aria-hidden="true" />;
  }
};

export const HowItWorksSection: React.FC = () => {
  return (
    <section
      id="how-it-works"
      className="border-b border-white/[0.06] bg-[#070B16] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-2xl">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[#D4AF6A]">
            Process
          </p>
          <h2 className="font-editorial mt-3 text-[clamp(2rem,3.6vw,3rem)] font-medium leading-[1.1] tracking-[-0.015em] text-[#F8F9FA]">
            Five clear stages
            <br />
            from <span className="italic text-[#D4AF6A]">brief to delivery.</span>
          </h2>
        </Reveal>

        <div className="relative mt-14">
          <motion.div
            aria-hidden="true"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={VIEWPORT_CONFIG}
            transition={{ duration: 0.95, delay: 0.12, ease: LUXURY_EASE }}
            className="pointer-events-none absolute top-5 right-6 left-6 hidden h-px origin-left bg-white/[0.12] lg:block"
          />

          <ol className="relative grid gap-9 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 lg:gap-8">
            {WORKFLOW_STEPS.map((step, index) => (
              <motion.li
                key={step.number}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_CONFIG}
                transition={{
                  duration: 0.6,
                  delay: 0.12 + index * 0.08,
                  ease: LUXURY_EASE,
                }}
                className="group flex flex-col"
              >
                <div className="relative z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/[0.14] bg-[#0B1122] text-[#D4AF6A] transition-all duration-300 group-hover:-translate-y-0.5 group-hover:border-[#D4AF6A]/55 group-hover:bg-[#10182D]">
                  <StepIcon name={step.iconName} />
                </div>

                <span className="mt-5 font-mono text-[11.5px] text-[#D4AF6A] tabular-nums">
                  {step.number}
                </span>
                <h3 className="mt-1.5 font-sans text-[16px] font-semibold text-[#F8F9FA]">
                  {step.title}
                </h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-[#8F99AA]">
                  {step.summary}
                </p>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};
