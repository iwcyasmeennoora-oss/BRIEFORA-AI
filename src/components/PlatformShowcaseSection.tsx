import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Play, CheckCircle2, FileText, Sparkles, SlidersHorizontal } from 'lucide-react';

interface PlatformShowcaseSectionProps {
  onOpenDemo: () => void;
  onNavigate: (path: string) => void;
}

type TransformationId = 'brief' | 'analysis' | 'plan' | 'delivery';

interface TransformationStage {
  id: TransformationId;
  step: string;
  label: string;
  headline: string;
  rows: { label: string; value: string }[];
  progress: number;
}

const TRANSFORMATION_STAGES: TransformationStage[] = [
  {
    id: 'brief',
    step: '01',
    label: 'Client Brief',
    headline: 'Atelier Vance — Flagship Storefront Brief',
    rows: [
      { label: 'Primary Objective', value: 'Global checkout redesign' },
      { label: 'Key Integration', value: 'Real-time ERP inventory' },
      { label: 'Target Launch', value: 'Week 8' },
    ],
    progress: 25,
  },
  {
    id: 'analysis',
    step: '02',
    label: 'AI Analysis',
    headline: 'Structured Requirements & Open Questions',
    rows: [
      { label: 'Core Workstreams', value: '3 Scoped Modules' },
      { label: 'Estimated Effort', value: '164 Hours' },
      { label: 'Clarifications Flagged', value: '2 Questions' },
    ],
    progress: 50,
  },
  {
    id: 'plan',
    step: '03',
    label: 'Approved Plan',
    headline: 'Agency-Verified Delivery Roadmap',
    rows: [
      { label: 'Phase Ownership', value: 'Strategy, Design, Engineering' },
      { label: 'Schedule Lock', value: '4 Milestones Approved' },
      { label: 'Client Release', value: 'Ready for Portal' },
    ],
    progress: 75,
  },
  {
    id: 'delivery',
    step: '04',
    label: 'Project Delivery',
    headline: 'Client Portal & Milestone Sign-Off',
    rows: [
      { label: 'Active Stage', value: 'Final Delivery Review' },
      { label: 'Stakeholder Sign-Off', value: 'Documented in Portal' },
      { label: 'Internal Drafts', value: 'Private to Agency' },
    ],
    progress: 100,
  },
];

export const PlatformShowcaseSection: React.FC<PlatformShowcaseSectionProps> = ({
  onOpenDemo,
  onNavigate,
}) => {
  const [activeId, setActiveId] = useState<TransformationId>('analysis');

  const activeStage =
    TRANSFORMATION_STAGES.find((stage) => stage.id === activeId) ?? TRANSFORMATION_STAGES[1];

  return (
    <section
      id="platform-showcase"
      className="border-b border-white/[0.06] bg-[#070B16] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between"
        >
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-[0.18em] text-[#D4AF6A] uppercase">
              AI Workflow
            </p>
            <h2 className="mt-3 font-editorial text-[clamp(2.1rem,3.6vw,3.1rem)] font-medium leading-[1.1] tracking-[-0.02em] text-[#F8F3EA] text-balance">
              One continuous flow from{' '}
              <span className="italic text-[#E8CFA0]">brief to delivery.</span>
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onOpenDemo}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#E8D5B5]/25 bg-[#0C1326] px-4 text-xs font-medium text-[#F4EFE6] transition-colors hover:border-[#D4AF6A]/55 focus-visible:outline-2 focus-visible:outline-[#D4AF6A] whitespace-nowrap cursor-pointer"
            >
              <Play className="h-3.5 w-3.5 fill-[#D4AF6A] text-[#D4AF6A]" aria-hidden="true" />
              <span>Watch Demo</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/start-project')}
              className="inline-flex min-h-[42px] items-center gap-1.5 text-xs font-medium text-[#D4AF6A] transition-colors hover:text-[#EADBC2] focus-visible:outline-2 focus-visible:outline-[#D4AF6A] whitespace-nowrap cursor-pointer"
            >
              <span>Start Your Project</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </motion.div>

        {/* Visual Transformation Pipeline */}
        <div
          role="tablist"
          aria-label="AI Workflow Transformation"
          className="mt-14 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
        >
          {TRANSFORMATION_STAGES.map((stage, index) => {
            const selected = stage.id === activeId;
            return (
              <React.Fragment key={stage.id}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveId(stage.id)}
                  className={`relative flex flex-1 items-center gap-3 rounded-xl border px-4 py-3.5 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[#D4AF6A] cursor-pointer ${
                    selected
                      ? 'border-[#D4AF6A]/55 bg-[#0E162D] text-[#F8F3EA]'
                      : 'border-white/[0.08] bg-[#0A1022] text-[#8E9BB3] hover:border-white/[0.16] hover:text-[#F4EFE6]'
                  }`}
                >
                  <span className="font-mono text-xs text-[#D4AF6A] tabular-nums">
                    {stage.step}
                  </span>
                  <span className="text-sm font-medium whitespace-nowrap">{stage.label}</span>
                </button>

                {index < TRANSFORMATION_STAGES.length - 1 && (
                  <ArrowRight
                    aria-hidden="true"
                    className="hidden h-4 w-4 shrink-0 text-[#D4AF6A]/55 sm:block"
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Clean Visual Stage Showcase with Smooth Crossfade */}
        <div className="mt-8 overflow-hidden rounded-2xl border border-[#E8D5B5]/18 bg-[#0A1022] shadow-[0_28px_80px_-24px_rgba(0,0,0,0.85)]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeStage.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#080D1C] px-6 py-4 sm:px-8">
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#D4AF6A]/35 bg-[#D4AF6A]/10 text-[#EADBC2]">
                    {activeStage.id === 'brief' && <FileText className="h-4 w-4" aria-hidden="true" />}
                    {activeStage.id === 'analysis' && (
                      <Sparkles className="h-4 w-4" aria-hidden="true" />
                    )}
                    {activeStage.id === 'plan' && (
                      <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                    )}
                    {activeStage.id === 'delivery' && (
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    )}
                  </span>
                  <h3 className="font-display text-base font-semibold text-[#F8F3EA]">
                    {activeStage.headline}
                  </h3>
                </div>
                <span className="font-mono text-xs text-[#D4AF6A] tabular-nums">
                  {activeStage.progress}%
                </span>
              </div>

              <div className="p-6 sm:p-8">
                <div className="grid gap-6 md:grid-cols-3">
                  {activeStage.rows.map((row) => (
                    <div
                      key={row.label}
                      className="border-t border-white/[0.08] pt-4 md:border-t-0 md:pt-0"
                    >
                      <p className="text-xs text-[#8E9BB3]">{row.label}</p>
                      <p className="mt-1.5 font-display text-base font-medium text-[#F4EFE6]">
                        {row.value}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-8 h-1.5 w-full overflow-hidden rounded-full bg-[#060A15]">
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: activeStage.progress / 100 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    style={{ originX: 0 }}
                    className="h-full w-full rounded-full bg-[#D4AF6A]"
                  />
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};
