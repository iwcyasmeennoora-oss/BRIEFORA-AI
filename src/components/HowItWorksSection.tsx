import React from 'react';
import { motion } from 'motion/react';
import { FileText, Sparkles, CheckSquare, Layers, Send } from 'lucide-react';
import { WORKFLOW_STEPS, WorkflowStep } from '../data/landingData';

const StepIcon: React.FC<{ name: WorkflowStep['iconName']; className?: string }> = ({
  name,
  className = 'h-4 w-4',
}) => {
  switch (name) {
    case 'file-text':
      return <FileText className={className} aria-hidden="true" />;
    case 'sparkles':
      return <Sparkles className={className} aria-hidden="true" />;
    case 'check-square':
      return <CheckSquare className={className} aria-hidden="true" />;
    case 'layers':
      return <Layers className={className} aria-hidden="true" />;
    case 'send':
      return <Send className={className} aria-hidden="true" />;
  }
};

export const HowItWorksSection: React.FC = () => {
  return (
    <section
      id="how-it-works"
      className="border-b border-white/[0.06] bg-[#070B16] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-2xl"
        >
          <p className="text-xs font-medium tracking-[0.18em] text-[#D4AF6A] uppercase">
            How It Works
          </p>
          <h2 className="mt-3 font-editorial text-[clamp(2.1rem,3.6vw,3.1rem)] font-medium leading-[1.1] tracking-[-0.02em] text-[#F8F3EA] text-balance">
            Five clear stages from{' '}
            <span className="italic text-[#E8CFA0]">brief to delivery.</span>
          </h2>
        </motion.div>

        {/* Clean Horizontal Process (Desktop) / Vertical Timeline (Mobile) */}
        <div className="relative mt-16">
          <div
            aria-hidden="true"
            className="hidden lg:block absolute top-5 left-5 right-5 h-px bg-gradient-to-r from-[#D4AF6A]/45 via-[#E8D5B5]/20 to-[#D4AF6A]/45"
          />

          <ol className="relative grid gap-10 lg:grid-cols-5 lg:gap-8">
            {WORKFLOW_STEPS.map((step, index) => (
              <motion.li
                key={step.number}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.45,
                  delay: index * 0.06,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="group relative flex items-start gap-5 lg:block lg:gap-0"
              >
                <div className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#D4AF6A]/40 bg-[#0B1224] text-[#EADBC2] transition-all duration-200 group-hover:scale-105 group-hover:border-[#D4AF6A] group-hover:bg-[#131E3A]">
                  <StepIcon name={step.iconName} className="h-4 w-4" />
                </div>

                <div className="lg:mt-6">
                  <span className="font-mono text-xs text-[#D4AF6A] tabular-nums">
                    {step.number}
                  </span>
                  <h3 className="mt-1.5 font-display text-lg font-semibold text-[#F8F3EA]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#9AA6BC]">{step.summary}</p>
                </div>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};
