import React from 'react';
import { motion } from 'motion/react';
import { FileText, Sparkles, CheckSquare, Layers, Send } from 'lucide-react';
import { WORKFLOW_STEPS, WorkflowStep } from '../data/landingData';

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
        <div className="max-w-2xl">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[#D4AF6A]">
            Process
          </p>
          <h2 className="font-editorial mt-3 text-[clamp(2rem,3.6vw,3rem)] font-medium leading-[1.1] tracking-[-0.015em] text-[#F8F9FA]">
            Five clear stages
            <br />
            from <span className="italic text-[#D4AF6A]">brief to delivery.</span>
          </h2>
        </div>

        <div className="relative mt-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-5 right-6 left-6 hidden h-px bg-white/[0.1] lg:block"
          />

          <ol className="relative grid gap-9 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 lg:gap-8">
            {WORKFLOW_STEPS.map((step, index) => (
              <motion.li
                key={step.number}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.4,
                  delay: index * 0.05,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="flex flex-col"
              >
                <div className="relative z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/[0.14] bg-[#0B1122] text-[#D4AF6A]">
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
