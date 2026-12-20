import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  Play,
  FileText,
  Check,
  Clock,
  Lock,
  MessageSquare,
  Calendar,
  Paperclip,
} from 'lucide-react';

interface PlatformShowcaseSectionProps {
  onOpenDemo: () => void;
  onNavigate: (path: string) => void;
}

type TransformationId = 'brief' | 'analysis' | 'plan' | 'delivery';

interface StageTab {
  id: TransformationId;
  step: string;
  label: string;
  sideTitle: string;
  sideNote: string;
  meta: { label: string; value: string }[];
}

const STAGE_TABS: StageTab[] = [
  {
    id: 'brief',
    step: '01',
    label: 'Client Brief',
    sideTitle: 'Captured once, shared clearly with your team',
    sideNote:
      'Goals, budget range, timeline, and reference files live together on one structured request record.',
    meta: [
      { label: 'Client', value: 'Northbridge Commerce' },
      { label: 'Submitted', value: 'Apr 24 · v1.0' },
      { label: 'Target Launch', value: 'Jun 15' },
    ],
  },
  {
    id: 'analysis',
    step: '02',
    label: 'AI Analysis',
    sideTitle: 'Drafted in minutes, reviewed by your lead',
    sideNote:
      'Project managers adjust hours, refine deliverables, and resolve open questions before sharing.',
    meta: [
      { label: 'Total Estimate', value: '164 hrs' },
      { label: 'Workstreams', value: '4 Phases' },
      { label: 'Open Questions', value: '2 Pending' },
    ],
  },
  {
    id: 'plan',
    step: '03',
    label: 'Approved Plan',
    sideTitle: 'Sign-off converts straight into a live project',
    sideNote:
      'Approved milestones, due dates, and assigned leads transfer cleanly without manual re-entry.',
    meta: [
      { label: 'Approved By', value: 'Hannah Reid' },
      { label: 'Decision Date', value: 'May 02' },
      { label: 'Milestones', value: '4 Scheduled' },
    ],
  },
  {
    id: 'delivery',
    step: '04',
    label: 'Project Delivery',
    sideTitle: 'Clear client visibility, private team workspace',
    sideNote:
      'Clients approve published milestones and files while internal engineering discussions stay private.',
    meta: [
      { label: 'Published', value: '3 Milestones' },
      { label: 'Team Notes', value: 'Agency only' },
      { label: 'Status', value: 'On Schedule' },
    ],
  },
];

const SCOPE_ROWS = [
  {
    name: 'Discovery & Checkout Audit',
    role: 'Strategy',
    hours: '28 h',
    status: 'Confirmed',
    confirmed: true,
  },
  {
    name: 'Mobile Cart & Express Pay',
    role: 'Design & UX',
    hours: '64 h',
    status: 'Confirmed',
    confirmed: true,
  },
  {
    name: 'ERP Inventory Sync',
    role: 'Engineering',
    hours: '52 h',
    status: 'Question open',
    confirmed: false,
  },
  {
    name: 'QA & Analytics Handoff',
    role: 'Delivery',
    hours: '20 h',
    status: 'Confirmed',
    confirmed: true,
  },
];

const OPEN_QUESTIONS = [
  'Should guest checkout support saved VAT/tax IDs for EU buyers?',
  'Which staging webhook handles out-of-stock retries from the ERP?',
];

const PLAN_MILESTONES = [
  {
    step: '01',
    title: 'Checkout Audit & Requirements Lock',
    owner: 'Maya Lin',
    date: 'May 09',
    note: 'Funnel review, edge-case list, and final copy doc',
  },
  {
    step: '02',
    title: 'Interactive Cart & Checkout Prototype',
    owner: 'Sofia Reyes',
    date: 'May 20',
    note: 'Desktop and mobile flows ready for client review',
  },
  {
    step: '03',
    title: 'Storefront Build & ERP Integration',
    owner: 'David Kim',
    date: 'Jun 06',
    note: 'Express checkout, webhook sync, and staging QA',
  },
  {
    step: '04',
    title: 'Production Release & Handoff',
    owner: 'Maya Lin',
    date: 'Jun 15',
    note: 'Analytics verification and team documentation',
  },
];

const PORTAL_ITEMS = [
  {
    title: 'Discovery & Audit Report',
    detail: 'Signed off May 09 by Hannah Reid',
    state: 'Approved',
    kind: 'approved' as const,
  },
  {
    title: 'Mobile Checkout Wireframes',
    detail: 'Updated May 18 · 4 screens attached',
    state: 'Needs review',
    kind: 'pending' as const,
  },
  {
    title: 'Staging Build & ERP Sync',
    detail: 'In active development · Due Jun 06',
    state: 'In progress',
    kind: 'active' as const,
  },
];

export const PlatformShowcaseSection: React.FC<PlatformShowcaseSectionProps> = ({
  onOpenDemo,
  onNavigate,
}) => {
  const [activeId, setActiveId] = useState<TransformationId>('analysis');

  const activeStage = STAGE_TABS.find((tab) => tab.id === activeId) ?? STAGE_TABS[1];

  return (
    <section
      id="platform-showcase"
      className="border-b border-white/[0.08] bg-[#070B16] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[#D4AF6A]">
              Inside the Workspace
            </p>
            <h2 className="font-editorial mt-3 text-[clamp(2rem,3.6vw,3rem)] font-medium leading-[1.1] tracking-[-0.015em] text-white">
              How a client brief becomes
              <br />
              a <span className="italic text-[#D4AF6A]">working project.</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenDemo}
              className="inline-flex h-10 items-center gap-2 rounded-md border border-white/[0.18] bg-[#0D1426] px-4 text-[13.5px] font-medium text-white transition-colors hover:border-[#D4AF6A]/60 hover:bg-[#131C33] whitespace-nowrap cursor-pointer"
            >
              <Play className="h-3.5 w-3.5 fill-current text-[#D4AF6A]" aria-hidden="true" />
              <span>Watch Demo</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/start-project')}
              className="inline-flex h-10 items-center gap-1.5 px-2.5 text-[13.5px] font-medium text-[#D4AF6A] transition-colors hover:text-[#E5C686] whitespace-nowrap cursor-pointer"
            >
              <span>Start Your Project</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* High-Contrast Stage Tabs */}
        <div
          role="tablist"
          aria-label="Workflow stages"
          className="mt-11 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4"
        >
          {STAGE_TABS.map((stage) => {
            const selected = stage.id === activeId;
            return (
              <button
                key={stage.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveId(stage.id)}
                className={`relative flex items-center gap-3 overflow-hidden rounded-lg border px-4 py-3.5 text-left transition-colors duration-150 cursor-pointer ${
                  selected
                    ? 'border-[#D4AF6A]/75 bg-[#111A30] text-white'
                    : 'border-white/[0.1] bg-[#0B1122] text-[#B4BECE] hover:border-white/[0.22] hover:text-white'
                }`}
              >
                {selected && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-[#D4AF6A]"
                  />
                )}
                <span className="font-mono text-[12px] font-medium text-[#D4AF6A] tabular-nums">
                  {stage.step}
                </span>
                <span className="text-[14px] font-medium whitespace-nowrap">{stage.label}</span>
              </button>
            );
          })}
        </div>

        {/* Crisp, High-Contrast Split Workspace Window */}
        <div className="mt-6 overflow-hidden rounded-xl border border-white/[0.14] bg-[#0D1426] shadow-[0_20px_50px_-24px_rgba(0,0,0,0.75)]">
          {/* App Header Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.1] bg-[#111A30] px-6 py-3.5">
            <div className="flex flex-wrap items-center gap-2.5 text-[13px]">
              <span className="font-mono font-medium text-[#D4AF6A]">BRF-1042</span>
              <span className="text-white/30" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-white">
                Northbridge Commerce — Checkout Rebuild
              </span>
            </div>
            <span className="font-mono text-[12px] font-medium text-[#C8D1DF]">
              Stage {activeStage.step} · {activeStage.label}
            </span>
          </div>

          <div className="grid lg:grid-cols-12">
            {/* Left Main Content — open, airy, high contrast */}
            <div className="min-h-[360px] p-6 sm:p-8 lg:col-span-8">
              <AnimatePresence mode="wait">
                {activeId === 'brief' && (
                  <motion.div
                    key="brief"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-7"
                  >
                    <div className="grid gap-5 border-b border-white/[0.1] pb-6 sm:grid-cols-3">
                      <div>
                        <p className="text-[12px] font-medium text-[#A9B4C6]">Primary Contact</p>
                        <p className="mt-1.5 text-[15px] font-semibold text-white">Hannah Reid</p>
                      </div>
                      <div>
                        <p className="text-[12px] font-medium text-[#A9B4C6]">Project Type</p>
                        <p className="mt-1.5 text-[15px] font-semibold text-white">E-commerce Rebuild</p>
                      </div>
                      <div>
                        <p className="text-[12px] font-medium text-[#A9B4C6]">Budget Range</p>
                        <p className="mt-1.5 font-mono text-[15px] font-medium text-white tabular-nums">
                          $35k – $45k
                        </p>
                      </div>
                    </div>

                    <div>
                      <p className="text-[12.5px] font-semibold uppercase tracking-[0.06em] text-[#D4AF6A]">
                        Client Summary
                      </p>
                      <p className="mt-3 max-w-2xl text-[15.5px] leading-[1.7] text-[#E6ECF5]">
                        &ldquo;Our mobile checkout drop-off is too high ahead of Q3 wholesale
                        launch. We need a faster two-step flow, Apple Pay support, and live stock
                        checks from our ERP before orders go through.&rdquo;
                      </p>
                    </div>

                    <div className="border-t border-white/[0.1] pt-5">
                      <p className="text-[12px] font-medium text-[#A9B4C6]">Attached Files</p>
                      <div className="mt-3 flex flex-wrap gap-5 text-[13.5px] font-medium text-white">
                        <span className="inline-flex items-center gap-2">
                          <Paperclip className="h-4 w-4 text-[#D4AF6A]" aria-hidden="true" />
                          checkout-audit-q1.pdf
                        </span>
                        <span className="inline-flex items-center gap-2">
                          <FileText className="h-4 w-4 text-[#D4AF6A]" aria-hidden="true" />
                          erp-webhook-notes.txt
                        </span>
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeId === 'analysis' && (
                  <motion.div
                    key="analysis"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-8"
                  >
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[480px] text-left">
                        <thead>
                          <tr className="border-b border-white/[0.14] text-[12px] font-medium uppercase tracking-[0.06em] text-[#A9B4C6]">
                            <th className="pb-3 pr-4">Workstream</th>
                            <th className="pb-3 pr-4">Discipline</th>
                            <th className="pb-3 pr-4">Review Status</th>
                            <th className="pb-3 text-right">Estimate</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/[0.08] text-[14px]">
                          {SCOPE_ROWS.map((row) => (
                            <tr key={row.name}>
                              <td className="py-4 pr-4 font-semibold text-white">{row.name}</td>
                              <td className="py-4 pr-4 text-[#C6D0DF]">{row.role}</td>
                              <td className="py-4 pr-4">
                                <span
                                  className={`inline-flex items-center gap-1.5 text-[13px] font-medium ${
                                    row.confirmed ? 'text-emerald-300' : 'text-[#F0C875]'
                                  }`}
                                >
                                  {row.confirmed ? (
                                    <Check className="h-4 w-4" aria-hidden="true" />
                                  ) : (
                                    <Clock className="h-4 w-4" aria-hidden="true" />
                                  )}
                                  {row.status}
                                </span>
                              </td>
                              <td className="py-4 text-right font-mono text-[14px] font-medium text-white tabular-nums">
                                {row.hours}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot>
                          <tr className="border-t border-white/[0.16] text-[13.5px]">
                            <td colSpan={3} className="pt-3.5 font-medium text-[#A9B4C6]">
                              Total scoped estimate
                            </td>
                            <td className="pt-3.5 text-right font-mono font-semibold text-[#D4AF6A] tabular-nums">
                              164 h
                            </td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>

                    <div className="border-t border-white/[0.1] pt-6">
                      <p className="flex items-center gap-2 text-[12.5px] font-semibold uppercase tracking-[0.06em] text-[#D4AF6A]">
                        <MessageSquare className="h-4 w-4" aria-hidden="true" />
                        <span>Open Questions Before Approval</span>
                      </p>
                      <ul className="mt-3.5 space-y-2.5 text-[14px] leading-relaxed text-[#E6ECF5]">
                        {OPEN_QUESTIONS.map((q, i) => (
                          <li key={q} className="flex items-baseline gap-3">
                            <span className="font-mono text-[12px] text-[#D4AF6A] tabular-nums">
                              0{i + 1}
                            </span>
                            <span>{q}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </motion.div>
                )}

                {activeId === 'plan' && (
                  <motion.div
                    key="plan"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="divide-y divide-white/[0.09] border-y border-white/[0.12]"
                  >
                    {PLAN_MILESTONES.map((item) => (
                      <div
                        key={item.step}
                        className="flex flex-col justify-between gap-2.5 py-5 sm:flex-row sm:items-center"
                      >
                        <div className="flex items-start gap-4">
                          <span className="mt-0.5 font-mono text-[12.5px] font-medium text-[#D4AF6A] tabular-nums">
                            {item.step}
                          </span>
                          <div>
                            <p className="text-[15px] font-semibold text-white">{item.title}</p>
                            <p className="mt-1 text-[13.5px] text-[#B8C2D4]">{item.note}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-5 pl-8 text-[13px] text-[#C6D0DF] sm:pl-0 shrink-0">
                          <span className="font-medium">{item.owner}</span>
                          <span className="inline-flex items-center gap-1.5 font-mono text-white tabular-nums">
                            <Calendar className="h-3.5 w-3.5 text-[#D4AF6A]" aria-hidden="true" />
                            {item.date}
                          </span>
                        </div>
                      </div>
                    ))}
                  </motion.div>
                )}

                {activeId === 'delivery' && (
                  <motion.div
                    key="delivery"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-6"
                  >
                    <div className="divide-y divide-white/[0.09] border-y border-white/[0.12]">
                      {PORTAL_ITEMS.map((item) => (
                        <div
                          key={item.title}
                          className="flex flex-wrap items-center justify-between gap-3 py-5"
                        >
                          <div>
                            <p className="text-[15px] font-semibold text-white">{item.title}</p>
                            <p className="mt-1 text-[13.5px] text-[#B8C2D4]">{item.detail}</p>
                          </div>
                          <span
                            className={`text-[13px] font-semibold ${
                              item.kind === 'approved'
                                ? 'text-emerald-300'
                                : item.kind === 'pending'
                                  ? 'text-[#F0C875]'
                                  : 'text-white'
                            }`}
                          >
                            {item.state}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/[0.1] bg-[#111A30] px-4 py-3.5 text-[13.5px] text-[#D7DFEC]">
                      <span className="inline-flex items-center gap-2.5">
                        <Lock className="h-4 w-4 text-[#D4AF6A]" aria-hidden="true" />
                        Internal engineering comments (2 notes)
                      </span>
                      <span className="font-medium text-white">Hidden from client</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Right Clean Executive Summary Column — no murky image */}
            <div className="flex flex-col justify-between border-t border-white/[0.1] bg-[#10182B] p-6 sm:p-8 lg:col-span-4 lg:border-t-0 lg:border-l">
              <div>
                <p className="font-mono text-[11.5px] font-medium uppercase tracking-[0.14em] text-[#D4AF6A]">
                  {activeStage.step} / 04
                </p>

                <h3 className="font-editorial mt-3 text-[24px] font-medium leading-[1.22] text-white">
                  {activeStage.sideTitle}
                </h3>

                <p className="mt-3 text-[14.5px] leading-[1.65] text-[#C6D0DF]">
                  {activeStage.sideNote}
                </p>

                <dl className="mt-7 divide-y divide-white/[0.1] border-y border-white/[0.1] text-[13.5px]">
                  {activeStage.meta.map((item) => (
                    <div key={item.label} className="flex items-center justify-between py-3.5">
                      <dt className="text-[#A9B4C6]">{item.label}</dt>
                      <dd className="font-semibold text-white tabular-nums">{item.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => onNavigate('/start-project')}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#D4AF6A] px-5 text-[13.5px] font-semibold text-[#070B16] transition-colors hover:bg-[#E0BF7E] whitespace-nowrap cursor-pointer"
                >
                  <span>Try with a sample brief</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
