import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  Info,
  Plus,
} from 'lucide-react';
import { Logo } from '../Logo';
import { SubmittedBriefRecord } from '../../types/briefWizard';
import { formatFileSize, getProjectTypeLabel } from '../../utils/briefValidation';

interface RequestStatusPageProps {
  reference: string;
  record?: SubmittedBriefRecord;
  onNavigate: (path: string) => void;
}

const NEXT_STEPS = [
  {
    number: '01',
    title: 'Brief Review & Scope Framing',
    description:
      'In a full workspace deployment, your agency delivery lead reviews the intake summary and refines core deliverables.',
  },
  {
    number: '02',
    title: 'Clarification & Alignment',
    description:
      'Targeted follow-up questions resolve edge cases, integration details, and milestone priorities before production begins.',
  },
  {
    number: '03',
    title: 'Structured Project Plan',
    description:
      'Approved requirements translate into phased milestones, clear ownership, and an accountable delivery timeline.',
  },
];

export const RequestStatusPage: React.FC<RequestStatusPageProps> = ({
  reference,
  record,
  onNavigate,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopyReference = async () => {
    try {
      await navigator.clipboard.writeText(reference);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted iframe contexts
    }
  };

  const formattedDate = record
    ? new Date(record.submittedAt).toLocaleString(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : null;

  return (
    <div className="relative flex min-h-screen flex-col bg-[#070B16] text-[#F4EFE6]">
      {/* Subtle ambient champagne glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 h-[420px] w-[760px] rounded-full bg-[#D4AF6A]/[0.05] blur-[140px]"
      />

      {/* Top Bar */}
      <header className="relative z-10 border-b border-white/[0.07] bg-[#070B16]/90 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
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
      <main className="relative z-10 mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        {/* Confirmation Header Card */}
        <section className="rounded-2xl border border-[#E8D5B5]/20 bg-[#0B1122] p-6 shadow-[0_28px_80px_-28px_rgba(0,0,0,0.85)] sm:p-9">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#D4AF6A]/45 bg-[#D4AF6A]/12 text-[#D4AF6A]">
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#D4AF6A]">
                  Request Confirmation
                </p>
                <h1 className="font-editorial mt-1.5 text-3xl font-normal tracking-[-0.02em] text-[#F8F3EA] sm:text-4xl">
                  Project brief received
                </h1>
              </div>
            </div>

            <span className="inline-flex w-fit items-center rounded-lg border border-[#D4AF6A]/35 bg-[#D4AF6A]/10 px-3 py-1.5 text-xs font-medium text-[#EADBC2]">
              Submitted (Demo)
            </span>
          </div>

          {/* Explicit Demo / Non-Persisted Notice */}
          <div
            role="note"
            className="mt-6 flex items-start gap-3 rounded-xl border border-[#E8D5B5]/20 bg-[#070B16]/75 px-4 py-3.5 text-xs leading-relaxed text-[#C6D1E4]"
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF6A]" aria-hidden="true" />
            <p>
              This is a <strong className="font-medium text-[#F8F3EA]">frontend demonstration</strong>.
              Your project brief is held only in temporary browser state for this view and is{' '}
              <strong className="font-medium text-[#F8F3EA]">
                not persisted to a backend or database
              </strong>
              . Refreshing the page clears the in-session summary.
            </p>
          </div>

          {/* Core Reference Metadata */}
          <dl className="mt-7 grid grid-cols-1 gap-4 rounded-xl border border-white/[0.08] bg-[#070B16]/60 p-5 sm:grid-cols-3">
            <div>
              <dt className="text-xs text-[#7F8CA6]">Reference ID</dt>
              <dd className="mt-1.5 flex items-center gap-2">
                <span className="font-mono text-sm font-medium text-[#F8F3EA]">{reference}</span>
                <button
                  type="button"
                  onClick={handleCopyReference}
                  aria-label="Copy reference ID"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/10 text-[#94A3BD] transition-colors hover:border-[#D4AF6A]/50 hover:text-[#F8F3EA] focus-visible:outline-2 focus-visible:outline-[#D4AF6A]"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-[#D4AF6A]" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
              </dd>
            </div>

            <div>
              <dt className="text-xs text-[#7F8CA6]">Status</dt>
              <dd className="mt-1.5 text-sm font-medium text-[#EADBC2]">Submitted (Demo)</dd>
            </div>

            <div>
              <dt className="text-xs text-[#7F8CA6]">Selected Project Type</dt>
              <dd className="mt-1.5 text-sm font-medium text-[#F8F3EA]">
                {record ? getProjectTypeLabel(record.data.projectType) : 'Demo Reference'}
              </dd>
            </div>
          </dl>

          {formattedDate && (
            <p className="mt-3 text-right text-xs text-[#7F8CA6]">
              Generated in session · {formattedDate}
            </p>
          )}
        </section>

        {/* Brief Submission Summary */}
        <section className="mt-6 rounded-2xl border border-[#E8D5B5]/14 bg-[#0B1122] p-6 sm:p-9">
          <h2 className="font-display text-lg font-medium text-[#F8F3EA]">
            Brief Submission Summary
          </h2>

          {record ? (
            <div className="mt-6 space-y-6 text-sm">
              <div className="grid grid-cols-1 gap-5 border-b border-white/[0.07] pb-6 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-[#7F8CA6]">Organisation</p>
                  <p className="mt-1 text-[#F8F3EA]">{record.data.businessName}</p>
                </div>
                <div>
                  <p className="text-xs text-[#7F8CA6]">Industry</p>
                  <p className="mt-1 text-[#F8F3EA]">{record.data.industry}</p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-xs text-[#7F8CA6]">Target Audience</p>
                  <p className="mt-1 text-[#E9E2D4]">{record.data.targetAudience}</p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-xs text-[#7F8CA6]">Business Context</p>
                  <p className="mt-1 whitespace-pre-line leading-relaxed text-[#C6D1E4]">
                    {record.data.businessDescription}
                  </p>
                </div>
              </div>

              <div className="space-y-4 border-b border-white/[0.07] pb-6">
                <div>
                  <p className="text-xs text-[#7F8CA6]">What You Want to Build</p>
                  <p className="mt-1 whitespace-pre-line leading-relaxed text-[#E9E2D4]">
                    {record.data.whatToBuild}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#7F8CA6]">Problem to Solve</p>
                  <p className="mt-1 whitespace-pre-line leading-relaxed text-[#C6D1E4]">
                    {record.data.problemToSolve}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#7F8CA6]">Main Objectives</p>
                  <p className="mt-1 whitespace-pre-line leading-relaxed text-[#C6D1E4]">
                    {record.data.objectives}
                  </p>
                </div>
              </div>

              <div className="space-y-4 border-b border-white/[0.07] pb-6">
                <div>
                  <p className="text-xs text-[#7F8CA6]">Selected Features</p>
                  {record.data.requiredFeatures.length > 0 ? (
                    <ul className="mt-2 flex flex-wrap gap-2">
                      {record.data.requiredFeatures.map((feature) => (
                        <li
                          key={feature}
                          className="rounded-lg border border-white/10 bg-[#070B16]/75 px-3 py-1 text-xs text-[#E9E2D4]"
                        >
                          {feature}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-1 text-xs text-[#7F8CA6]">Custom features specified below</p>
                  )}
                </div>

                {record.data.otherFeatures.trim() && (
                  <div>
                    <p className="text-xs text-[#7F8CA6]">Other Features</p>
                    <p className="mt-1 text-[#C6D1E4]">{record.data.otherFeatures}</p>
                  </div>
                )}

                {record.data.requiredIntegrations.trim() && (
                  <div>
                    <p className="text-xs text-[#7F8CA6]">Required Integrations</p>
                    <p className="mt-1 text-[#C6D1E4]">{record.data.requiredIntegrations}</p>
                  </div>
                )}

                {record.data.technicalRequirements.trim() && (
                  <div>
                    <p className="text-xs text-[#7F8CA6]">Technical Requirements</p>
                    <p className="mt-1 whitespace-pre-line leading-relaxed text-[#C6D1E4]">
                      {record.data.technicalRequirements}
                    </p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-[#7F8CA6]">Preferred Deadline</p>
                  <p className="mt-1 text-[#F8F3EA]">{record.data.preferredDeadline}</p>
                </div>
                <div>
                  <p className="text-xs text-[#7F8CA6]">Indicative Budget Range</p>
                  <p className="mt-1 text-[#E9E2D4]">
                    {record.data.budgetRange || 'Not specified'}
                  </p>
                </div>
                {record.data.timelineNotes.trim() && (
                  <div className="sm:col-span-2">
                    <p className="text-xs text-[#7F8CA6]">Timeline Notes</p>
                    <p className="mt-1 whitespace-pre-line leading-relaxed text-[#C6D1E4]">
                      {record.data.timelineNotes}
                    </p>
                  </div>
                )}
              </div>

              {record.data.referenceFiles.length > 0 && (
                <div className="border-t border-white/[0.07] pt-5">
                  <p className="text-xs text-[#7F8CA6]">
                    Reference Files ({record.data.referenceFiles.length} validated locally)
                  </p>
                  <ul className="mt-2.5 space-y-2">
                    {record.data.referenceFiles.map((file) => (
                      <li
                        key={file.id}
                        className="flex items-center justify-between rounded-lg border border-white/[0.07] bg-[#070B16]/60 px-3.5 py-2 text-xs"
                      >
                        <span className="flex items-center gap-2 truncate text-[#E9E2D4]">
                          <FileText className="h-3.5 w-3.5 shrink-0 text-[#D4AF6A]" aria-hidden="true" />
                          <span className="truncate">{file.name}</span>
                        </span>
                        <span className="ml-4 shrink-0 font-mono text-[#8E9BB3]">
                          {formatFileSize(file.size)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <p className="mt-3 text-sm leading-relaxed text-[#A8B4CA]">
              No active in-memory brief was found for reference{' '}
              <span className="font-mono text-[#F8F3EA]">{reference}</span>. Because this phase runs
              as a frontend demonstration without database persistence, summaries are only visible
              immediately after submitting from the brief wizard.
            </p>
          )}
        </section>

        {/* What Happens Next */}
        <section className="mt-6 rounded-2xl border border-[#E8D5B5]/14 bg-[#0B1122] p-6 sm:p-9">
          <h2 className="font-display text-lg font-medium text-[#F8F3EA]">What happens next</h2>

          <ol className="mt-6 space-y-5">
            {NEXT_STEPS.map((item) => (
              <li key={item.number} className="flex items-start gap-4">
                <span className="mt-0.5 font-mono text-xs tracking-wider text-[#D4AF6A]">
                  {item.number}
                </span>
                <div>
                  <h3 className="font-display text-sm font-medium text-[#F8F3EA]">{item.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#A8B4CA]">{item.description}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-8 flex flex-col gap-3 border-t border-white/[0.08] pt-6 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={() => onNavigate('/start-project')}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-white/12 px-5 text-sm font-medium text-[#D6DFEE] transition-colors hover:border-[#D4AF6A]/45 hover:text-[#F8F3EA] focus-visible:outline-2 focus-visible:outline-[#D4AF6A]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Start Another Brief</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#D4AF6A] px-6 text-sm font-semibold text-[#070B16] transition-colors hover:bg-[#DFC79F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF6A]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Return to Homepage</span>
            </button>
          </div>
        </section>
      </main>
    </div>
  );
};
