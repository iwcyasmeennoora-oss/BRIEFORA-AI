import React, { useState } from 'react';
import { FileText, Sparkles, CheckSquare, Layers, Send } from 'lucide-react';
import { WORKFLOW_STEPS, WorkflowStep } from '../data/landingData';

const StepIcon: React.FC<{ name: WorkflowStep['iconName']; className?: string }> = ({
  name,
  className = 'h-5 w-5',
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
  const [selectedStep, setSelectedStep] = useState<string>(WORKFLOW_STEPS[0].number);

  const activeStep =
    WORKFLOW_STEPS.find((step) => step.number === selectedStep) ?? WORKFLOW_STEPS[0];

  return (
    <section
      id="how-it-works"
      className="border-b border-white/[0.06] bg-[#080D1B] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-[0.16em] text-[#D4AF6A] uppercase">
            How It Works
          </p>
          <h2 className="mt-3 font-display text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-tight tracking-[-0.02em] text-[#F8F3EA] text-balance">
            From raw client brief to confident delivery in five structured stages.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#A8B4CA]">
            Every project follows a disciplined sequence that preserves agency oversight while
            eliminating manual scoping friction.
          </p>
        </div>

        {/* 5-Step Interactive Grid */}
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {WORKFLOW_STEPS.map((step) => {
            const isSelected = step.number === selectedStep;
            return (
              <button
                key={step.number}
                type="button"
                onClick={() => setSelectedStep(step.number)}
                aria-pressed={isSelected}
                className={`group flex flex-col justify-between rounded-xl border p-5 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF6A] cursor-pointer ${
                  isSelected
                    ? 'border-[#D4AF6A]/55 bg-[#101933] shadow-[0_14px_32px_-16px_rgba(212,175,106,0.22)]'
                    : 'border-white/[0.08] bg-[#0B1224] hover:border-[#E8D5B5]/25 hover:bg-[#0E162C]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span
                      className={`font-mono text-xs font-medium tabular-nums ${
                        isSelected ? 'text-[#D4AF6A]' : 'text-[#7F8CA6] group-hover:text-[#DFC79F]'
                      }`}
                    >
                      {step.number}.
                    </span>
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
                        isSelected
                          ? 'border-[#D4AF6A]/40 bg-[#D4AF6A]/12 text-[#EADBC2]'
                          : 'border-white/[0.08] bg-[#070B16] text-[#9AA6BC] group-hover:text-[#EADBC2]'
                      }`}
                    >
                      <StepIcon name={step.iconName} className="h-4 w-4" />
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-base font-semibold text-[#F8F3EA]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#9AA6BC]">{step.summary}</p>
                </div>

                <div className="mt-5 pt-3 border-t border-white/[0.06] text-xs font-medium">
                  <span className={isSelected ? 'text-[#D4AF6A]' : 'text-[#7F8CA6]'}>
                    {isSelected ? 'Selected stage' : 'Inspect stage'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Focused Stage Detail Bar */}
        <div className="mt-6 rounded-xl border border-[#E8D5B5]/14 bg-[#0B1224] px-5 py-5 sm:px-7 sm:py-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#D4AF6A]/35 bg-[#D4AF6A]/10 text-[#EADBC2]">
                <StepIcon name={activeStep.iconName} className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-medium text-[#D4AF6A]">
                  Stage {activeStep.number} — {activeStep.title}
                </p>
                <p className="mt-1 max-w-3xl text-sm leading-relaxed text-[#D4DCEA] sm:text-[15px]">
                  {activeStep.detail}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
