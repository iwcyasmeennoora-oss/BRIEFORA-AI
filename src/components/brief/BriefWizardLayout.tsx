import React from 'react';
import { ArrowLeft, Check, ShieldCheck } from 'lucide-react';
import { Logo } from '../Logo';
import { WIZARD_STEPS } from '../../types/briefWizard';

interface BriefWizardLayoutProps {
  currentStep: number;
  highestVisitedStep: number;
  selectedPlan: string | null;
  onSelectStep: (step: number) => void;
  onNavigate: (path: string) => void;
  children: React.ReactNode;
}

const PLAN_LABELS: Record<string, string> = {
  studio: 'Studio Plan',
  agency: 'Agency Plan',
  enterprise: 'Enterprise Plan',
};

export const BriefWizardLayout: React.FC<BriefWizardLayoutProps> = ({
  currentStep,
  highestVisitedStep,
  selectedPlan,
  onSelectStep,
  onNavigate,
  children,
}) => {
  const activeStepMeta = WIZARD_STEPS[currentStep - 1] ?? WIZARD_STEPS[0];
  const progressPercent = Math.round((currentStep / WIZARD_STEPS.length) * 100);
  const planLabel = selectedPlan ? PLAN_LABELS[selectedPlan.toLowerCase()] ?? selectedPlan : null;

  return (
    <div className="flex min-h-screen flex-col bg-[#070B16] text-[#F8F9FA]">
      <header className="border-b border-white/[0.08] bg-[#070B16]">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 min-w-0">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="rounded-md py-1"
              aria-label="Briefora AI Home"
            >
              <Logo />
            </a>

            {planLabel && (
              <span className="hidden border-l border-white/[0.08] pl-4 text-[12.5px] font-medium text-[#94A3B8] sm:inline-block whitespace-nowrap">
                {planLabel}
              </span>
            )}
          </div>

          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-white/[0.14] bg-[#0B1122] px-3.5 text-[13px] font-medium text-[#F8F9FA] transition-colors hover:bg-white/[0.06] whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Home</span>
          </a>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-8 sm:px-6 sm:py-12">
        <nav aria-label="Brief submission progress" className="mb-8 sm:mb-10">
          <div className="sm:hidden">
            <div className="flex items-center justify-between text-[12.5px]">
              <span className="font-mono font-medium text-[#D4AF6A] tabular-nums">
                Step {currentStep} of {WIZARD_STEPS.length}
              </span>
              <span className="font-medium text-[#F8F9FA]">{activeStepMeta.shortLabel}</span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.1]">
              <div
                className="h-full rounded-full bg-[#D4AF6A] transition-all duration-300 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          <ol className="hidden sm:grid sm:grid-cols-7 sm:gap-2">
            {WIZARD_STEPS.map((step) => {
              const isActive = step.number === currentStep;
              const isCompleted = step.number < currentStep;
              const isReachable = step.number <= highestVisitedStep;

              return (
                <li key={step.number} className="relative">
                  <button
                    type="button"
                    disabled={!isReachable}
                    onClick={() => isReachable && onSelectStep(step.number)}
                    aria-current={isActive ? 'step' : undefined}
                    className={`group flex w-full flex-col items-start rounded-md px-1 py-2 text-left transition-colors ${
                      isReachable ? 'cursor-pointer' : 'cursor-default opacity-50'
                    }`}
                  >
                    <div className="flex w-full items-center gap-2">
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border font-mono text-[11px] tabular-nums transition-colors ${
                          isActive
                            ? 'border-[#D4AF6A]/55 bg-[#D4AF6A] font-medium text-[#070B16]'
                            : isCompleted
                              ? 'border-[#D4AF6A]/40 bg-[#D4AF6A]/10 text-[#D4AF6A]'
                              : 'border-white/[0.14] bg-[#0B1122] text-[#8F99AA]'
                        }`}
                      >
                        {isCompleted ? (
                          <Check className="h-3.5 w-3.5 stroke-[2.25]" aria-hidden="true" />
                        ) : (
                          step.number
                        )}
                      </span>
                      <span
                        className={`h-px flex-1 ${
                          step.number === WIZARD_STEPS.length
                            ? 'bg-transparent'
                            : isCompleted
                              ? 'bg-[#D4AF6A]/15'
                              : 'bg-white/[0.1]'
                        }`}
                        aria-hidden="true"
                      />
                    </div>
                    <span
                      className={`mt-2 text-[11.5px] leading-tight transition-colors ${
                        isActive
                          ? 'font-semibold text-[#F8F9FA]'
                          : isCompleted
                            ? 'text-[#CBD5E1] group-hover:text-[#F8F9FA]'
                            : 'text-[#667085]'
                      }`}
                    >
                      {step.shortLabel}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        <div className="mb-7 sm:mb-8">
          <p className="font-mono text-[12px] font-medium text-[#D4AF6A] tabular-nums">
            Step {activeStepMeta.number} of {WIZARD_STEPS.length}
          </p>
          <h1 className="mt-1.5 font-editorial text-[28px] font-semibold leading-tight tracking-[-0.025em] text-[#F8F9FA] sm:text-[32px]">
            {activeStepMeta.title}
          </h1>
          <p className="mt-2 max-w-2xl text-[14.5px] leading-relaxed text-[#94A3B8]">
            {activeStepMeta.subtitle}
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-6 sm:p-9">
          {children}
        </div>

        <div className="mt-6 flex items-center justify-center gap-2 text-center text-[12px] text-[#8F99AA]">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#D4AF6A]" aria-hidden="true" />
          <span>Protected Client Intake · Submitted briefs are securely saved to your workspace.</span>
        </div>
      </main>
    </div>
  );
};
