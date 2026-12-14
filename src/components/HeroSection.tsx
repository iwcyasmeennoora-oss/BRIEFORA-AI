import React, { useState } from 'react';
import { ArrowRight, Play, CheckCircle2, FileText, Clock, ShieldCheck } from 'lucide-react';

interface HeroSectionProps {
  onNavigate: (path: string) => void;
  onOpenDemo: () => void;
}

type PreviewTab = 'brief' | 'plan' | 'portal';

const WORKSTREAMS = [
  {
    name: 'Discovery & Architecture Specification',
    owner: 'Lead Strategist',
    hours: '42 hrs',
    status: 'Approved',
  },
  {
    name: 'Brand System & High-Fidelity Interface',
    owner: 'Design Director',
    hours: '68 hrs',
    status: 'In Review',
  },
  {
    name: 'Core Platform & Integrations Build',
    owner: 'Engineering Lead',
    hours: '96 hrs',
    status: 'Scheduled',
  },
];

const PLAN_MILESTONES = [
  { phase: '01', title: 'Brief Intake & Risk Audit', window: 'Week 1', owner: 'Account Lead', state: 'Completed' },
  { phase: '02', title: 'Architecture & Wireframes', window: 'Weeks 2–3', owner: 'Product Design', state: 'Completed' },
  { phase: '03', title: 'Production Implementation', window: 'Weeks 4–7', owner: 'Engineering', state: 'In Progress' },
  { phase: '04', title: 'Client UAT & Final Handoff', window: 'Week 8', owner: 'Delivery QA', state: 'Upcoming' },
];

export const HeroSection: React.FC<HeroSectionProps> = ({ onNavigate, onOpenDemo }) => {
  const [activeTab, setActiveTab] = useState<PreviewTab>('brief');
  const [portalApproved, setPortalApproved] = useState(false);

  return (
    <section
      id="home"
      className="relative overflow-hidden border-b border-white/[0.06] bg-[#070B16] pt-14 pb-20 sm:pt-20 sm:pb-24 lg:pt-24 lg:pb-28"
    >
      {/* Restrained ambient champagne radiance behind workspace preview */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-[420px] w-[780px] rounded-full bg-[#D4AF6A]/[0.06] blur-[120px]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Hero Copy Block */}
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-medium tracking-[0.16em] text-[#D4AF6A] uppercase">
            Intelligent Client Brief-to-Delivery Workspace
          </p>

          <h1 className="mt-4 font-display text-[clamp(2.35rem,4.5vw,3.9rem)] font-semibold leading-[1.08] tracking-[-0.025em] text-[#F8F3EA] text-balance">
            Turn Your Ideas Into Reality
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#B2BDD0] sm:text-lg">
            BRIEFORA AI helps digital agencies understand client requirements, plan projects with
            AI, and deliver with confidence.
          </p>

          {/* Hero Actions */}
          <div className="mt-9 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
            <button
              type="button"
              onClick={() => onNavigate('/start-project')}
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#D4AF6A] px-6 py-3 text-sm font-semibold text-[#070B16] transition-all duration-150 hover:bg-[#E2BF7D] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F8F3EA] sm:w-auto cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Start Your Project</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onOpenDemo}
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded-lg border border-[#E8D5B5]/25 bg-[#0C1326] px-6 py-3 text-sm font-medium text-[#F4EFE6] transition-all duration-150 hover:border-[#D4AF6A]/50 hover:bg-[#121C36] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF6A] sm:w-auto cursor-pointer whitespace-nowrap shrink-0"
            >
              <Play className="h-3.5 w-3.5 fill-[#D4AF6A] text-[#D4AF6A]" aria-hidden="true" />
              <span>Watch Demo</span>
            </button>
          </div>
        </div>

        {/* Agency Project Management Dashboard Preview */}
        <div className="mx-auto mt-14 max-w-5xl lg:mt-16">
          <div className="rounded-2xl border border-[#E8D5B5]/18 bg-[#0B1122] shadow-[0_28px_80px_-24px_rgba(0,0,0,0.85)] overflow-hidden">
            {/* Workspace Window Bar */}
            <div className="flex flex-col gap-4 border-b border-white/[0.08] bg-[#090F1E] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div>
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <span className="font-display text-sm font-semibold text-[#F8F3EA] sm:text-base">
                    Meridian Commerce Redesign
                  </span>
                  <span className="text-xs text-[#6E7B94]" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-xs text-[#9AA6BC]">Client: Meridian Atelier</span>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#7F8CA6]">
                  <span>8-Week Engagement</span>
                  <span aria-hidden="true">/</span>
                  <span className="font-mono tabular-nums text-[#DFC79F]">206 Est. Hours</span>
                  <span aria-hidden="true">/</span>
                  <span>Protected Client Workspace</span>
                </div>
              </div>

              {/* Interactive Workspace View Tabs */}
              <div
                role="tablist"
                aria-label="Dashboard Preview Views"
                className="inline-flex w-full rounded-lg border border-white/[0.08] bg-[#070B16] p-1 sm:w-auto"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'brief'}
                  onClick={() => setActiveTab('brief')}
                  className={`flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#D4AF6A] sm:flex-initial whitespace-nowrap cursor-pointer ${
                    activeTab === 'brief'
                      ? 'bg-[#16213E] text-[#F8F3EA] border border-[#D4AF6A]/30'
                      : 'text-[#8E9BB3] hover:text-[#E2E8F0]'
                  }`}
                >
                  Brief Analysis
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'plan'}
                  onClick={() => setActiveTab('plan')}
                  className={`flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#D4AF6A] sm:flex-initial whitespace-nowrap cursor-pointer ${
                    activeTab === 'plan'
                      ? 'bg-[#16213E] text-[#F8F3EA] border border-[#D4AF6A]/30'
                      : 'text-[#8E9BB3] hover:text-[#E2E8F0]'
                  }`}
                >
                  Project Plan
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'portal'}
                  onClick={() => setActiveTab('portal')}
                  className={`flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#D4AF6A] sm:flex-initial whitespace-nowrap cursor-pointer ${
                    activeTab === 'portal'
                      ? 'bg-[#16213E] text-[#F8F3EA] border border-[#D4AF6A]/30'
                      : 'text-[#8E9BB3] hover:text-[#E2E8F0]'
                  }`}
                >
                  Client Portal
                </button>
              </div>
            </div>

            {/* Workspace Content Area */}
            <div className="p-4 sm:p-6 lg:p-7">
              {activeTab === 'brief' && (
                <div className="grid gap-6 lg:grid-cols-12">
                  {/* Left: Extracted Scope & Workstreams */}
                  <div className="lg:col-span-8">
                    <div className="flex items-center justify-between border-b border-white/[0.07] pb-3">
                      <h2 className="font-display text-sm font-semibold text-[#F4EFE6]">
                        Structured Requirement Breakdown
                      </h2>
                      <span className="text-xs text-[#D4AF6A]">Reviewed by Account Lead</span>
                    </div>

                    <div className="mt-4 divide-y divide-white/[0.06] rounded-xl border border-white/[0.07] bg-[#0D1428]">
                      {WORKSTREAMS.map((item) => (
                        <div
                          key={item.name}
                          className="flex flex-col gap-2 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div>
                            <p className="text-sm font-medium text-[#F4EFE6]">{item.name}</p>
                            <p className="mt-0.5 text-xs text-[#8E9BB3]">Owner: {item.owner}</p>
                          </div>
                          <div className="flex items-center gap-5 text-xs">
                            <span className="font-mono tabular-nums text-[#EADBC2]">
                              {item.hours}
                            </span>
                            <span className="min-w-[74px] text-right font-medium text-[#B8C2D4]">
                              {item.status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right: Clarification Items */}
                  <div className="lg:col-span-4">
                    <div className="flex items-center justify-between border-b border-white/[0.07] pb-3">
                      <h2 className="font-display text-sm font-semibold text-[#F4EFE6]">
                        Open Clarifications
                      </h2>
                      <span className="font-mono text-xs tabular-nums text-[#8E9BB3]">2 items</span>
                    </div>

                    <div className="mt-4 space-y-3">
                      <div className="rounded-xl border border-white/[0.07] bg-[#0D1428] p-3.5">
                        <div className="flex items-start gap-2.5">
                          <FileText
                            className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF6A]"
                            aria-hidden="true"
                          />
                          <div>
                            <p className="text-xs font-medium text-[#F4EFE6]">
                              ERP Inventory Sync Frequency
                            </p>
                            <p className="mt-1 text-xs leading-relaxed text-[#94A1B8]">
                              Confirm webhook latency tolerance before finalizing integration tasks.
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="rounded-xl border border-white/[0.07] bg-[#0D1428] p-3.5">
                        <div className="flex items-start gap-2.5">
                          <Clock
                            className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF6A]"
                            aria-hidden="true"
                          />
                          <div>
                            <p className="text-xs font-medium text-[#F4EFE6]">
                              Editorial Asset Sign-Off Date
                            </p>
                            <p className="mt-1 text-xs leading-relaxed text-[#94A1B8]">
                              Product photography required prior to Week 4 storefront staging.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'plan' && (
                <div>
                  <div className="flex flex-col gap-1 border-b border-white/[0.07] pb-3 sm:flex-row sm:items-center sm:justify-between">
                    <h2 className="font-display text-sm font-semibold text-[#F4EFE6]">
                      Delivery Roadmap & Ownership
                    </h2>
                    <span className="text-xs text-[#9AA6BC]">
                      Agency-verified timeline prior to client release
                    </span>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {PLAN_MILESTONES.map((milestone) => (
                      <div
                        key={milestone.phase}
                        className="flex flex-col justify-between rounded-xl border border-white/[0.07] bg-[#0D1428] p-4"
                      >
                        <div>
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-mono tabular-nums text-[#D4AF6A]">
                              Phase {milestone.phase}
                            </span>
                            <span className="text-[#8E9BB3]">{milestone.window}</span>
                          </div>
                          <p className="mt-2.5 font-display text-sm font-semibold text-[#F4EFE6]">
                            {milestone.title}
                          </p>
                        </div>

                        <div className="mt-5 flex items-center justify-between border-t border-white/[0.06] pt-3 text-xs">
                          <span className="text-[#8E9BB3]">{milestone.owner}</span>
                          <span
                            className={
                              milestone.state === 'Completed'
                                ? 'font-medium text-[#EADBC2]'
                                : milestone.state === 'In Progress'
                                  ? 'font-medium text-[#D4AF6A]'
                                  : 'text-[#8E9BB3]'
                            }
                          >
                            {milestone.state}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'portal' && (
                <div className="grid gap-6 lg:grid-cols-12">
                  <div className="lg:col-span-7">
                    <div className="flex items-center justify-between border-b border-white/[0.07] pb-3">
                      <h2 className="font-display text-sm font-semibold text-[#F4EFE6]">
                        Client Deliverable Sign-Off
                      </h2>
                      <span className="inline-flex items-center gap-1.5 text-xs text-[#9AA6BC]">
                        <ShieldCheck className="h-3.5 w-3.5 text-[#D4AF6A]" aria-hidden="true" />
                        Client-visible view only
                      </span>
                    </div>

                    <div className="mt-4 rounded-xl border border-white/[0.07] bg-[#0D1428] p-4 sm:p-5">
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <p className="text-xs text-[#D4AF6A]">Milestone 02 Deliverable</p>
                          <p className="mt-1 font-display text-base font-semibold text-[#F8F3EA]">
                            Storefront UX Architecture & Design Tokens
                          </p>
                          <p className="mt-1 text-xs text-[#94A1B8]">
                            Shared with Meridian stakeholders · Internal agency notes hidden
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setPortalApproved((prev) => !prev)}
                          className={`inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg px-4 text-xs font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#D4AF6A] whitespace-nowrap shrink-0 cursor-pointer ${
                            portalApproved
                              ? 'border border-[#D4AF6A]/45 bg-[#D4AF6A]/15 text-[#EADBC2]'
                              : 'bg-[#D4AF6A] text-[#070B16] hover:bg-[#E2BF7D]'
                          }`}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{portalApproved ? 'Approved by Client' : 'Approve Deliverable'}</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-5">
                    <div className="flex items-center justify-between border-b border-white/[0.07] pb-3">
                      <h2 className="font-display text-sm font-semibold text-[#F4EFE6]">
                        Recent Activity Log
                      </h2>
                      <span className="text-xs text-[#8E9BB3]">Audit Trail</span>
                    </div>
                    <ul className="mt-4 space-y-2.5 text-xs">
                      <li className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-[#0D1428] px-3.5 py-2.5">
                        <span className="text-[#D6DFEE]">Discovery Brief Finalized</span>
                        <span className="font-mono tabular-nums text-[#8E9BB3]">Day 03</span>
                      </li>
                      <li className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-[#0D1428] px-3.5 py-2.5">
                        <span className="text-[#D6DFEE]">Agency Plan Approved</span>
                        <span className="font-mono tabular-nums text-[#8E9BB3]">Day 06</span>
                      </li>
                      <li className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-[#0D1428] px-3.5 py-2.5">
                        <span className="text-[#D6DFEE]">
                          {portalApproved
                            ? 'Milestone 02 Signed Off'
                            : 'Milestone 02 Ready for Review'}
                        </span>
                        <span className="font-mono tabular-nums text-[#D4AF6A]">Today</span>
                      </li>
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
