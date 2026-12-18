import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Lock,
  Plus,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { Logo } from '../Logo';
import { useAuth } from '../../context/AuthContext';
import { fetchClientRequestByIdOrReference } from '../../services/clientRequests';
import type { PersistedClientRequest } from '../../types/briefWizard';
import { getProjectTypeLabel } from '../../utils/briefValidation';

interface RequestStatusPageProps {
  requestIdOrReference: string;
  onNavigate: (path: string) => void;
}

const NEXT_STEPS = [
  {
    number: '01',
    title: 'Brief Review & Scope Framing',
    description:
      'Your agency delivery lead reviews the saved intake summary and frames the initial project scope.',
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
  requestIdOrReference,
  onNavigate,
}) => {
  const {
    user,
    session,
    loading: authLoading,
    hasAgencyAccess,
    isSupabaseConfigured,
    configError,
  } = useAuth();

  const [copied, setCopied] = useState(false);
  const [fetchState, setFetchState] = useState<'loading' | 'loaded' | 'not-found' | 'error'>(
    'loading'
  );
  const [record, setRecord] = useState<PersistedClientRequest | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  useEffect(() => {
    let cancelled = false;

    if (authLoading) {
      return;
    }

    if (!isSupabaseConfigured) {
      setFetchState('error');
      setErrorMessage(
        configError ?? 'Database configuration is missing. Unable to load this request.'
      );
      setRecord(null);
      return;
    }

    if (!user || !session) {
      setRecord(null);
      setErrorMessage(null);
      return;
    }

    const loadRequest = async () => {
      setFetchState('loading');
      setErrorMessage(null);

      const result = await fetchClientRequestByIdOrReference(requestIdOrReference);
      if (cancelled) return;

      if (result.requiresAuth) {
        setRecord(null);
        setFetchState('error');
        setErrorMessage(result.error ?? 'Authentication required to view this request.');
        return;
      }

      if (result.error) {
        setRecord(null);
        setFetchState('error');
        setErrorMessage(result.error);
        return;
      }

      if (result.notFound || !result.request) {
        setRecord(null);
        setFetchState('not-found');
        return;
      }

      setRecord(result.request);
      setFetchState('loaded');
    };

    void loadRequest();
    return () => {
      cancelled = true;
    };
  }, [
    authLoading,
    user,
    session,
    isSupabaseConfigured,
    configError,
    requestIdOrReference,
    reloadNonce,
  ]);

  const handleCopyReference = async () => {
    const textToCopy = record?.referenceCode ?? requestIdOrReference;
    if (!textToCopy) return;
    try {
      await navigator.clipboard.writeText(textToCopy);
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

  const loginRedirectUrl = `/login?redirect=${encodeURIComponent(
    `/request/${encodeURIComponent(requestIdOrReference)}`
  )}`;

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
        {authLoading ? (
          <section className="rounded-2xl border border-[#E8D5B5]/18 bg-[#0B1122] p-8 text-center sm:p-12">
            <Loader2 className="mx-auto h-7 w-7 animate-spin text-[#D4AF6A]" aria-hidden="true" />
            <p className="mt-4 font-display text-sm font-medium text-[#EADBC2]">
              Verifying workspace session…
            </p>
          </section>
        ) : !user || !session ? (
          <section className="rounded-2xl border border-[#E8D5B5]/20 bg-[#0B1122] p-6 shadow-[0_28px_80px_-28px_rgba(0,0,0,0.85)] sm:p-9">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#D4AF6A]/40 bg-[#D4AF6A]/10 text-[#D4AF6A]">
                <Lock className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#D4AF6A]">
                  Protected Request
                </p>
                <h1 className="font-editorial mt-1.5 text-2xl font-normal tracking-[-0.02em] text-[#F8F3EA] sm:text-3xl">
                  Sign in to view this project brief
                </h1>
                <p className="mt-2.5 text-sm leading-relaxed text-[#A8B4CA]">
                  Client requests are protected by account ownership and row-level security. Sign in
                  with the account that submitted this brief to view its status and details.
                </p>
              </div>
            </div>

            <div className="mt-7 flex flex-col gap-3 border-t border-white/[0.08] pt-6 sm:flex-row sm:items-center sm:justify-end">
              <button
                type="button"
                onClick={() => onNavigate('/')}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-white/12 px-5 text-sm font-medium text-[#D6DFEE] transition-colors hover:border-[#D4AF6A]/45 hover:text-[#F8F3EA] cursor-pointer"
              >
                Return to Homepage
              </button>
              <button
                type="button"
                onClick={() => onNavigate(loginRedirectUrl)}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#D4AF6A] px-6 text-sm font-semibold text-[#070B16] transition-colors hover:bg-[#DFC79F] cursor-pointer"
              >
                Sign In to View Request
              </button>
            </div>
          </section>
        ) : fetchState === 'loading' ? (
          <section className="rounded-2xl border border-[#E8D5B5]/18 bg-[#0B1122] p-8 text-center sm:p-12">
            <Loader2 className="mx-auto h-7 w-7 animate-spin text-[#D4AF6A]" aria-hidden="true" />
            <p className="mt-4 font-display text-sm font-medium text-[#EADBC2]">
              Loading your saved project brief…
            </p>
          </section>
        ) : fetchState === 'error' ? (
          <section className="rounded-2xl border border-[#E57373]/35 bg-[#0B1122] p-6 shadow-[0_28px_80px_-28px_rgba(0,0,0,0.85)] sm:p-9">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#E57373]/40 bg-[#E57373]/10 text-[#F29B9B]">
                <AlertCircle className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#F29B9B]">
                  Unable to Load Request
                </p>
                <h1 className="font-editorial mt-1.5 text-2xl font-normal tracking-[-0.02em] text-[#F8F3EA] sm:text-3xl">
                  We could not retrieve this brief
                </h1>
                <p className="mt-2.5 text-sm leading-relaxed text-[#F5B5B5]">
                  {errorMessage ?? 'An unexpected error occurred while reading from the database.'}
                </p>
              </div>
            </div>

            <div className="mt-7 flex flex-col gap-3 border-t border-white/[0.08] pt-6 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={() => onNavigate('/start-project')}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/12 px-5 text-sm font-medium text-[#D6DFEE] transition-colors hover:border-[#D4AF6A]/45 hover:text-[#F8F3EA] cursor-pointer"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Start a Brief</span>
              </button>

              <button
                type="button"
                onClick={() => setReloadNonce((n) => n + 1)}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#D4AF6A] px-6 text-sm font-semibold text-[#070B16] transition-colors hover:bg-[#DFC79F] cursor-pointer"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Retry</span>
              </button>
            </div>
          </section>
        ) : fetchState === 'not-found' || !record ? (
          <section className="rounded-2xl border border-[#E8D5B5]/20 bg-[#0B1122] p-6 shadow-[0_28px_80px_-28px_rgba(0,0,0,0.85)] sm:p-9">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#D4AF6A]/35 bg-[#D4AF6A]/10 text-[#D4AF6A]">
                <AlertCircle className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#D4AF6A]">
                  Request Not Found
                </p>
                <h1 className="font-editorial mt-1.5 text-2xl font-normal tracking-[-0.02em] text-[#F8F3EA] sm:text-3xl">
                  Brief unavailable for this account
                </h1>
                <p className="mt-2.5 text-sm leading-relaxed text-[#A8B4CA]">
                  No project brief matching{' '}
                  <span className="font-mono text-[#F8F3EA]">{requestIdOrReference}</span> was
                  found for your signed-in account. Requests are private and accessible only to the
                  submitting client or authorized agency team.
                </p>
              </div>
            </div>

            <div className="mt-7 flex flex-col gap-3 border-t border-white/[0.08] pt-6 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={() => onNavigate('/start-project')}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/12 px-5 text-sm font-medium text-[#D6DFEE] transition-colors hover:border-[#D4AF6A]/45 hover:text-[#F8F3EA] cursor-pointer"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Start New Brief</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate(hasAgencyAccess ? '/app/requests' : '/portal')}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#D4AF6A] px-6 text-sm font-semibold text-[#070B16] transition-colors hover:bg-[#DFC79F] cursor-pointer"
              >
                {hasAgencyAccess ? 'Open Request Inbox' : 'Open Client Portal'}
              </button>
            </div>
          </section>
        ) : (
          <>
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
                  {record.status}
                </span>
              </div>

              {/* Saved Confirmation Notice */}
              <div
                role="status"
                className="mt-6 flex items-start gap-3 rounded-xl border border-[#D4AF6A]/25 bg-[#070B16]/75 px-4 py-3.5 text-xs leading-relaxed text-[#C6D1E4]"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF6A]" aria-hidden="true" />
                <p>
                  Your project brief has been saved to your account under reference{' '}
                  <strong className="font-mono font-medium text-[#F8F3EA]">
                    {record.referenceCode}
                  </strong>
                  . You can safely refresh or bookmark this page to check its current status.
                </p>
              </div>

              {/* Core Reference Metadata */}
              <dl className="mt-7 grid grid-cols-1 gap-4 rounded-xl border border-white/[0.08] bg-[#070B16]/60 p-5 sm:grid-cols-3">
                <div>
                  <dt className="text-xs text-[#7F8CA6]">Reference ID</dt>
                  <dd className="mt-1.5 flex items-center gap-2">
                    <span className="font-mono text-sm font-medium text-[#F8F3EA]">
                      {record.referenceCode}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyReference}
                      aria-label="Copy reference ID"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/10 text-[#94A3BD] transition-colors hover:border-[#D4AF6A]/50 hover:text-[#F8F3EA] focus-visible:outline-2 focus-visible:outline-[#D4AF6A] cursor-pointer"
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
                  <dd className="mt-1.5 text-sm font-medium text-[#EADBC2]">{record.status}</dd>
                </div>

                <div>
                  <dt className="text-xs text-[#7F8CA6]">Selected Project Type</dt>
                  <dd className="mt-1.5 text-sm font-medium text-[#F8F3EA]">
                    {getProjectTypeLabel(record.projectType)}
                  </dd>
                </div>
              </dl>

              {record.status === 'Rejected' && record.rejectionReason && (
                <div className="mt-4 rounded-xl border border-[#E57373]/35 bg-[#E57373]/10 px-4 py-3 text-xs leading-relaxed text-[#F5B5B5]">
                  <span className="font-medium text-[#F8F3EA]">Reviewer note: </span>
                  {record.rejectionReason}
                </div>
              )}

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#7F8CA6]">
                {record.selectedPlan ? (
                  <span>
                    Selected plan:{' '}
                    <span className="capitalize text-[#EADBC2]">{record.selectedPlan}</span>
                  </span>
                ) : (
                  <span />
                )}
                {formattedDate && <span>Submitted · {formattedDate}</span>}
              </div>
            </section>

            {/* Brief Submission Summary */}
            <section className="mt-6 rounded-2xl border border-[#E8D5B5]/14 bg-[#0B1122] p-6 sm:p-9">
              <h2 className="font-display text-lg font-medium text-[#F8F3EA]">
                Brief Submission Summary
              </h2>

              <div className="mt-6 space-y-6 text-sm">
                <div className="grid grid-cols-1 gap-5 border-b border-white/[0.07] pb-6 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-[#7F8CA6]">Organisation</p>
                    <p className="mt-1 text-[#F8F3EA]">{record.businessName}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#7F8CA6]">Industry</p>
                    <p className="mt-1 text-[#F8F3EA]">{record.industry}</p>
                  </div>
                  <div className="sm:col-span-2">
                    <p className="text-xs text-[#7F8CA6]">Target Audience</p>
                    <p className="mt-1 text-[#E9E2D4]">{record.targetAudience}</p>
                  </div>
                  <div className="sm:col-span-2">
                    <p className="text-xs text-[#7F8CA6]">Business Context</p>
                    <p className="mt-1 whitespace-pre-line leading-relaxed text-[#C6D1E4]">
                      {record.businessDescription}
                    </p>
                  </div>
                </div>

                <div className="space-y-4 border-b border-white/[0.07] pb-6">
                  <div>
                    <p className="text-xs text-[#7F8CA6]">What You Want to Build</p>
                    <p className="mt-1 whitespace-pre-line leading-relaxed text-[#E9E2D4]">
                      {record.whatToBuild}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#7F8CA6]">Problem to Solve</p>
                    <p className="mt-1 whitespace-pre-line leading-relaxed text-[#C6D1E4]">
                      {record.problemToSolve}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#7F8CA6]">Main Objectives</p>
                    <p className="mt-1 whitespace-pre-line leading-relaxed text-[#C6D1E4]">
                      {record.objectives}
                    </p>
                  </div>
                </div>

                <div className="space-y-4 border-b border-white/[0.07] pb-6">
                  <div>
                    <p className="text-xs text-[#7F8CA6]">Selected Features</p>
                    {record.requiredFeatures.length > 0 ? (
                      <ul className="mt-2 flex flex-wrap gap-2">
                        {record.requiredFeatures.map((feature) => (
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

                  {record.otherFeatures.trim() && (
                    <div>
                      <p className="text-xs text-[#7F8CA6]">Other Features</p>
                      <p className="mt-1 text-[#C6D1E4]">{record.otherFeatures}</p>
                    </div>
                  )}

                  {record.requiredIntegrations.trim() && (
                    <div>
                      <p className="text-xs text-[#7F8CA6]">Required Integrations</p>
                      <p className="mt-1 text-[#C6D1E4]">{record.requiredIntegrations}</p>
                    </div>
                  )}

                  {record.technicalRequirements.trim() && (
                    <div>
                      <p className="text-xs text-[#7F8CA6]">Technical Requirements</p>
                      <p className="mt-1 whitespace-pre-line leading-relaxed text-[#C6D1E4]">
                        {record.technicalRequirements}
                      </p>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-[#7F8CA6]">Preferred Deadline</p>
                    <p className="mt-1 text-[#F8F3EA]">{record.preferredDeadline}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#7F8CA6]">Indicative Budget Range</p>
                    <p className="mt-1 text-[#E9E2D4]">
                      {record.budgetRange || 'Not specified'}
                    </p>
                  </div>
                  {record.timelineNotes.trim() && (
                    <div className="sm:col-span-2">
                      <p className="text-xs text-[#7F8CA6]">Timeline Notes</p>
                      <p className="mt-1 whitespace-pre-line leading-relaxed text-[#C6D1E4]">
                        {record.timelineNotes}
                      </p>
                    </div>
                  )}
                </div>
              </div>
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
                      <h3 className="font-display text-sm font-medium text-[#F8F3EA]">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#A8B4CA]">
                        {item.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>

              <div className="mt-8 flex flex-col gap-3 border-t border-white/[0.08] pt-6 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={() => onNavigate('/start-project')}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-white/12 px-5 text-sm font-medium text-[#D6DFEE] transition-colors hover:border-[#D4AF6A]/45 hover:text-[#F8F3EA] focus-visible:outline-2 focus-visible:outline-[#D4AF6A] cursor-pointer"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Start Another Brief</span>
                </button>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  {hasAgencyAccess && (
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate(`/app/brief-analysis/${encodeURIComponent(record.id)}`)
                      }
                      className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#D4AF6A]/45 bg-[#0F172D] px-5 text-sm font-medium text-[#EADBC2] transition-colors hover:border-[#D4AF6A] hover:text-[#F8F3EA] focus-visible:outline-2 focus-visible:outline-[#D4AF6A] cursor-pointer"
                    >
                      <Sparkles className="h-4 w-4 text-[#D4AF6A]" aria-hidden="true" />
                      <span>Open AI Brief Analysis</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onNavigate(hasAgencyAccess ? '/app/dashboard' : '/portal')}
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#D4AF6A] px-6 text-sm font-semibold text-[#070B16] transition-colors hover:bg-[#DFC79F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF6A] cursor-pointer"
                  >
                    <span>{hasAgencyAccess ? 'Open Agency Workspace' : 'Open Client Portal'}</span>
                  </button>
                </div>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
};
