import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  FolderPlus,
  History,
  Loader2,
  MessageCircleQuestion,
  MessageSquarePlus,
  Pencil,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  StickyNote,
  X,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { cloneBriefAnalysisData } from '../../data/sampleBriefAnalysis';
import {
  createOverviewFromPersistedRequest,
  saveEditedAiAnalysis,
} from '../../services/aiAnalyses';
import { convertApprovedRequestToProject } from '../../services/projects';
import {
  addInternalScopeNote,
  approveRequestScopeDecision,
  fetchRequestReviewBundle,
  rejectRequestDecision,
  submitClarificationRequest,
  type RequestReviewBundle,
} from '../../services/scopeApprovals';
import { AgencyRequestRecord, ScopeDecisionType } from '../../types/agencyWorkspace';
import { BriefAnalysisData } from '../../types/briefAnalysis';
import { getProjectTypeLabel } from '../../utils/briefValidation';
import { OriginalBriefOverview } from '../analysis/OriginalBriefOverview';
import { AnalysisSections } from '../analysis/AnalysisSections';
import { ApproveScopeModal, ClarificationModal } from '../analysis/ReviewActionModals';
import { AgencyLayout } from './AgencyLayout';
import { RequestStatusBadge } from './AgencyStatusBadges';
import {
  AddInternalNoteModal,
  ConvertToProjectModal,
  RejectRequestModal,
} from './RequestReviewModals';

interface RequestReviewPageProps {
  routeRequestId?: string;
  request?: AgencyRequestRecord;
  openRequestsCount: number;
  onNavigate: (path: string) => void;
  onSaveAnalysis: (requestId: string, analysis: BriefAnalysisData) => void;
  onRequestClarification: (requestId: string, question: string) => void;
  onAddInternalNote: (requestId: string, note: string) => void;
  onApproveScope: (requestId: string) => void;
  onRejectRequest: (requestId: string, reason: string) => void;
  onConvertToProject: (requestId: string) => string | undefined;
}

function isDemoId(value: string): boolean {
  const trimmed = value.trim();
  return /^DEMO-BRF-/i.test(trimmed) || trimmed.toLowerCase() === 'demo';
}

function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return iso;
  }
}

const DECISION_LABELS: Record<ScopeDecisionType, { label: string; className: string }> = {
  approved: {
    label: 'Approved',
    className: 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200',
  },
  rejected: {
    label: 'Rejected',
    className: 'border-rose-400/30 bg-rose-500/10 text-rose-200',
  },
  clarification_requested: {
    label: 'Clarification Requested',
    className: 'border-amber-400/35 bg-amber-500/10 text-amber-200',
  },
  internal_note: {
    label: 'Internal Note',
    className: 'border-white/[0.08] bg-[#0E1529] text-[#CBD5E1]',
  },
};

export const RequestReviewPage: React.FC<RequestReviewPageProps> = ({
  routeRequestId = '',
  request: demoRequest,
  openRequestsCount,
  onNavigate,
  onSaveAnalysis,
  onRequestClarification,
  onAddInternalNote,
  onApproveScope,
  onRejectRequest,
  onConvertToProject,
}) => {
  const { user } = useAuth();
  const isDemoMode = Boolean(demoRequest) || isDemoId(routeRequestId);

  // Real Supabase state
  const [bundleLoading, setBundleLoading] = useState(!isDemoMode);
  const [bundleError, setBundleError] = useState<string | null>(null);
  const [bundleNotFound, setBundleNotFound] = useState(false);
  const [bundle, setBundle] = useState<RequestReviewBundle | null>(null);
  const [selectedAnalysisId, setSelectedAnalysisId] = useState<string | null>(null);

  // Editing & modals state
  const [isEditing, setIsEditing] = useState(false);
  const [draftAnalysis, setDraftAnalysis] = useState<BriefAnalysisData | null>(null);
  const [clarificationOpen, setClarificationOpen] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [approveOpen, setApproveOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [convertOpen, setConvertOpen] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const loadLiveBundle = useCallback(async (idOrRef: string) => {
    setBundleLoading(true);
    setBundleError(null);
    setBundleNotFound(false);
    setIsEditing(false);
    setDraftAnalysis(null);

    const res = await fetchRequestReviewBundle(idOrRef);
    setBundleLoading(false);

    if (res.error) {
      setBundleError(res.error);
      setBundle(null);
      return;
    }

    if (res.notFound || !res.request) {
      setBundleNotFound(true);
      setBundle(null);
      return;
    }

    setBundle(res);
    const preferred =
      res.analyses.find((a) => a.analysisStatus === 'Approved') ?? res.analyses[0] ?? null;
    setSelectedAnalysisId(preferred?.id ?? null);
  }, []);

  useEffect(() => {
    if (isDemoMode || !routeRequestId.trim()) return;
    void loadLiveBundle(routeRequestId.trim());
  }, [isDemoMode, routeRequestId, loadLiveBundle]);

  // Real-mode derived values
  const liveRequest = bundle?.request ?? null;
  const liveAnalyses = bundle?.analyses ?? [];
  const selectedLiveAnalysis = useMemo(() => {
    if (isDemoMode || liveAnalyses.length === 0) return null;
    return liveAnalyses.find((a) => a.id === selectedAnalysisId) ?? liveAnalyses[0];
  }, [isDemoMode, liveAnalyses, selectedAnalysisId]);

  const approvedLiveAnalysis = useMemo(() => {
    if (!bundle) return null;
    const approvedDecision = bundle.approvals.find(
      (a) => a.decision === 'approved' && Boolean(a.analysisId)
    );
    if (approvedDecision?.analysisId) {
      const matched = bundle.analyses.find((an) => an.id === approvedDecision.analysisId);
      if (matched) return matched;
    }
    return bundle.analyses.find((an) => an.analysisStatus === 'Approved') ?? null;
  }, [bundle]);

  const isManager =
    bundle?.callerRole === 'agency_admin' || bundle?.callerRole === 'project_manager';

  const liveOverview = useMemo(() => {
    if (!liveRequest || !bundle) return null;
    return createOverviewFromPersistedRequest(liveRequest, bundle.attachmentFileNames);
  }, [liveRequest, bundle]);

  const liveActiveDraft = useMemo(() => {
    if (isEditing && draftAnalysis) return draftAnalysis;
    return selectedLiveAnalysis?.data ?? null;
  }, [isEditing, draftAnalysis, selectedLiveAnalysis]);

  const liveHasUnsavedChanges = useMemo(() => {
    if (!isEditing || !draftAnalysis || !selectedLiveAnalysis) return false;
    return JSON.stringify(draftAnalysis) !== JSON.stringify(selectedLiveAnalysis.data);
  }, [isEditing, draftAnalysis, selectedLiveAnalysis]);

  const demoActiveDraft = useMemo(() => {
    if (!demoRequest) return null;
    if (isEditing && draftAnalysis) return draftAnalysis;
    return demoRequest.analysis;
  }, [demoRequest, isEditing, draftAnalysis]);

  const demoHasUnsavedChanges = useMemo(() => {
    if (!demoRequest || !isEditing || !draftAnalysis) return false;
    return JSON.stringify(draftAnalysis) !== JSON.stringify(demoRequest.analysis);
  }, [demoRequest, isEditing, draftAnalysis]);

  // --------------------------------------------------------------------------
  // DEMO MODE (Preserved strictly separate from Supabase records)
  // --------------------------------------------------------------------------
  if (isDemoMode) {
    if (!demoRequest || !demoActiveDraft) {
      return (
        <AgencyLayout
          activeSection="requests"
          eyebrow="Demo Request Not Found"
          title="Client Request Unavailable"
          openRequestsCount={openRequestsCount}
          onNavigate={onNavigate}
        >
          <div className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-8 text-center">
            <p className="text-sm text-[#CBD5E1]">
              The requested demo brief could not be found in this session.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('/app/requests')}
              className="mt-5 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#D4AF6A] px-5 text-xs font-semibold text-[#070B16] hover:bg-[#E0BF7E] cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to Client Requests</span>
            </button>
          </div>
        </AgencyLayout>
      );
    }

    const demoCanConvert =
      demoRequest.status === 'Approved' && !demoRequest.convertedProjectId;

    return (
      <AgencyLayout
        activeSection="requests"
        eyebrow={`Demo Request Review · ${demoRequest.reference}`}
        title={demoRequest.clientName}
        subtitle={`${demoRequest.projectTitle} · Submitted ${demoRequest.submittedDate} · Reviewer: ${demoRequest.assignedReviewer}`}
        openRequestsCount={openRequestsCount}
        onNavigate={onNavigate}
        headerActions={
          <div className="flex flex-wrap items-center gap-2.5">
            <RequestStatusBadge status={demoRequest.status} />
            <button
              type="button"
              onClick={() => onNavigate('/app/requests')}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/[0.14] bg-[#0B1122] px-3.5 text-xs font-medium text-[#F8F9FA] hover:border-[#D4AF6A]/55 hover:bg-white/[0.06] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Inbox</span>
            </button>
            {isEditing ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    setDraftAnalysis(null);
                    setFeedbackBanner('Pending analysis edits discarded.');
                  }}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/[0.14] bg-[#0B1122] px-4 text-xs font-medium text-[#CBD5E1] hover:border-[#D4AF6A]/55 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Cancel</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (draftAnalysis) {
                      onSaveAnalysis(demoRequest.id, draftAnalysis);
                    }
                    setIsEditing(false);
                    setDraftAnalysis(null);
                    setFeedbackBanner('Scope analysis updates applied to current demo session.');
                  }}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#D4AF6A] px-4 text-xs font-semibold text-[#070B16] hover:bg-[#E0BF7E] cursor-pointer"
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Save Changes</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setDraftAnalysis(cloneBriefAnalysisData(demoRequest.analysis));
                  setIsEditing(true);
                  setFeedbackBanner(null);
                }}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#D4AF6A]/30 bg-[#D4AF6A]/10 px-4 text-xs font-semibold text-[#D4AF6A] hover:border-[#D4AF6A]/55 cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Edit Analysis</span>
              </button>
            )}
          </div>
        }
      >
        <div className="space-y-8">
          {feedbackBanner && (
            <div
              role="status"
              className="flex items-center justify-between gap-4 rounded-xl border border-[#D4AF6A]/30 bg-[#D4AF6A]/10 px-4 py-3 text-xs text-[#D4AF6A]"
            >
              <span>{feedbackBanner}</span>
              <button
                type="button"
                onClick={() => setFeedbackBanner(null)}
                aria-label="Dismiss"
                className="text-[#D4AF6A]/70 hover:text-[#D4AF6A] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}

          {demoRequest.status === 'Rejected' && demoRequest.rejectionReason && (
            <div className="rounded-xl border border-rose-400/30 bg-rose-500/10 p-4 text-xs leading-relaxed text-rose-200">
              <p className="font-semibold text-rose-200">Request Declined (Demo Session)</p>
              <p className="mt-1">{demoRequest.rejectionReason}</p>
            </div>
          )}

          {demoRequest.convertedProjectId && (
            <div className="flex flex-col gap-3 rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-xs leading-relaxed text-emerald-200">
                <p className="font-semibold">
                  Linked Demo Project Workspace: {demoRequest.convertedProjectId}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onNavigate(`/app/projects/${encodeURIComponent(demoRequest.convertedProjectId!)}`)
                }
                className="inline-flex min-h-[38px] shrink-0 items-center gap-2 rounded-lg bg-[#D4AF6A] px-4 text-xs font-semibold text-[#070B16] hover:bg-[#E0BF7E] cursor-pointer"
              >
                <span>Open Project Workspace</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}

          <section className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="font-editorial text-base font-semibold text-[#F8F9FA]">
                  Manager Review Actions (Demo)
                </h2>
                <p className="mt-0.5 text-xs text-[#94A3B8]">
                  Actions update in-session React state only and do not write to Supabase.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setClarificationOpen(true)}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/[0.14] bg-[#0B1122] px-3.5 text-xs font-medium text-[#F8F9FA] hover:border-[#D4AF6A]/55 hover:bg-white/[0.06] cursor-pointer"
                >
                  <MessageSquarePlus className="h-3.5 w-3.5 text-[#D4AF6A]" aria-hidden="true" />
                  <span>Request Clarification</span>
                </button>
                <button
                  type="button"
                  onClick={() => setNoteOpen(true)}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/[0.14] bg-[#0B1122] px-3.5 text-xs font-medium text-[#CBD5E1] hover:border-[#D4AF6A]/55 hover:text-[#F8F9FA] cursor-pointer"
                >
                  <StickyNote className="h-3.5 w-3.5 text-[#D4AF6A]" aria-hidden="true" />
                  <span>Add Internal Note</span>
                </button>
                <button
                  type="button"
                  onClick={() => setApproveOpen(true)}
                  disabled={demoRequest.status === 'Approved' || demoRequest.status === 'Converted'}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-3.5 text-xs font-semibold text-emerald-200 hover:bg-[#e1efe6] disabled:opacity-50 cursor-pointer"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Approve Scope</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRejectOpen(true)}
                  disabled={demoRequest.status === 'Rejected' || demoRequest.status === 'Converted'}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-rose-400/30 bg-rose-500/10 px-3.5 text-xs font-semibold text-rose-200 hover:bg-[#f4e0e0] disabled:opacity-50 cursor-pointer"
                >
                  <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reject Request</span>
                </button>
                {demoRequest.convertedProjectId ? (
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate(
                        `/app/projects/${encodeURIComponent(demoRequest.convertedProjectId!)}`
                      )
                    }
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#D4AF6A] px-4 text-xs font-semibold text-[#070B16] hover:bg-[#E0BF7E] cursor-pointer"
                  >
                    <span>Open Project</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!demoCanConvert}
                    title={
                      demoCanConvert
                        ? 'Convert approved scope into a project'
                        : 'Approve scope before converting to a project'
                    }
                    onClick={() => setConvertOpen(true)}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#D4AF6A] px-4 text-xs font-semibold text-[#070B16] hover:bg-[#E0BF7E] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                  >
                    <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Convert to Project</span>
                  </button>
                )}
              </div>
            </div>
          </section>

          <OriginalBriefOverview brief={demoRequest.brief} isFromSessionSubmission={false} />
          <AnalysisSections
            analysis={demoActiveDraft}
            isEditing={isEditing}
            onChange={(updated) => setDraftAnalysis(updated)}
          />
        </div>

        <ClarificationModal
          isOpen={clarificationOpen}
          onClose={() => setClarificationOpen(false)}
          onSubmitQuestion={(question) => {
            onRequestClarification(demoRequest.id, question);
            setClarificationOpen(false);
            setFeedbackBanner(
              'Clarification question added and status set to Needs Clarification (session demo only).'
            );
          }}
        />
        <AddInternalNoteModal
          isOpen={noteOpen}
          onClose={() => setNoteOpen(false)}
          onSubmitNote={(noteText) => {
            onAddInternalNote(demoRequest.id, noteText);
            setNoteOpen(false);
            setFeedbackBanner('Internal note added for this demo session.');
          }}
        />
        <ApproveScopeModal
          isOpen={approveOpen}
          reference={demoRequest.reference}
          hasUnsavedChanges={demoHasUnsavedChanges}
          onClose={() => setApproveOpen(false)}
          onConfirmApprove={() => {
            if (isEditing && draftAnalysis) {
              onSaveAnalysis(demoRequest.id, draftAnalysis);
              setIsEditing(false);
              setDraftAnalysis(null);
            }
            onApproveScope(demoRequest.id);
            setApproveOpen(false);
            setFeedbackBanner('Demo scope approval completed in session state.');
          }}
        />
        <RejectRequestModal
          isOpen={rejectOpen}
          reference={demoRequest.reference}
          onClose={() => setRejectOpen(false)}
          onConfirmReject={(reason) => {
            onRejectRequest(demoRequest.id, reason);
            setRejectOpen(false);
            setFeedbackBanner('Request marked Rejected in session state (demo only).');
          }}
        />
        <ConvertToProjectModal
          isOpen={convertOpen}
          clientName={demoRequest.clientName}
          phaseCount={demoRequest.analysis.phases.length}
          onClose={() => setConvertOpen(false)}
          onConfirmConvert={() => {
            const newProjectId = onConvertToProject(demoRequest.id);
            setConvertOpen(false);
            if (newProjectId) {
              onNavigate(`/app/projects/${encodeURIComponent(newProjectId)}`);
            }
          }}
        />
      </AgencyLayout>
    );
  }

  // --------------------------------------------------------------------------
  // LIVE SUPABASE MODE (Phase 7C-3)
  // --------------------------------------------------------------------------
  if (bundleLoading) {
    return (
      <AgencyLayout
        activeSection="requests"
        eyebrow="Loading Request"
        title="Scope Review"
        openRequestsCount={openRequestsCount}
        onNavigate={onNavigate}
      >
        <div className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-12 text-center">
          <Loader2 className="mx-auto h-6 w-6 animate-spin text-[#D4AF6A]" aria-hidden="true" />
          <p className="mt-4 text-sm font-medium text-[#CBD5E1]">
            Loading brief, AI analysis, and approval history…
          </p>
        </div>
      </AgencyLayout>
    );
  }

  if (bundleError || bundleNotFound || !liveRequest || !liveOverview) {
    return (
      <AgencyLayout
        activeSection="requests"
        eyebrow={bundleError ? 'Load Error' : 'Request Not Found'}
        title="Client Request Unavailable"
        openRequestsCount={openRequestsCount}
        onNavigate={onNavigate}
      >
        <div className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-8 text-center">
          <AlertCircle
            className={`mx-auto h-7 w-7 ${bundleError ? 'text-rose-200' : 'text-[#D4AF6A]'}`}
            aria-hidden="true"
          />
          <p className="mt-4 text-sm text-[#CBD5E1]">
            {bundleError ??
              `No client request matching "${routeRequestId}" is accessible to your agency account.`}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/app/requests')}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/[0.14] bg-[#0B1122] px-4 text-xs font-medium text-[#F8F9FA] hover:border-[#D4AF6A]/55 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to Client Requests</span>
            </button>
            {bundleError && (
              <button
                type="button"
                onClick={() => {
                  void loadLiveBundle(routeRequestId);
                }}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#D4AF6A] px-5 text-xs font-semibold text-[#070B16] hover:bg-[#E0BF7E] cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Retry</span>
              </button>
            )}
          </div>
        </div>
      </AgencyLayout>
    );
  }

  const isLatestSelected = Boolean(
    selectedLiveAnalysis &&
      liveAnalyses[0] &&
      selectedLiveAnalysis.id === liveAnalyses[0].id &&
      selectedLiveAnalysis.analysisStatus !== 'Superseded'
  );

  const canEditAnalysis = Boolean(
    isManager &&
      selectedLiveAnalysis &&
      isLatestSelected &&
      selectedLiveAnalysis.analysisStatus !== 'Approved' &&
      liveRequest.status !== 'Converted' &&
      liveRequest.status !== 'Rejected'
  );

  const canApprove = Boolean(
    isManager &&
      selectedLiveAnalysis &&
      selectedLiveAnalysis.analysisStatus !== 'Superseded' &&
      liveRequest.status !== 'Approved' &&
      liveRequest.status !== 'Rejected' &&
      liveRequest.status !== 'Converted'
  );

  const canReject = Boolean(
    isManager && liveRequest.status !== 'Rejected' && liveRequest.status !== 'Converted'
  );

  const canConvert = Boolean(
    isManager &&
      liveRequest.status === 'Approved' &&
      Boolean(approvedLiveAnalysis) &&
      !bundle?.linkedProject
  );

  const phaseCountForConvert = approvedLiveAnalysis?.data.phases.length ?? 0;
  const taskCountForConvert =
    approvedLiveAnalysis?.data.phases.reduce(
      (sum, phase) => sum + (Array.isArray(phase.draftTasks) ? phase.draftTasks.length : 0),
      0
    ) ?? 0;

  const handleSaveLiveAnalysisEdits = async () => {
    if (!selectedLiveAnalysis || !draftAnalysis || isSubmitting) return;
    setIsSubmitting(true);
    setActionError(null);
    setFeedbackBanner(null);

    const res = await saveEditedAiAnalysis({
      analysisId: selectedLiveAnalysis.id,
      data: draftAnalysis,
    });
    setIsSubmitting(false);

    if (res.error || !res.analysis) {
      setActionError(res.error ?? 'Failed to save AI analysis edits.');
      return;
    }

    setIsEditing(false);
    setDraftAnalysis(null);
    setFeedbackBanner(`Saved edits to AI analysis v${res.analysis.version}.`);
    await loadLiveBundle(liveRequest.id);
  };

  const handleLiveAddNote = async (noteText: string) => {
    setIsSubmitting(true);
    setModalError(null);
    const res = await addInternalScopeNote({
      requestId: liveRequest.id,
      agencyId: liveRequest.agencyId,
      analysisId: selectedLiveAnalysis?.id ?? null,
      notes: noteText,
    });
    setIsSubmitting(false);

    if (res.error) {
      setModalError(res.error);
      return;
    }

    setNoteOpen(false);
    setFeedbackBanner('Internal note saved to public.scope_approvals (staff only).');
    await loadLiveBundle(liveRequest.id);
  };

  const handleLiveClarification = async (question: string) => {
    setIsSubmitting(true);
    setModalError(null);
    const res = await submitClarificationRequest({
      requestId: liveRequest.id,
      agencyId: liveRequest.agencyId,
      analysisId: selectedLiveAnalysis?.id ?? null,
      question,
    });
    setIsSubmitting(false);

    if (res.error) {
      setModalError(res.error);
      return;
    }

    setClarificationOpen(false);
    setFeedbackBanner(
      res.warning ??
        'Clarification question saved and request status updated to Needs Clarification.'
    );
    await loadLiveBundle(liveRequest.id);
  };

  const handleLiveApprove = async (notes?: string) => {
    if (!selectedLiveAnalysis) {
      setModalError('Generate an AI brief analysis before approving scope.');
      return;
    }
    if (liveHasUnsavedChanges) {
      setModalError('Save or discard your pending analysis edits before approving.');
      return;
    }

    setIsSubmitting(true);
    setModalError(null);
    const res = await approveRequestScopeDecision({
      requestId: liveRequest.id,
      agencyId: liveRequest.agencyId,
      analysisId: selectedLiveAnalysis.id,
      notes,
    });
    setIsSubmitting(false);

    if (res.error) {
      setModalError(res.error);
      return;
    }

    setApproveOpen(false);
    setFeedbackBanner(
      `Scope approved using AI analysis v${selectedLiveAnalysis.version}. Request status updated to Approved.`
    );
    await loadLiveBundle(liveRequest.id);
  };

  const handleLiveReject = async (reason: string) => {
    setIsSubmitting(true);
    setModalError(null);
    const res = await rejectRequestDecision({
      requestId: liveRequest.id,
      agencyId: liveRequest.agencyId,
      analysisId: selectedLiveAnalysis?.id ?? null,
      reason,
    });
    setIsSubmitting(false);

    if (res.error) {
      setModalError(res.error);
      return;
    }

    setRejectOpen(false);
    setFeedbackBanner('Request declined and decision recorded in public.scope_approvals.');
    await loadLiveBundle(liveRequest.id);
  };

  const handleLiveConvert = async (ownerId?: string) => {
    setIsSubmitting(true);
    setModalError(null);
    const res = await convertApprovedRequestToProject({
      requestId: liveRequest.id,
      ownerId,
    });
    setIsSubmitting(false);

    if (res.error || !res.project) {
      setModalError(res.error ?? 'Failed to convert request to project.');
      return;
    }

    setConvertOpen(false);
    onNavigate(`/app/projects/${encodeURIComponent(res.project.id)}`);
  };

  return (
    <AgencyLayout
      activeSection="requests"
      eyebrow={`Scope Review · ${liveRequest.referenceCode}`}
      title={liveRequest.businessName}
      subtitle={`${getProjectTypeLabel(liveRequest.projectType)} · Submitted ${formatDateTime(liveRequest.submittedAt)}`}
      openRequestsCount={openRequestsCount}
      onNavigate={onNavigate}
      headerActions={
        <div className="flex flex-wrap items-center gap-2.5">
          <RequestStatusBadge status={liveRequest.status} />

          <button
            type="button"
            onClick={() => onNavigate('/app/requests')}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/[0.14] bg-[#0B1122] px-3.5 text-xs font-medium text-[#F8F9FA] hover:border-[#D4AF6A]/55 hover:bg-white/[0.06] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Inbox</span>
          </button>

          <button
            type="button"
            onClick={() =>
              onNavigate(`/app/brief-analysis/${encodeURIComponent(liveRequest.id)}`)
            }
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#D4AF6A]/30 bg-[#D4AF6A]/10 px-3.5 text-xs font-semibold text-[#D4AF6A] hover:border-[#D4AF6A]/55 cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{liveAnalyses.length > 0 ? 'AI Analysis' : 'Generate AI Analysis'}</span>
          </button>

          {isEditing ? (
            <>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => {
                  setIsEditing(false);
                  setDraftAnalysis(null);
                  setFeedbackBanner('Pending analysis edits discarded.');
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/[0.14] bg-[#0B1122] px-4 text-xs font-medium text-[#CBD5E1] hover:border-[#D4AF6A]/55 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Cancel</span>
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => {
                  void handleSaveLiveAnalysisEdits();
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#D4AF6A] px-4 text-xs font-semibold text-[#070B16] hover:bg-[#E0BF7E] disabled:opacity-60 cursor-pointer"
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isSubmitting ? 'Saving…' : 'Save Changes'}</span>
              </button>
            </>
          ) : (
            canEditAnalysis && (
              <button
                type="button"
                onClick={() => {
                  if (!selectedLiveAnalysis) return;
                  setDraftAnalysis(cloneBriefAnalysisData(selectedLiveAnalysis.data));
                  setIsEditing(true);
                  setFeedbackBanner(null);
                  setActionError(null);
                }}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#D4AF6A]/30 bg-[#D4AF6A]/10 px-4 text-xs font-semibold text-[#D4AF6A] hover:border-[#D4AF6A]/55 cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Edit Analysis</span>
              </button>
            )
          )}
        </div>
      }
    >
      <div className="space-y-8">
        {actionError && (
          <div
            role="alert"
            className="flex items-center justify-between gap-4 rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200"
          >
            <div className="flex items-center gap-2.5">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-200" aria-hidden="true" />
              <span>{actionError}</span>
            </div>
            <button
              type="button"
              onClick={() => setActionError(null)}
              aria-label="Dismiss error"
              className="text-rose-200/75 hover:text-rose-200 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {feedbackBanner && (
          <div
            role="status"
            className="flex items-center justify-between gap-4 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200"
          >
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{feedbackBanner}</span>
            </div>
            <button
              type="button"
              onClick={() => setFeedbackBanner(null)}
              aria-label="Dismiss notification"
              className="text-emerald-200/75 hover:text-emerald-200 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {liveRequest.status === 'Rejected' && liveRequest.rejectionReason && (
          <div className="rounded-xl border border-rose-400/30 bg-rose-500/10 p-4 text-xs leading-relaxed text-rose-200">
            <p className="font-semibold text-rose-200">Request Declined</p>
            <p className="mt-1">{liveRequest.rejectionReason}</p>
          </div>
        )}

        {bundle?.linkedProject && (
          <div className="flex flex-col gap-3 rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-xs leading-relaxed text-emerald-200">
              <p className="font-semibold">
                Converted to Project: {bundle.linkedProject.projectCode} —{' '}
                {bundle.linkedProject.name}
              </p>
              <p className="mt-0.5 text-emerald-200/85">
                Milestones, draft tasks, and kickoff update are saved in Supabase and visible to the
                client as configured.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onNavigate(`/app/projects/${encodeURIComponent(bundle.linkedProject!.id)}`)
              }
              className="inline-flex min-h-[38px] shrink-0 items-center gap-2 rounded-lg bg-[#D4AF6A] px-4 text-xs font-semibold text-[#070B16] hover:bg-[#E0BF7E] cursor-pointer"
            >
              <span>Open Project View</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Scope Review & Decision Actions */}
        <section
          aria-labelledby="live-actions-heading"
          className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-6"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2
                id="live-actions-heading"
                className="font-editorial text-base font-semibold text-[#F8F9FA]"
              >
                {isManager ? 'Scope Decision & Conversion Actions' : 'Reviewer Actions (Staff)'}
              </h2>
              <p className="mt-0.5 text-xs text-[#94A3B8]">
                {isManager
                  ? 'Decisions persist to public.scope_approvals and update client_requests under RLS. Conversion requires Approved status and an approved AI analysis.'
                  : 'Assigned team members may record internal notes and clarification requests. Only Agency Admins and Project Managers can approve, reject, or convert.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={liveRequest.status === 'Converted' || liveRequest.status === 'Rejected'}
                onClick={() => {
                  setModalError(null);
                  setClarificationOpen(true);
                }}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/[0.14] bg-[#0B1122] px-3.5 text-xs font-medium text-[#F8F9FA] hover:border-[#D4AF6A]/55 hover:bg-white/[0.06] disabled:opacity-50 cursor-pointer"
              >
                <MessageSquarePlus className="h-3.5 w-3.5 text-[#D4AF6A]" aria-hidden="true" />
                <span>Request Clarification</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setModalError(null);
                  setNoteOpen(true);
                }}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/[0.14] bg-[#0B1122] px-3.5 text-xs font-medium text-[#CBD5E1] hover:border-[#D4AF6A]/55 hover:text-[#F8F9FA] cursor-pointer"
              >
                <StickyNote className="h-3.5 w-3.5 text-[#D4AF6A]" aria-hidden="true" />
                <span>Add Internal Note</span>
              </button>

              {isManager && (
                <>
                  <button
                    type="button"
                    disabled={!canApprove}
                    title={
                      !selectedLiveAnalysis
                        ? 'Generate an AI analysis before approving scope'
                        : selectedLiveAnalysis.analysisStatus === 'Superseded'
                          ? 'Select the latest analysis version to approve'
                          : 'Approve scope and record decision'
                    }
                    onClick={() => {
                      setModalError(null);
                      setApproveOpen(true);
                    }}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-3.5 text-xs font-semibold text-emerald-200 hover:bg-[#e1efe6] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Approve Scope</span>
                  </button>

                  <button
                    type="button"
                    disabled={!canReject}
                    onClick={() => {
                      setModalError(null);
                      setRejectOpen(true);
                    }}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-rose-400/30 bg-rose-500/10 px-3.5 text-xs font-semibold text-rose-200 hover:bg-[#f4e0e0] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                  >
                    <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reject Request</span>
                  </button>

                  {bundle?.linkedProject ? (
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate(
                          `/app/projects/${encodeURIComponent(bundle.linkedProject!.id)}`
                        )
                      }
                      className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#D4AF6A] px-4 text-xs font-semibold text-[#070B16] hover:bg-[#E0BF7E] cursor-pointer"
                    >
                      <span>Open Project</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!canConvert}
                      title={
                        canConvert
                          ? 'Convert approved scope into a real project workspace'
                          : 'Approve scope and AI analysis first before converting to a project'
                      }
                      onClick={() => {
                        setModalError(null);
                        setConvertOpen(true);
                      }}
                      className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#D4AF6A] px-4 text-xs font-semibold text-[#070B16] hover:bg-[#E0BF7E] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                    >
                      <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Convert to Project</span>
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          {isManager && !liveAnalyses.length && (
            <div className="mt-4 flex flex-col gap-3 rounded-lg border border-amber-400/35 bg-amber-500/10 px-4 py-3 text-xs text-amber-200 sm:flex-row sm:items-center sm:justify-between">
              <span>
                Generate an AI brief analysis first before approving scope or converting this
                request into a project.
              </span>
              <button
                type="button"
                onClick={() =>
                  onNavigate(`/app/brief-analysis/${encodeURIComponent(liveRequest.id)}`)
                }
                className="font-semibold text-[#D4AF6A] underline underline-offset-4 hover:text-[#E0BF7E] shrink-0 cursor-pointer"
              >
                Open AI Brief Analysis
              </button>
            </div>
          )}
        </section>

        {/* Client Clarifications (Q&A synced with client status & portal) */}
        <section
          aria-labelledby="request-clarifications-heading"
          className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-6"
        >
          <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
            <div className="flex items-center gap-2.5">
              <MessageCircleQuestion className="h-4 w-4 text-[#D4AF6A]" aria-hidden="true" />
              <div>
                <h2
                  id="request-clarifications-heading"
                  className="font-editorial text-base font-semibold text-[#F8F9FA]"
                >
                  Client Clarifications ({bundle?.clarifications.length ?? 0})
                </h2>
                <p className="text-xs text-[#94A3B8]">
                  Questions shared with the client on their request status page and project portal
                </p>
              </div>
            </div>
          </div>

          {(bundle?.clarifications.length ?? 0) === 0 ? (
            <p className="mt-4 text-xs text-[#94A3B8]">
              No clarification questions sent to the client yet.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {bundle?.clarifications.map((clr) => (
                <li
                  key={clr.id}
                  className="rounded-lg border border-white/[0.08] bg-[#070B16] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span
                      className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                        clr.status === 'Answered'
                          ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200'
                          : 'border-amber-400/35 bg-amber-500/10 text-amber-200'
                      }`}
                    >
                      {clr.status}
                    </span>
                    <span className="font-mono text-[#8F99AA]">{formatDateTime(clr.askedAt)}</span>
                  </div>
                  <p className="mt-2 text-sm text-[#F8F9FA]">{clr.question}</p>
                  {clr.answer && (
                    <div className="mt-3 rounded-lg border border-white/[0.08] bg-[#0B1122] p-3 text-xs text-[#CBD5E1]">
                      <span className="font-semibold text-emerald-200">Client answer: </span>
                      {clr.answer}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Immutable Scope Approvals & Internal Notes History */}
        <section
          aria-labelledby="scope-history-heading"
          className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-6"
        >
          <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
            <div className="flex items-center gap-2.5">
              <History className="h-4 w-4 text-[#D4AF6A]" aria-hidden="true" />
              <div>
                <h2
                  id="scope-history-heading"
                  className="font-editorial text-base font-semibold text-[#F8F9FA]"
                >
                  Scope Decisions &amp; Internal Notes ({bundle?.approvals.length ?? 0})
                </h2>
                <p className="text-xs text-[#94A3B8]">
                  Immutable staff-only audit trail in public.scope_approvals · Never visible to
                  clients
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setModalError(null);
                setNoteOpen(true);
              }}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/[0.14] bg-[#0B1122] px-3 text-xs font-medium text-[#F8F9FA] hover:border-[#D4AF6A]/55 hover:bg-white/[0.06] cursor-pointer"
            >
              <StickyNote className="h-3.5 w-3.5 text-[#D4AF6A]" aria-hidden="true" />
              <span>Add Note</span>
            </button>
          </div>

          {(bundle?.approvals.length ?? 0) === 0 ? (
            <p className="mt-4 text-xs text-[#94A3B8]">
              No decisions or internal notes recorded yet.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {bundle?.approvals.map((item) => {
                const badge = DECISION_LABELS[item.decision];
                const linkedVersion = item.analysisId
                  ? liveAnalyses.find((a) => a.id === item.analysisId)?.version
                  : undefined;
                return (
                  <li
                    key={item.id}
                    className="rounded-lg border border-white/[0.08] bg-[#070B16] p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                        <span className="font-semibold text-[#F8F9FA]">{item.reviewerName}</span>
                        {linkedVersion && (
                          <span className="font-mono text-[11px] text-[#94A3B8]">
                            · Analysis v{linkedVersion}
                          </span>
                        )}
                      </div>
                      <span className="font-mono text-[#8F99AA]">
                        {formatDateTime(item.createdAt)}
                      </span>
                    </div>
                    {item.notes && (
                      <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#CBD5E1]">
                        {item.notes}
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Original Saved Brief */}
        <OriginalBriefOverview
          brief={liveOverview}
          isFromSessionSubmission={false}
          isDatabaseRecord
        />

        {/* AI Analysis Version Selector + Sections A-J */}
        {liveAnalyses.length > 0 && selectedLiveAnalysis && liveActiveDraft && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#0B1122] px-5 py-4">
              <div className="flex items-center gap-2 text-xs text-[#CBD5E1]">
                <ShieldCheck className="h-4 w-4 text-[#D4AF6A]" aria-hidden="true" />
                <span>
                  Selected AI analysis:{' '}
                  <strong className="font-mono font-semibold text-[#F8F9FA]">
                    v{selectedLiveAnalysis.version}
                  </strong>{' '}
                  ({selectedLiveAnalysis.analysisStatus})
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {liveAnalyses.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setIsEditing(false);
                      setDraftAnalysis(null);
                      setSelectedAnalysisId(item.id);
                    }}
                    className={`min-h-[34px] rounded-lg border px-3 text-xs font-medium cursor-pointer ${
                      item.id === selectedLiveAnalysis.id
                        ? 'border-[#D4AF6A]/55 bg-[#D4AF6A]/10 text-[#D4AF6A]'
                        : 'border-white/[0.08] bg-[#070B16] text-[#CBD5E1] hover:border-white/[0.14] hover:text-[#F8F9FA]'
                    }`}
                  >
                    v{item.version} · {item.analysisStatus}
                  </button>
                ))}
              </div>
            </div>

            <AnalysisSections
              analysis={liveActiveDraft}
              isEditing={isEditing}
              isDatabaseRecord
              onChange={(updated) => setDraftAnalysis(updated)}
            />
          </div>
        )}
      </div>

      {/* Live Supabase Modals */}
      <ClarificationModal
        isOpen={clarificationOpen}
        onClose={() => {
          setModalError(null);
          setClarificationOpen(false);
        }}
        onSubmitQuestion={handleLiveClarification}
        isPersistedMode
        isSubmitting={isSubmitting}
        errorMessage={modalError}
      />

      <AddInternalNoteModal
        isOpen={noteOpen}
        onClose={() => {
          setModalError(null);
          setNoteOpen(false);
        }}
        onSubmitNote={handleLiveAddNote}
        isPersistedMode
        isSubmitting={isSubmitting}
        errorMessage={modalError}
      />

      <ApproveScopeModal
        isOpen={approveOpen}
        reference={liveRequest.referenceCode}
        hasUnsavedChanges={liveHasUnsavedChanges}
        onClose={() => {
          setModalError(null);
          setApproveOpen(false);
        }}
        onConfirmApprove={handleLiveApprove}
        isPersistedMode
        isSubmitting={isSubmitting}
        analysisVersion={selectedLiveAnalysis?.version ?? null}
        errorMessage={modalError}
      />

      <RejectRequestModal
        isOpen={rejectOpen}
        reference={liveRequest.referenceCode}
        onClose={() => {
          setModalError(null);
          setRejectOpen(false);
        }}
        onConfirmReject={handleLiveReject}
        isPersistedMode
        isSubmitting={isSubmitting}
        errorMessage={modalError}
      />

      <ConvertToProjectModal
        isOpen={convertOpen}
        clientName={liveRequest.businessName}
        phaseCount={phaseCountForConvert}
        taskCount={taskCountForConvert}
        onClose={() => {
          setModalError(null);
          setConvertOpen(false);
        }}
        onConfirmConvert={handleLiveConvert}
        isPersistedMode
        isSubmitting={isSubmitting}
        ownerOptions={(bundle?.agencyMembers ?? []).map((m) => ({
          userId: m.userId,
          fullName: m.fullName,
          role: m.role,
        }))}
        defaultOwnerId={user?.id ?? ''}
        errorMessage={modalError}
      />
    </AgencyLayout>
  );
};
