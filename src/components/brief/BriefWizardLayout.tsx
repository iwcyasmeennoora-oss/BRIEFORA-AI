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
    <div className="relative flex min-h-screen flex-col bg-[#070B16] text-[#F4EFE6]">
      {/* Subtle ambient champagne radiance */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 h-[420px] w-[780px] rounded-full bg-[#D4AF6A]/[0.045] blur-[140px]"
      />

      {/* Top Bar */}
      <header className="relative z-10 border-b border-white/[0.07] bg-[#070B16]/90 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="rounded-md py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AF6A]"
              aria-label="BRIEFORA AI Home"
            >
              <Logo />
            </a>

            {planLabel && (
              <span className="hidden border-l border-white/10 pl-4 text-xs tracking-wide text-[#D4AF6A] sm:inline-block">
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
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-white/10 px-3.5 text-xs font-medium text-[#D6DFEE] transition-colors hover:border-[#D4AF6A]/45 hover:text-[#F8F3EA] focus-visible:outline-2 focus-visible:outline-[#D4AF6A] whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Return to Homepage</span>
          </a>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-8 sm:px-6 sm:py-12">
        {/* Progress Indicator */}
        <nav aria-label="Brief submission progress" className="mb-8 sm:mb-10">
          {/* Mobile compact progress */}
          <div className="sm:hidden">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono uppercase tracking-[0.14em] text-[#D4AF6A]">
                Step {currentStep} of {WIZARD_STEPS.length}
              </span>
              <span className="font-medium text-[#F8F3EA]">{activeStepMeta.shortLabel}</span>
            </div>
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
              <div
                className="h-full rounded-full bg-[#D4AF6A] transition-all duration-300 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Desktop 7-step horizontal stepper */}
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
                    className={`group flex w-full flex-col items-start text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF6A] rounded-lg px-1.5 py-2 ${
                      isReachable ? 'cursor-pointer' : 'cursor-default opacity-50'
                    }`}
                  >
                    <div className="flex w-full items-center gap-2">
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[11px] font-mono transition-colors ${
                          isActive
                            ? 'border-[#D4AF6A] bg-[#D4AF6A] font-semibold text-[#070B16]'
                            : isCompleted
                              ? 'border-[#D4AF6A]/60 bg-[#D4AF6A]/12 text-[#D4AF6A]'
                              : 'border-white/15 bg-white/[0.03] text-[#8E9BB3]'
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
                              ? 'bg-[#D4AF6A]/40'
                              : 'bg-white/[0.08]'
                        }`}
                        aria-hidden="true"
                      />
                    </div>
                    <span
                      className={`mt-2 text-[11px] leading-tight transition-colors ${
                        isActive
                          ? 'font-medium text-[#F8F3EA]'
                          : isCompleted
                            ? 'text-[#D6DFEE] group-hover:text-[#F8F3EA]'
                            : 'text-[#7F8CA6]'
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

        {/* Step Heading */}
        <div className="mb-7 sm:mb-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#D4AF6A]">
            Step {activeStepMeta.number} of {WIZARD_STEPS.length}
          </p>
          <h1 className="font-editorial mt-2 text-3xl font-normal tracking-[-0.02em] text-[#F8F3EA] sm:text-4xl">
            {activeStepMeta.title}
          </h1>
          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#A8B4CA] sm:text-[15px]">
            {activeStepMeta.subtitle}
          </p>
        </div>

        {/* Wizard Card Surface */}
        <div className="rounded-2xl border border-[#E8D5B5]/16 bg-[#0B1122] p-6 shadow-[0_28px_80px_-28px_rgba(0,0,0,0.85)] sm:p-9">
          {children}
        </div>

        {/* Quiet Demo Notice */}
        <div className="mt-6 flex items-center justify-center gap-2 text-center text-xs text-[#7F8CA6]">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#D4AF6A]" aria-hidden="true" />
          <span>
            Interactive Brief Intake Preview · Submissions stay in-session only and are not stored on a server.
          </span>
        </div>
      </main>
    </div>
  );
};
