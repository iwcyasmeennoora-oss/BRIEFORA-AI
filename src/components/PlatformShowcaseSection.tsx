import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Check, Play } from 'lucide-react';
import { LUXURY_EASE, Reveal } from './ui/MotionPrimitives';

interface PlatformShowcaseSectionProps {
  onOpenDemo: () => void;
  onNavigate: (path: string) => void;
}

type StageId = 'brief' | 'analysis' | 'plan' | 'delivery';

type WorkstreamTone = 'done' | 'active' | 'pending';

interface WorkstreamItem {
  name: string;
  status: string;
  tone: WorkstreamTone;
}

interface WorkflowStage {
  id: StageId;
  step: string;
  label: string;
  progress: number;
  workstreams: WorkstreamItem[];
}

const WORKFLOW_STAGES: WorkflowStage[] = [
  {
    id: 'brief',
    step: '01',
    label: 'Client Brief',
    progress: 25,
    workstreams: [
      { name: 'Checkout Flow Audit', status: 'Received', tone: 'done' },
      { name: 'Mobile Cart Experience', status: 'In review', tone: 'active' },
      { name: 'Payment Integration', status: 'Drafted', tone: 'pending' },
      { name: 'Launch & Analytics', status: 'Queued', tone: 'pending' },
    ],
  },
  {
    id: 'analysis',
    step: '02',
    label: 'AI Analysis',
    progress: 50,
    workstreams: [
      { name: 'Checkout Flow Audit', status: 'Confirmed', tone: 'done' },
      { name: 'Mobile Cart Experience', status: 'Confirmed', tone: 'done' },
      { name: 'Payment Integration', status: 'Clarifying', tone: 'active' },
      { name: 'Launch & Analytics', status: 'Scheduled', tone: 'pending' },
    ],
  },
  {
    id: 'plan',
    step: '03',
    label: 'Approved Plan',
    progress: 75,
    workstreams: [
      { name: 'Checkout Flow Audit', status: 'Approved', tone: 'done' },
      { name: 'Mobile Cart Experience', status: 'Approved', tone: 'done' },
      { name: 'Payment Integration', status: 'Assigned', tone: 'active' },
      { name: 'Launch & Analytics', status: 'Scheduled', tone: 'pending' },
    ],
  },
  {
    id: 'delivery',
    step: '04',
    label: 'Project Delivery',
    progress: 100,
    workstreams: [
      { name: 'Checkout Flow Audit', status: 'Approved', tone: 'done' },
      { name: 'Mobile Cart Experience', status: 'Approved', tone: 'done' },
      { name: 'Payment Integration', status: 'Approved', tone: 'done' },
      { name: 'Launch & Analytics', status: 'Delivered', tone: 'done' },
    ],
  },
];

export const PlatformShowcaseSection: React.FC<PlatformShowcaseSectionProps> = ({
  onOpenDemo,
  onNavigate,
}) => {
  const [activeId, setActiveId] = useState<StageId>('analysis');

  const activeStage = WORKFLOW_STAGES.find((stage) => stage.id === activeId) ?? WORKFLOW_STAGES[1];

  return (
    <section
      id="platform-showcase"
      className="font-showcase border-b border-[#1A2438] bg-[#080D19] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Editorial Heading + Actions */}
        <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="font-editorial text-[clamp(2.1rem,4vw,3.25rem)] font-normal leading-[1.08] tracking-[-0.02em] text-[#F4F2EC]">
              From first brief
              <br />
              to <span className="italic text-[#D8B46A]">finished project.</span>
            </h2>
            <p className="mt-4 text-[15.5px] leading-[1.6] text-[#8E9AAF] sm:text-[16px]">
              One connected workspace for planning, managing and delivering client projects.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-5 md:pb-1">
            <button
              type="button"
              onClick={onOpenDemo}
              className="inline-flex h-10 items-center gap-2 rounded-md border border-[#24314A] px-4 text-[13.5px] font-medium text-[#F4F2EC] transition-all duration-200 hover:border-[#D8B46A]/60 hover:bg-white/[0.03] active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B46A]/50 whitespace-nowrap cursor-pointer"
            >
              <Play className="h-3 w-3 fill-current text-[#D8B46A]" aria-hidden="true" />
              <span>Watch Demo</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/start-project')}
              className="group inline-flex h-10 items-center gap-1.5 px-1 text-[13.5px] font-medium text-[#D8B46A] transition-colors duration-200 hover:text-[#E5C98B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B46A]/50 rounded-md whitespace-nowrap cursor-pointer"
            >
              <span>Start Your Project</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>
          </div>
        </Reveal>

        {/* Horizontal Workflow Navigation */}
        <Reveal
          delay={0.08}
          className="mt-12 grid grid-cols-2 gap-x-6 gap-y-2 border-b border-[#1A2438] sm:flex sm:items-center sm:gap-12"
        >
          <div
            role="tablist"
            aria-label="Workflow stages"
            className="contents sm:flex sm:items-center sm:gap-12"
          >
            {WORKFLOW_STAGES.map((stage) => {
              const isActive = stage.id === activeId;
              return (
                <button
                  key={stage.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveId(stage.id)}
                  className={`relative flex items-center gap-2.5 pb-4 text-left text-[13.5px] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B46A]/50 whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'font-medium text-[#F4F2EC]'
                      : 'font-normal text-[#78859C] hover:text-[#CBD4E3]'
                  }`}
                >
                  <span
                    className={`tabular-nums text-[12px] tracking-[0.02em] transition-colors duration-200 ${
                      isActive ? 'text-[#D8B46A]' : 'text-[#556178]'
                    }`}
                  >
                    {stage.step}
                  </span>
                  <span>{stage.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="workspace-stage-indicator"
                      transition={{ duration: 0.35, ease: LUXURY_EASE }}
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-px h-[1.5px] bg-[#D8B46A]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </Reveal>

        {/* Refined Browser-Framed Product Preview */}
        <Reveal delay={0.14} y={22}>
        <div className="mt-8 overflow-hidden rounded-xl border border-[#1E2A42] bg-[#0B1222] shadow-[0_32px_80px_-32px_rgba(0,0,0,0.85)]">
          {/* Minimal Browser Bar */}
          <div className="relative flex h-11 items-center border-b border-[#182236] bg-[#0A101E] px-5">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-[#25324B]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#25324B]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#25324B]" />
            </div>
            <span className="pointer-events-none absolute left-1/2 -translate-x-1/2 text-[12px] tracking-[0.01em] text-[#6B7890]">
              app.briefora.ai
            </span>
          </div>

          {/* Spacious Application Canvas */}
          <div className="px-6 py-9 sm:px-12 sm:py-11 lg:px-16 lg:py-12">
            {/* Project Title + Current Stage */}
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <h3 className="text-[22px] font-medium tracking-[-0.015em] text-[#F4F2EC] sm:text-[26px]">
                Northbridge Commerce
              </h3>
              <span className="text-[13.5px] font-medium text-[#D8B46A]">
                {activeStage.label}
              </span>
            </div>

            {/* Quiet Single-Line Progress Indicator */}
            <div
              className="mt-6 h-[2px] w-full overflow-hidden rounded-full bg-[#1A2438]"
              role="progressbar"
              aria-valuenow={activeStage.progress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Project stage progress: ${activeStage.label}`}
            >
              <motion.div
                className="h-full bg-[#D8B46A]"
                initial={false}
                animate={{ width: `${activeStage.progress}%` }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>

            {/* Essential Workstreams */}
            <div className="mt-4">
              <AnimatePresence mode="wait">
                <motion.ul
                  key={activeStage.id}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="divide-y divide-[#172136]"
                >
                  {activeStage.workstreams.map((item, idx) => (
                    <motion.li
                      key={item.name}
                      initial={{ opacity: 0, x: -4 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.28, delay: idx * 0.04, ease: LUXURY_EASE }}
                      className="flex items-center justify-between gap-4 py-5 sm:py-6"
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <span
                          aria-hidden="true"
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors duration-300 ${
                            item.tone === 'done'
                              ? 'border-[#8FA39B]/45 text-[#A5B9B0]'
                              : item.tone === 'active'
                                ? 'border-[#D8B46A]/80'
                                : 'border-[#27344E]'
                          }`}
                        >
                          {item.tone === 'done' && <Check className="h-3 w-3" strokeWidth={2.2} />}
                          {item.tone === 'active' && (
                            <span className="h-1.5 w-1.5 rounded-full bg-[#D8B46A]" />
                          )}
                        </span>
                        <span
                          className={`truncate text-[15px] sm:text-[16px] transition-colors duration-300 ${
                            item.tone === 'pending'
                              ? 'font-normal text-[#96A2B5]'
                              : 'font-medium text-[#F4F2EC]'
                          }`}
                        >
                          {item.name}
                        </span>
                      </div>

                      <span
                        className={`shrink-0 text-[13.5px] font-medium transition-colors duration-300 ${
                          item.tone === 'done'
                            ? 'text-[#A5B9B0]'
                            : item.tone === 'active'
                              ? 'text-[#D8B46A]'
                              : 'text-[#78859C]'
                        }`}
                      >
                        {item.status}
                      </span>
                    </motion.li>
                  ))}
                </motion.ul>
              </AnimatePresence>
            </div>
          </div>
        </div>
        </Reveal>
      </div>
    </section>
  );
};
