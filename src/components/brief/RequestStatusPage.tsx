import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Lock,
  MessageCircleQuestion,
  Plus,
  RefreshCw,
  Send,
  Sparkles,
} from 'lucide-react';
import { Logo } from '../Logo';
import { useAuth } from '../../context/AuthContext';
import { fetchClientRequestByIdOrReference } from '../../services/clientRequests';
import {
  fetchClarificationsForRequest,
  findConvertedProjectIdForRequest,
  submitClientClarificationAnswer,
} from '../../services/scopeApprovals';
import type { PersistedClarification } from '../../types/agencyWorkspace';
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
  const [clarifications, setClarifications] = useState<PersistedClarification[]>([]);
  const [convertedProjectId, setConvertedProjectId] = useState<string | null>(null);
  const [clarError, setClarError] = useState<string | null>(null);
  const [answerDrafts, setAnswerDrafts] = useState<Record<string, string>>({});
  const [answerErrors, setAnswerErrors] = useState<Record<string, string>>({});
  const [submittingClarId, setSubmittingClarId] = useState<string | null>(null);
  const [clarSuccessMsg, setClarSuccessMsg] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  useEffect(() => {
    let cancelled = false;
    if (authLoading) return;

    if (!isSupabaseConfigured) {
      setFetchState('error');
      setErrorMessage(
        configError ?? 'Database configuration is missing. Unable to load this request.'
      );
      setRecord(null);
      setClarifications([]);
      setConvertedProjectId(null);
      return;
    }

    if (!user || !session) {
      setRecord(null);
      setClarifications([]);
      setConvertedProjectId(null);
      setErrorMessage(null);
      return;
    }

    const loadRequest = async () => {
      setFetchState('loading');
      setErrorMessage(null);
      setClarError(null);

      const result = await fetchClientRequestByIdOrReference(requestIdOrReference);
      if (cancelled) return;

      if (result.requiresAuth) {
        setRecord(null);
        setClarifications([]);
        setConvertedProjectId(null);
        setFetchState('error');
        setErrorMessage(result.error ?? 'Authentication required to view this request.');
        return;
      }

      if (result.error) {
        setRecord(null);
        setClarifications([]);
        setConvertedProjectId(null);
        setFetchState('error');
        setErrorMessage(result.error);
        return;
      }

      if (result.notFound || !result.request) {
        setRecord(null);
        setClarifications([]);
        setConvertedProjectId(null);
        setFetchState('not-found');
        return;
      }

      setRecord(result.request);
      setFetchState('loaded');

      const [clarRes, projectId] = await Promise.all([
        fetchClarificationsForRequest(result.request.id),
        result.request.status === 'Converted'
          ? findConvertedProjectIdForRequest(result.request.id)
          : Promise.resolve(null),
      ]);
      if (cancelled) return;

      setClarifications(clarRes.clarifications);
      setClarError(clarRes.error);
      setConvertedProjectId(projectId);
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
      // Clipboard API may be unavailable
    }
  };

  const handleSubmitClarificationAnswer = async (clarificationId: string) => {
    const draft = (answerDrafts[clarificationId] ?? '').trim();
    if (!draft) {
      setAnswerErrors((prev) => ({
        ...prev,
        [clarificationId]: 'Please enter an answer before submitting.',
      }));
      return;
    }

    setSubmittingClarId(clarificationId);
    setClarSuccessMsg(null);
    setAnswerErrors((prev) => {
      const next = { ...prev };
      delete next[clarificationId];
      return next;
    });

    const res = await submitClientClarificationAnswer({
      clarificationId,
      answer: draft,
    });

    setSubmittingClarId(null);

    if (res.error || !res.clarification) {
      setAnswerErrors((prev) => ({
        ...prev,
        [clarificationId]: res.error ?? 'Unable to submit your answer. Please try again.',
      }));
      return;
    }

    setAnswerDrafts((prev) => {
      const next = { ...prev };
      delete next[clarificationId];
      return next;
    });
    setClarSuccessMsg('Your clarification response has been saved for the delivery team.');

    if (record) {
      const refreshed = await fetchClarificationsForRequest(record.id);
      if (!refreshed.error) {
        setClarifications(refreshed.clarifications);
      } else {
        setClarifications((prev) =>
          prev.map((c) => (c.id === clarificationId ? res.clarification! : c))
        );
      }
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
    <div className="flex min-h-screen flex-col bg-[#070B16] text-[#F8F9FA]">
      <header className="border-b border-white/[0.08] bg-[#070B16]">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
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

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        {authLoading ? (
          <section className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-10 text-center">
            <Loader2 className="mx-auto h-6 w-6 animate-spin text-[#D4AF6A]" aria-hidden="true" />
            <p className="mt-3 text-[13.5px] font-medium text-[#CBD5E1]">
              Verifying workspace session…
            </p>
          </section>
        ) : !user || !session ? (
          <section className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-6 sm:p-9">
            <div className="flex items-start gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#D4AF6A]/30 bg-[#D4AF6A]/10 text-[#D4AF6A]">
                <Lock className="h-4.5 w-4.5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-[12px] font-medium text-[#D4AF6A]">Protected Request</p>
                <h1 className="mt-1 font-editorial text-[24px] font-semibold tracking-[-0.02em] text-[#F8F9FA] sm:text-[26px]">
                  Sign in to view this project brief
                </h1>
                <p className="mt-2 text-[14px] leading-relaxed text-[#94A3B8]">
                  Client requests are protected by account ownership and row-level security. Sign in
                  with the account that submitted this brief to view its status and details.
                </p>
              </div>
            </div>

            <div className="mt-7 flex flex-col gap-3 border-t border-white/[0.08] pt-6 sm:flex-row sm:items-center sm:justify-end">
              <button
                type="button"
                onClick={() => onNavigate('/')}
                className="inline-flex h-10 items-center justify-center rounded-md border border-white/[0.14] bg-[#0B1122] px-5 text-[13.5px] font-medium text-[#F8F9FA] hover:bg-white/[0.06] cursor-pointer"
              >
                Return Home
              </button>
              <button
                type="button"
                onClick={() => onNavigate(loginRedirectUrl)}
                className="inline-flex h-10 items-center justify-center rounded-md bg-[#D4AF6A] px-5 text-[13.5px] font-medium text-[#070B16] hover:bg-[#E0BF7E] cursor-pointer"
              >
                Sign In to View Request
              </button>
            </div>
          </section>
        ) : fetchState === 'loading' ? (
          <section className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-10 text-center">
            <Loader2 className="mx-auto h-6 w-6 animate-spin text-[#D4AF6A]" aria-hidden="true" />
            <p className="mt-3 text-[13.5px] font-medium text-[#CBD5E1]">
              Loading your saved project brief…
            </p>
          </section>
        ) : fetchState === 'error' ? (
          <section className="rounded-xl border border-rose-400/30 bg-[#0B1122] p-6 sm:p-9">
            <div className="flex items-start gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-rose-400/30 bg-rose-500/10 text-rose-200">
                <AlertCircle className="h-4.5 w-4.5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-[12px] font-medium text-rose-200">Unable to Load Request</p>
                <h1 className="mt-1 font-editorial text-[24px] font-semibold tracking-[-0.02em] text-[#F8F9FA]">
                  We could not retrieve this brief
                </h1>
                <p className="mt-2 text-[14px] leading-relaxed text-rose-200">
                  {errorMessage ?? 'An unexpected error occurred while reading from the database.'}
                </p>
              </div>
            </div>

            <div className="mt-7 flex flex-col gap-3 border-t border-white/[0.08] pt-6 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={() => onNavigate('/start-project')}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-white/[0.14] bg-[#0B1122] px-4 text-[13.5px] font-medium text-[#F8F9FA] hover:bg-white/[0.06] cursor-pointer"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Start a Brief</span>
              </button>

              <button
                type="button"
                onClick={() => setReloadNonce((n) => n + 1)}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-[#D4AF6A] px-5 text-[13.5px] font-medium text-[#070B16] hover:bg-[#E0BF7E] cursor-pointer"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Retry</span>
              </button>
            </div>
          </section>
        ) : fetchState === 'not-found' || !record ? (
          <section className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-6 sm:p-9">
            <div className="flex items-start gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-amber-400/35 bg-amber-500/10 text-amber-200">
                <AlertCircle className="h-4.5 w-4.5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-[12px] font-medium text-amber-200">Request Not Found</p>
                <h1 className="mt-1 font-editorial text-[24px] font-semibold tracking-[-0.02em] text-[#F8F9FA]">
                  Brief unavailable for this account
                </h1>
                <p className="mt-2 text-[14px] leading-relaxed text-[#94A3B8]">
                  No project brief matching{' '}
                  <span className="font-mono text-[#F8F9FA]">{requestIdOrReference}</span> was found
                  for your signed-in account. Requests are private and accessible only to the
                  submitting client or authorized agency team.
                </p>
              </div>
            </div>

            <div className="mt-7 flex flex-col gap-3 border-t border-white/[0.08] pt-6 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={() => onNavigate('/start-project')}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-white/[0.14] bg-[#0B1122] px-4 text-[13.5px] font-medium text-[#F8F9FA] hover:bg-white/[0.06] cursor-pointer"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Start New Brief</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate(hasAgencyAccess ? '/app/requests' : '/portal')}
                className="inline-flex h-10 items-center justify-center rounded-md bg-[#D4AF6A] px-5 text-[13.5px] font-medium text-[#070B16] hover:bg-[#E0BF7E] cursor-pointer"
              >
                {hasAgencyAccess ? 'Open Request Inbox' : 'Open Client Portal'}
              </button>
            </div>
          </section>
        ) : (
          <>
            <section className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-6 sm:p-9">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-emerald-400/30 bg-emerald-500/10 text-emerald-200">
                    <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-[12px] font-medium text-[#94A3B8]">Request Confirmation</p>
                    <h1 className="mt-0.5 font-editorial text-[26px] font-semibold tracking-[-0.025em] text-[#F8F9FA] sm:text-[30px]">
                      Project brief received
                    </h1>
                  </div>
                </div>

                <span className="inline-flex w-fit items-center rounded-md border border-[#D4AF6A]/30 bg-[#D4AF6A]/10 px-3 py-1 text-[12.5px] font-medium text-[#D4AF6A]">
                  {record.status}
                </span>
              </div>

              <div
                role="status"
                className="mt-6 flex items-start gap-2.5 rounded-md border border-white/[0.08] bg-[#070B16] px-4 py-3 text-[13px] leading-relaxed text-[#CBD5E1]"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-200" aria-hidden="true" />
                <p>
                  Your project brief has been saved to your account under reference{' '}
                  <strong className="font-mono font-medium text-[#F8F9FA]">
                    {record.referenceCode}
                  </strong>
                  . You can safely refresh or bookmark this page to check its current status.
                </p>
              </div>

              <dl className="mt-6 grid grid-cols-1 gap-4 rounded-lg border border-white/[0.08] bg-[#070B16]/90 p-5 sm:grid-cols-3">
                <div>
                  <dt className="text-[12px] text-[#8F99AA]">Reference ID</dt>
                  <dd className="mt-1 flex items-center gap-2">
                    <span className="font-mono text-[13.5px] font-medium text-[#F8F9FA]">
                      {record.referenceCode}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyReference}
                      aria-label="Copy reference ID"
                      className="inline-flex h-7 w-7 items-center justify-center rounded border border-white/[0.14] bg-[#0B1122] text-[#94A3B8] transition-colors hover:text-[#F8F9FA] cursor-pointer"
                    >
                      {copied ? (
                        <Check className="h-3.5 w-3.5 text-emerald-200" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </dd>
                </div>

                <div>
                  <dt className="text-[12px] text-[#8F99AA]">Status</dt>
                  <dd className="mt-1 text-[14px] font-medium text-[#F8F9FA]">{record.status}</dd>
                </div>

                <div>
                  <dt className="text-[12px] text-[#8F99AA]">Selected Project Type</dt>
                  <dd className="mt-1 text-[14px] font-medium text-[#F8F9FA]">
                    {getProjectTypeLabel(record.projectType)}
                  </dd>
                </div>
              </dl>

              {record.status === 'Approved' && (
                <div className="mt-4 flex items-start gap-3 rounded-md border border-emerald-400/30 bg-emerald-500/10 px-4 py-3.5 text-[13px] leading-relaxed text-emerald-200">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">Scope approved</p>
                    <p className="mt-0.5 text-[#2D5E45]">
                      Your agency team has approved the project scope and is preparing your delivery
                      workspace and milestone schedule.
                    </p>
                  </div>
                </div>
              )}

              {record.status === 'Needs Clarification' && (
                <div className="mt-4 flex items-start gap-3 rounded-md border border-amber-400/35 bg-amber-500/10 px-4 py-3.5 text-[13px] leading-relaxed text-amber-200">
                  <MessageCircleQuestion className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">Clarification requested</p>
                    <p className="mt-0.5">
                      Your delivery lead has posted follow-up questions below. Please share your
                      answers so scope review can continue.
                    </p>
                  </div>
                </div>
              )}

              {record.status === 'Converted' && (
                <div className="mt-4 flex flex-col gap-3 rounded-md border border-emerald-400/30 bg-emerald-500/10 px-4 py-3.5 text-[13px] leading-relaxed text-emerald-200 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <div>
                      <p className="font-semibold">Converted to active project</p>
                      <p className="mt-0.5 text-[#2D5E45]">
                        This approved brief is now an active delivery project with milestones and
                        progress tracking in your client portal.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate(
                        convertedProjectId
                          ? `/portal/projects/${encodeURIComponent(convertedProjectId)}`
                          : '/portal'
                      )
                    }
                    className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-md bg-[#D4AF6A] px-4 text-[12.5px] font-medium text-[#070B16] hover:bg-[#E0BF7E] cursor-pointer"
                  >
                    <span>Open Project Portal</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}

              {record.status === 'Rejected' && record.rejectionReason && (
                <div className="mt-4 rounded-md border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-[13px] leading-relaxed text-rose-200">
                  <span className="font-semibold">Reviewer note: </span>
                  {record.rejectionReason}
                </div>
              )}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#8F99AA]">
                {record.selectedPlan ? (
                  <span>
                    Selected plan:{' '}
                    <span className="font-medium capitalize text-[#F8F9FA]">
                      {record.selectedPlan}
                    </span>
                  </span>
                ) : (
                  <span />
                )}
                {formattedDate && <span className="tabular-nums">Submitted · {formattedDate}</span>}
              </div>
            </section>

            {(record.status === 'Needs Clarification' ||
              clarifications.length > 0 ||
              clarError) && (
              <section className="mt-6 rounded-xl border border-white/[0.08] bg-[#0B1122] p-6 sm:p-9">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
                  <div className="flex items-center gap-2.5">
                    <MessageCircleQuestion className="h-4.5 w-4.5 text-[#D4AF6A]" aria-hidden="true" />
                    <h2 className="font-editorial text-[17px] font-semibold text-[#F8F9FA]">
                      Clarification Questions
                    </h2>
                  </div>
                  <span className="font-mono text-[12px] text-[#8F99AA] tabular-nums">
                    {clarifications.filter((c) => c.status === 'Pending').length} pending
                  </span>
                </div>

                {clarSuccessMsg && (
                  <div
                    role="status"
                    className="mt-4 flex items-center gap-2 rounded-md border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-[13px] text-emerald-200"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{clarSuccessMsg}</span>
                  </div>
                )}

                {clarError && (
                  <div
                    role="alert"
                    className="mt-4 rounded-md border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-[13px] text-rose-200"
                  >
                    {clarError}
                  </div>
                )}

                {clarifications.length === 0 ? (
                  <p className="mt-5 text-[13.5px] text-[#8F99AA]">
                    No clarification questions are listed yet. Refresh shortly if your agency lead
                    just requested details.
                  </p>
                ) : (
                  <div className="mt-5 space-y-4">
                    {clarifications.map((clr) => {
                      const isPending = clr.status === 'Pending';
                      const isSubmitting = submittingClarId === clr.id;
                      const err = answerErrors[clr.id];
                      return (
                        <article
                          key={clr.id}
                          className="rounded-lg border border-white/[0.08] bg-[#070B16]/90 p-5"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <p className="text-[14px] font-medium leading-relaxed text-[#F8F9FA]">
                              {clr.question}
                            </p>
                            <span
                              className={`shrink-0 text-[12px] font-medium ${
                                isPending ? 'text-amber-200' : 'text-emerald-200'
                              }`}
                            >
                              {clr.status}
                            </span>
                          </div>

                          <p className="mt-1.5 font-mono text-[11.5px] text-[#8F99AA] tabular-nums">
                            Asked{' '}
                            {new Date(clr.askedAt).toLocaleString(undefined, {
                              dateStyle: 'medium',
                              timeStyle: 'short',
                            })}
                          </p>

                          {isPending ? (
                            <div className="mt-4 space-y-3">
                              <label htmlFor={`req-clr-${clr.id}`} className="sr-only">
                                Your answer
                              </label>
                              <textarea
                                id={`req-clr-${clr.id}`}
                                rows={2}
                                value={answerDrafts[clr.id] ?? ''}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setAnswerDrafts((prev) => ({ ...prev, [clr.id]: val }));
                                  if (err) {
                                    setAnswerErrors((prev) => {
                                      const next = { ...prev };
                                      delete next[clr.id];
                                      return next;
                                    });
                                  }
                                }}
                                placeholder="Type your response here…"
                                className="w-full resize-y rounded-md border border-white/[0.14] bg-[#0B1122] px-3.5 py-2.5 text-[14px] text-[#F8F9FA] placeholder:text-[#667085] focus:border-[#D4AF6A]/55 focus:outline-none focus:ring-2 focus:ring-[#D4AF6A]/25"
                              />
                              {err && (
                                <p role="alert" className="text-[12px] text-rose-200">
                                  {err}
                                </p>
                              )}
                              <button
                                type="button"
                                disabled={isSubmitting}
                                onClick={() => void handleSubmitClarificationAnswer(clr.id)}
                                className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#D4AF6A] px-4 text-[13px] font-medium text-[#070B16] hover:bg-[#E0BF7E] disabled:opacity-60 cursor-pointer"
                              >
                                {isSubmitting ? (
                                  <>
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                                    <span>Saving…</span>
                                  </>
                                ) : (
                                  <>
                                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Submit Answer</span>
                                  </>
                                )}
                              </button>
                            </div>
                          ) : (
                            <div className="mt-4 rounded-md border border-white/[0.08] bg-[#0B1122] p-3.5">
                              <p className="flex items-center gap-1.5 text-[12px] font-medium text-emerald-200">
                                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Your Answer</span>
                              </p>
                              <p className="mt-1 text-[13.5px] text-[#F8F9FA]">{clr.answer}</p>
                            </div>
                          )}
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            <section className="mt-6 rounded-xl border border-white/[0.08] bg-[#0B1122] p-6 sm:p-9">
              <h2 className="font-editorial text-[17px] font-semibold text-[#F8F9FA]">
                Brief Submission Summary
              </h2>

              <div className="mt-5 space-y-6 text-[14px]">
                <div className="grid grid-cols-1 gap-5 border-b border-white/[0.08] pb-6 sm:grid-cols-2">
                  <div>
                    <p className="text-[12px] text-[#8F99AA]">Organisation</p>
                    <p className="mt-1 font-medium text-[#F8F9FA]">{record.businessName}</p>
                  </div>
                  <div>
                    <p className="text-[12px] text-[#8F99AA]">Industry</p>
                    <p className="mt-1 font-medium text-[#F8F9FA]">{record.industry}</p>
                  </div>
                  <div className="sm:col-span-2">
                    <p className="text-[12px] text-[#8F99AA]">Target Audience</p>
                    <p className="mt-1 text-[#F8F9FA]">{record.targetAudience}</p>
                  </div>
                  <div className="sm:col-span-2">
                    <p className="text-[12px] text-[#8F99AA]">Business Context</p>
                    <p className="mt-1 whitespace-pre-line leading-relaxed text-[#CBD5E1]">
                      {record.businessDescription}
                    </p>
                  </div>
                </div>

                <div className="space-y-4 border-b border-white/[0.08] pb-6">
                  <div>
                    <p className="text-[12px] text-[#8F99AA]">What You Want to Build</p>
                    <p className="mt-1 whitespace-pre-line leading-relaxed text-[#F8F9FA]">
                      {record.whatToBuild}
                    </p>
                  </div>
                  <div>
                    <p className="text-[12px] text-[#8F99AA]">Problem to Solve</p>
                    <p className="mt-1 whitespace-pre-line leading-relaxed text-[#CBD5E1]">
                      {record.problemToSolve}
                    </p>
                  </div>
                  <div>
                    <p className="text-[12px] text-[#8F99AA]">Main Objectives</p>
                    <p className="mt-1 whitespace-pre-line leading-relaxed text-[#CBD5E1]">
                      {record.objectives}
                    </p>
                  </div>
                </div>

                <div className="space-y-4 border-b border-white/[0.08] pb-6">
                  <div>
                    <p className="text-[12px] text-[#8F99AA]">Selected Features</p>
                    {record.requiredFeatures.length > 0 ? (
                      <p className="mt-1 leading-relaxed text-[#F8F9FA]">
                        {record.requiredFeatures.join(' · ')}
                      </p>
                    ) : (
                      <p className="mt-1 text-[13px] text-[#8F99AA]">
                        Custom features specified below
                      </p>
                    )}
                  </div>

                  {record.otherFeatures.trim() && (
                    <div>
                      <p className="text-[12px] text-[#8F99AA]">Other Features</p>
                      <p className="mt-1 text-[#CBD5E1]">{record.otherFeatures}</p>
                    </div>
                  )}

                  {record.requiredIntegrations.trim() && (
                    <div>
                      <p className="text-[12px] text-[#8F99AA]">Required Integrations</p>
                      <p className="mt-1 text-[#CBD5E1]">{record.requiredIntegrations}</p>
                    </div>
                  )}

                  {record.technicalRequirements.trim() && (
                    <div>
                      <p className="text-[12px] text-[#8F99AA]">Technical Requirements</p>
                      <p className="mt-1 whitespace-pre-line leading-relaxed text-[#CBD5E1]">
                        {record.technicalRequirements}
                      </p>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <p className="text-[12px] text-[#8F99AA]">Preferred Deadline</p>
                    <p className="mt-1 font-medium text-[#F8F9FA]">{record.preferredDeadline}</p>
                  </div>
                  <div>
                    <p className="text-[12px] text-[#8F99AA]">Indicative Budget Range</p>
                    <p className="mt-1 font-medium text-[#F8F9FA] tabular-nums">
                      {record.budgetRange || 'Not specified'}
                    </p>
                  </div>
                  {record.timelineNotes.trim() && (
                    <div className="sm:col-span-2">
                      <p className="text-[12px] text-[#8F99AA]">Timeline Notes</p>
                      <p className="mt-1 whitespace-pre-line leading-relaxed text-[#CBD5E1]">
                        {record.timelineNotes}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </section>

            <section className="mt-6 rounded-xl border border-white/[0.08] bg-[#0B1122] p-6 sm:p-9">
              <h2 className="font-editorial text-[17px] font-semibold text-[#F8F9FA]">
                What happens next
              </h2>

              <ol className="mt-5 divide-y divide-white/[0.08]">
                {NEXT_STEPS.map((item) => (
                  <li key={item.number} className="flex items-start gap-4 py-4 first:pt-0 last:pb-0">
                    <span className="mt-0.5 font-mono text-[12px] font-medium text-[#D4AF6A] tabular-nums">
                      {item.number}
                    </span>
                    <div>
                      <h3 className="font-editorial text-[14.5px] font-semibold text-[#F8F9FA]">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-[13px] leading-relaxed text-[#94A3B8]">
                        {item.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>

              <div className="mt-7 flex flex-col gap-3 border-t border-white/[0.08] pt-6 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={() => onNavigate('/start-project')}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-md border border-white/[0.14] bg-[#0B1122] px-4 text-[13.5px] font-medium text-[#F8F9FA] hover:bg-white/[0.06] cursor-pointer"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Start Another Brief</span>
                </button>

                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                  {hasAgencyAccess && (
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate(`/app/brief-analysis/${encodeURIComponent(record.id)}`)
                      }
                      className="inline-flex h-10 items-center justify-center gap-1.5 rounded-md border border-white/[0.14] bg-[#0B1122] px-4 text-[13.5px] font-medium text-[#F8F9FA] hover:bg-white/[0.06] cursor-pointer"
                    >
                      <Sparkles className="h-4 w-4 text-[#D4AF6A]" aria-hidden="true" />
                      <span>Open AI Brief Analysis</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onNavigate(hasAgencyAccess ? '/app/dashboard' : '/portal')}
                    className="inline-flex h-10 items-center justify-center rounded-md bg-[#D4AF6A] px-5 text-[13.5px] font-medium text-[#070B16] hover:bg-[#E0BF7E] cursor-pointer"
                  >
                    {hasAgencyAccess ? 'Open Agency Workspace' : 'Open Client Portal'}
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
