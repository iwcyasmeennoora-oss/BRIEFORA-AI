import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Eye,
  History,
  Loader2,
  MessageSquarePlus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  SAMPLE_AI_ANALYSIS,
  SAMPLE_ORIGINAL_BRIEF,
  cloneBriefAnalysisData,
  createOverviewFromSubmittedBrief,
} from '../../data/sampleBriefAnalysis';
import {
  appendAnalysisClarificationQuestion,
  createOverviewFromPersistedRequest,
  fetchRequestAndAnalyses,
  fetchStaffClientRequestsList,
  generateAiBriefAnalysis,
  sanitizeAnalysisDataForDb,
  saveEditedAiAnalysis,
  type StaffRequestAnalysisSummary,
  updateAiAnalysisStatus,
} from '../../services/aiAnalyses';
import {
  AnalysisReviewStatus,
  BriefAnalysisData,
  PersistedAiAnalysis,
} from '../../types/briefAnalysis';
import { PersistedClientRequest, SubmittedBriefRecord } from '../../types/briefWizard';
import { getProjectTypeLabel } from '../../utils/briefValidation';
import { AgencyLayout } from '../agency/AgencyLayout';
import { AnalysisSections } from './AnalysisSections';
import { BriefAnalysisHeader } from './BriefAnalysisHeader';
import { OriginalBriefOverview } from './OriginalBriefOverview';
import {
  ActiveReviewModal,
  ApproveScopeModal,
  ClarificationModal,
  RegenerateModal,
} from './ReviewActionModals';

interface BriefAnalysisPageProps {
  reference: string;
  sessionBrief?: SubmittedBriefRecord;
  onNavigate: (path: string) => void;
}

function isDemoReference(ref: string): boolean {
  const trimmed = ref.trim();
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

export const BriefAnalysisPage: React.FC<BriefAnalysisPageProps> = ({
  reference,
  sessionBrief,
  onNavigate,
}) => {
  const { activeAgency, agencyMemberships, user } = useAuth();

  const trimmedReference = reference.trim();
  const isSelectorView = trimmedReference.length === 0;
  const isDemoMode = !isSelectorView && isDemoReference(trimmedReference);

  // Selector view state (/app/brief-analysis)
  const [selectorLoading, setSelectorLoading] = useState(false);
  const [selectorError, setSelectorError] = useState<string | null>(null);
  const [requestSummaries, setRequestSummaries] = useState<StaffRequestAnalysisSummary[]>([]);
  const [selectorNonce, setSelectorNonce] = useState(0);

  // Demo mode state
  const [demoCommitted, setDemoCommitted] = useState<BriefAnalysisData>(() =>
    cloneBriefAnalysisData(SAMPLE_AI_ANALYSIS)
  );
  const [demoDraft, setDemoDraft] = useState<BriefAnalysisData>(() =>
    cloneBriefAnalysisData(SAMPLE_AI_ANALYSIS)
  );
  const [demoApproved, setDemoApproved] = useState(false);

  // Real database mode state
  const [dbLoading, setDbLoading] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);
  const [dbNotFound, setDbNotFound] = useState(false);
  const [persistedRequest, setPersistedRequest] = useState<PersistedClientRequest | null>(null);
  const [attachmentNames, setAttachmentNames] = useState<string[]>([]);
  const [analyses, setAnalyses] = useState<PersistedAiAnalysis[]>([]);
  const [selectedAnalysisId, setSelectedAnalysisId] = useState<string | null>(null);
  const [dbDraft, setDbDraft] = useState<BriefAnalysisData | null>(null);
  const [dbReloadNonce, setDbReloadNonce] = useState(0);

  // Shared UI action state
  const [isEditing, setIsEditing] = useState(false);
  const [activeModal, setActiveModal] = useState<ActiveReviewModal>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSubmittingClarification, setIsSubmittingClarification] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null);

  // Load real request list on /app/brief-analysis
  useEffect(() => {
    if (!isSelectorView) return;
    let cancelled = false;

    const loadQueue = async () => {
      setSelectorLoading(true);
      setSelectorError(null);
      const res = await fetchStaffClientRequestsList(activeAgency?.agency_id);
      if (cancelled) return;
      setSelectorLoading(false);
      if (res.error) {
        setSelectorError(res.error);
        setRequestSummaries([]);
        return;
      }
      setRequestSummaries(res.items);
    };

    void loadQueue();
    return () => {
      cancelled = true;
    };
  }, [isSelectorView, activeAgency?.agency_id, selectorNonce]);

  // Load real request + ai_analyses on /app/brief-analysis/:reference
  const loadDatabaseRecord = useCallback(async (refToLoad: string) => {
    setDbLoading(true);
    setDbError(null);
    setDbNotFound(false);
    setIsEditing(false);

    const res = await fetchRequestAndAnalyses(refToLoad);
    setDbLoading(false);

    if (res.error) {
      setDbError(res.error);
      setPersistedRequest(null);
      setAnalyses([]);
      setSelectedAnalysisId(null);
      setDbDraft(null);
      return;
    }

    if (res.notFound || !res.request) {
      setDbNotFound(true);
      setPersistedRequest(null);
      setAnalyses([]);
      setSelectedAnalysisId(null);
      setDbDraft(null);
      return;
    }

    setPersistedRequest(res.request);
    setAttachmentNames(res.attachmentFileNames);
    setAnalyses(res.analyses);

    const latest = res.analyses[0] ?? null;
    setSelectedAnalysisId(latest?.id ?? null);
    setDbDraft(latest ? cloneBriefAnalysisData(latest.data) : null);
  }, []);

  useEffect(() => {
    if (isSelectorView || isDemoMode) return;
    void loadDatabaseRecord(trimmedReference);
  }, [isSelectorView, isDemoMode, trimmedReference, dbReloadNonce, loadDatabaseRecord]);

  const selectedAnalysis = useMemo(() => {
    if (isDemoMode || analyses.length === 0) return null;
    return analyses.find((a) => a.id === selectedAnalysisId) ?? analyses[0];
  }, [isDemoMode, analyses, selectedAnalysisId]);

  const latestAnalysis = analyses[0] ?? null;

  const isManagerForRequest = useMemo(() => {
    if (!persistedRequest || !user) return false;
    const membership = agencyMemberships.find(
      (m) => m.agency_id === persistedRequest.agencyId && m.is_active
    );
    return membership?.role === 'agency_admin' || membership?.role === 'project_manager';
  }, [persistedRequest, agencyMemberships, user]);

  const isViewingLatestActiveVersion = Boolean(
    selectedAnalysis &&
      latestAnalysis &&
      selectedAnalysis.id === latestAnalysis.id &&
      selectedAnalysis.analysisStatus !== 'Superseded'
  );

  const canEditRealAnalysis = Boolean(
    !isDemoMode &&
      selectedAnalysis &&
      isManagerForRequest &&
      isViewingLatestActiveVersion &&
      selectedAnalysis.analysisStatus !== 'Approved'
  );

  const originalBrief = useMemo(() => {
    if (isDemoMode) {
      if (sessionBrief) {
        return createOverviewFromSubmittedBrief(sessionBrief);
      }
      return SAMPLE_ORIGINAL_BRIEF;
    }
    if (persistedRequest) {
      return createOverviewFromPersistedRequest(persistedRequest, attachmentNames);
    }
    return SAMPLE_ORIGINAL_BRIEF;
  }, [isDemoMode, sessionBrief, persistedRequest, attachmentNames]);

  const activeCommittedData = isDemoMode ? demoCommitted : selectedAnalysis?.data ?? null;
  const displayedAnalysis = useMemo(() => {
    if (isDemoMode) {
      return isEditing ? demoDraft : demoCommitted;
    }
    if (isEditing && dbDraft) {
      return dbDraft;
    }
    return selectedAnalysis?.data ?? null;
  }, [isDemoMode, isEditing, demoDraft, demoCommitted, dbDraft, selectedAnalysis]);

  const hasUnsavedChanges = useMemo(() => {
    if (!isEditing || !activeCommittedData || !displayedAnalysis) return false;
    return JSON.stringify(displayedAnalysis) !== JSON.stringify(activeCommittedData);
  }, [isEditing, activeCommittedData, displayedAnalysis]);

  // Select a version from Version History
  const handleSelectVersion = (analysis: PersistedAiAnalysis) => {
    setIsEditing(false);
    setActionError(null);
    setSelectedAnalysisId(analysis.id);
    setDbDraft(cloneBriefAnalysisData(analysis.data));
  };

  // Edit handlers
  const handleStartEdit = () => {
    if (isDemoMode) {
      setDemoDraft(cloneBriefAnalysisData(demoCommitted));
      setIsEditing(true);
      setNoticeMessage(null);
      setActionError(null);
      return;
    }
    if (!selectedAnalysis || !canEditRealAnalysis) return;
    setDbDraft(cloneBriefAnalysisData(selectedAnalysis.data));
    setIsEditing(true);
    setNoticeMessage(null);
    setActionError(null);
  };

  const handleCancelEdit = () => {
    if (isDemoMode) {
      setDemoDraft(cloneBriefAnalysisData(demoCommitted));
      setIsEditing(false);
      setNoticeMessage('Pending edits were discarded.');
      return;
    }
    if (selectedAnalysis) {
      setDbDraft(cloneBriefAnalysisData(selectedAnalysis.data));
    }
    setIsEditing(false);
    setActionError(null);
    setNoticeMessage('Pending edits were discarded.');
  };

  const handleSaveChanges = async () => {
    if (isDemoMode) {
      const cleaned = sanitizeAnalysisDataForDb(demoDraft);
      setDemoCommitted(cleaned);
      setDemoDraft(cloneBriefAnalysisData(cleaned));
      setIsEditing(false);
      setNoticeMessage(
        'Edits updated in this browser session only (Demo Mode — not saved to a database).'
      );
      return;
    }

    if (!selectedAnalysis || !dbDraft || isSaving) return;

    setIsSaving(true);
    setActionError(null);
    setNoticeMessage(null);

    const res = await saveEditedAiAnalysis({
      analysisId: selectedAnalysis.id,
      data: dbDraft,
    });

    setIsSaving(false);

    if (res.error || !res.analysis) {
      setActionError(res.error ?? 'Failed to save your edits.');
      return;
    }

    const updatedRecord = res.analysis;
    setAnalyses((prev) =>
      prev.map((item) => (item.id === updatedRecord.id ? updatedRecord : item))
    );
    setDbDraft(cloneBriefAnalysisData(updatedRecord.data));
    setIsEditing(false);
    setNoticeMessage(
      `Saved manual edits to database (Version v${updatedRecord.version}).`
    );
  };

  // Generate first or regenerated Gemini AI analysis
  const handleGenerateAnalysis = async () => {
    if (!persistedRequest || isGenerating) return;

    setIsGenerating(true);
    setModalError(null);
    setActionError(null);
    setNoticeMessage(null);

    const res = await generateAiBriefAnalysis(persistedRequest.id);

    setIsGenerating(false);

    if (res.error || !res.analysis) {
      const msg = res.error ?? 'Failed to generate AI analysis.';
      if (activeModal === 'regenerate') {
        setModalError(msg);
      } else {
        setActionError(msg);
      }
      return;
    }

    // Reload from Supabase to get accurate Superseded status on prior versions + latest request status
    await loadDatabaseRecord(persistedRequest.id);
    setActiveModal(null);
    setModalError(null);
    setNoticeMessage(
      res.warning
        ? `Generated AI analysis v${res.analysis.version}. Note: ${res.warning}`
        : `Generated AI brief analysis v${res.analysis.version} and saved it to Supabase.`
    );
  };

  const handleSubmitClarification = async (question: string) => {
    if (isDemoMode) {
      setDemoCommitted((prev) => ({
        ...prev,
        clarificationQuestions: [...prev.clarificationQuestions, question],
      }));
      setDemoDraft((prev) => ({
        ...prev,
        clarificationQuestions: [...prev.clarificationQuestions, question],
      }));
      setActiveModal(null);
      setNoticeMessage(
        'Clarification question added to the current session list (demo preview — no external message sent).'
      );
      return;
    }

    if (!selectedAnalysis || isSubmittingClarification) return;
    setIsSubmittingClarification(true);
    setModalError(null);

    const res = await appendAnalysisClarificationQuestion({
      analysisId: selectedAnalysis.id,
      existingQuestions: selectedAnalysis.data.clarificationQuestions,
      newQuestion: question,
    });

    setIsSubmittingClarification(false);

    if (res.error || !res.analysis) {
      setModalError(res.error ?? 'Unable to save clarification question.');
      return;
    }

    const updated = res.analysis;
    setAnalyses((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
    if (isEditing && dbDraft) {
      setDbDraft({
        ...dbDraft,
        clarificationQuestions: [...updated.data.clarificationQuestions],
      });
    } else {
      setDbDraft(cloneBriefAnalysisData(updated.data));
    }
    setActiveModal(null);
    setNoticeMessage(
      `Clarification question saved to analysis v${updated.version} in Supabase.`
    );
  };

  const handleToggleReviewStatus = async () => {
    if (isDemoMode || !selectedAnalysis || isSaving) return;
    const nextStatus: 'Draft Ready for Review' | 'In Review' =
      selectedAnalysis.analysisStatus === 'In Review'
        ? 'Draft Ready for Review'
        : 'In Review';

    setIsSaving(true);
    setActionError(null);
    setNoticeMessage(null);

    const res = await updateAiAnalysisStatus(selectedAnalysis.id, nextStatus);
    setIsSaving(false);

    if (res.error || !res.analysis) {
      setActionError(res.error ?? 'Unable to update analysis status.');
      return;
    }

    const updated = res.analysis;
    setAnalyses((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
    setNoticeMessage(`Analysis v${updated.version} status updated to "${updated.analysisStatus}".`);
  };

  const handleConfirmResetDemo = () => {
    const resetData = cloneBriefAnalysisData(SAMPLE_AI_ANALYSIS);
    setDemoCommitted(resetData);
    setDemoDraft(cloneBriefAnalysisData(resetData));
    setIsEditing(false);
    setDemoApproved(false);
    setActiveModal(null);
    setNoticeMessage(
      'Sample analysis preview reset for this session. No live AI request was made.'
    );
  };

  const handleConfirmDemoApprove = () => {
    if (isEditing) {
      const cleaned = sanitizeAnalysisDataForDb(demoDraft);
      setDemoCommitted(cleaned);
      setDemoDraft(cloneBriefAnalysisData(cleaned));
      setIsEditing(false);
    }
    setDemoApproved(true);
    setActiveModal(null);
    setNoticeMessage(
      'Demo approval completed for this session only. This approval has not been permanently recorded.'
    );
  };

  const handleBack = () => {
    if (isDemoMode) {
      if (sessionBrief) {
        onNavigate(`/request/${encodeURIComponent(trimmedReference)}`);
        return;
      }
      onNavigate('/app/brief-analysis');
      return;
    }
    onNavigate('/app/brief-analysis');
  };

  // --------------------------------------------------------------------------
  // 1. Selector View (/app/brief-analysis) — Choose a real client request
  // --------------------------------------------------------------------------
  if (isSelectorView) {
    return (
      <AgencyLayout
        activeSection="analysis"
        eyebrow="Gemini AI Scoping · Live Database"
        title="AI Brief Analysis"
        subtitle="Select a submitted client request to inspect, generate, or refine its AI-structured project scope."
        onNavigate={onNavigate}
        headerActions={
          <button
            type="button"
            onClick={() => onNavigate('/app/brief-analysis/DEMO-BRF-FIT24')}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/[0.14] bg-[#0B1122] px-4 text-xs font-medium text-[#F8F9FA] transition-colors hover:border-[#D4AF6A]/55 hover:bg-white/[0.06] cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5 text-[#D4AF6A]" aria-hidden="true" />
            <span>Open Sample Demo</span>
          </button>
        }
      >
        <div className="space-y-6">
          <div className="flex flex-col gap-3 rounded-xl border border-[#D4AF6A]/30 bg-[#D4AF6A]/10 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF6A]" aria-hidden="true" />
              <div className="text-xs leading-relaxed text-[#CBD5E1]">
                <p className="font-semibold text-[#F8F9FA]">
                  Server-side Gemini AI scoping connected to Supabase
                </p>
                <p className="mt-0.5 text-[#94A3B8]">
                  Every generated draft, manual edit, and version history entry is persisted to{' '}
                  <span className="font-mono text-[#D4AF6A]">public.ai_analyses</span> under your
                  agency&apos;s row-level security policies.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectorNonce((n) => n + 1)}
              className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg border border-[#D4AF6A]/30 bg-[#0B1122] px-3 text-xs font-medium text-[#D4AF6A] transition-colors hover:border-[#D4AF6A]/55 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Refresh</span>
            </button>
          </div>

          {selectorLoading ? (
            <div className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-10 text-center">
              <Loader2 className="mx-auto h-6 w-6 animate-spin text-[#D4AF6A]" aria-hidden="true" />
              <p className="mt-4 text-sm font-medium text-[#CBD5E1]">
                Loading saved client requests…
              </p>
            </div>
          ) : selectorError ? (
            <div className="rounded-xl border border-rose-400/30 bg-rose-500/10 p-6">
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-200" aria-hidden="true" />
                <div>
                  <h2 className="font-editorial text-base font-semibold text-[#F8F9FA]">
                    Unable to load client requests
                  </h2>
                  <p className="mt-1 text-xs text-rose-200">{selectorError}</p>
                  <button
                    type="button"
                    onClick={() => setSelectorNonce((n) => n + 1)}
                    className="mt-4 inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-[#D4AF6A] px-4 text-xs font-semibold text-[#070B16] transition-colors hover:bg-[#E0BF7E] cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Retry</span>
                  </button>
                </div>
              </div>
            </div>
          ) : requestSummaries.length === 0 ? (
            <div className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-8 text-center sm:p-12">
              <Sparkles className="mx-auto h-7 w-7 text-[#D4AF6A]" aria-hidden="true" />
              <h2 className="font-editorial mt-4 text-lg font-semibold text-[#F8F9FA]">
                No saved client requests yet
              </h2>
              <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-[#94A3B8]">
                Submit a client brief through the Start Project intake wizard first, or explore the
                static sample walkthrough in Demo Mode.
              </p>
              <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => onNavigate('/start-project')}
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#D4AF6A] px-5 text-xs font-semibold text-[#070B16] transition-colors hover:bg-[#E0BF7E] cursor-pointer"
                >
                  <span>Start a Client Brief</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/app/brief-analysis/DEMO-BRF-FIT24')}
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-white/[0.14] bg-[#0B1122] px-5 text-xs font-medium text-[#F8F9FA] transition-colors hover:border-[#D4AF6A]/55 hover:bg-white/[0.06] cursor-pointer"
                >
                  <span>Open Sample Demo</span>
                </button>
              </div>
            </div>
          ) : (
            <section
              aria-label="Saved client requests available for AI analysis"
              className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#0B1122]"
            >
              <div className="divide-y divide-white/[0.08]">
                {requestSummaries.map(({ request, latestAnalysisVersion, latestAnalysisStatus }) => (
                  <div
                    key={request.id}
                    className="flex flex-col gap-4 p-5 transition-colors hover:bg-[#070B16] sm:flex-row sm:items-center sm:justify-between sm:px-6"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#94A3B8]">
                        <span className="font-mono font-semibold text-[#D4AF6A]">
                          {request.referenceCode}
                        </span>
                        <span aria-hidden="true" className="text-[#667085]">·</span>
                        <span>{getProjectTypeLabel(request.projectType)}</span>
                        <span aria-hidden="true" className="text-[#667085]">·</span>
                        <span>Request: {request.status}</span>
                      </div>
                      <p className="truncate text-sm font-semibold text-[#F8F9FA]">
                        {request.businessName}
                      </p>
                      <p className="truncate text-xs text-[#94A3B8]">{request.whatToBuild}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 shrink-0">
                      {latestAnalysisVersion ? (
                        <span className="inline-flex items-center gap-1.5 rounded-md border border-[#D4AF6A]/30 bg-[#D4AF6A]/10 px-2.5 py-1 text-xs font-medium text-[#D4AF6A]">
                          <span className="tabular-nums">
                            v{latestAnalysisVersion} · {latestAnalysisStatus}
                          </span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.08] bg-[#0E1529] px-2.5 py-1 text-xs text-[#94A3B8]">
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          <span>No AI analysis yet</span>
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          onNavigate(`/app/brief-analysis/${encodeURIComponent(request.id)}`)
                        }
                        className="inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-[#D4AF6A] px-4 text-xs font-semibold text-[#070B16] transition-colors hover:bg-[#E0BF7E] cursor-pointer"
                      >
                        <span>{latestAnalysisVersion ? 'Open Analysis' : 'Analyze Brief'}</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </AgencyLayout>
    );
  }

  // --------------------------------------------------------------------------
  // 2. Real Database Loading / Error / Not Found States
  // --------------------------------------------------------------------------
  if (!isDemoMode && dbLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#070B16] px-4 text-[#F8F9FA]">
        <Loader2 className="h-6 w-6 animate-spin text-[#D4AF6A]" aria-hidden="true" />
        <p className="mt-4 font-editorial text-sm font-medium text-[#CBD5E1]">
          Loading client brief and AI analysis history…
        </p>
      </div>
    );
  }

  if (!isDemoMode && (dbError || dbNotFound || !persistedRequest)) {
    return (
      <div className="min-h-screen bg-[#070B16] px-4 py-14 text-[#F8F9FA]">
        <div className="mx-auto max-w-2xl rounded-xl border border-white/[0.08] bg-[#0B1122] p-8">
          <div className="flex items-start gap-4">
            <AlertCircle
              className={`mt-0.5 h-6 w-6 shrink-0 ${
                dbError ? 'text-rose-200' : 'text-[#D4AF6A]'
              }`}
              aria-hidden="true"
            />
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#94A3B8]">
                {dbError ? 'Unable to Load Brief Analysis' : 'Client Request Unavailable'}
              </p>
              <h1 className="font-editorial mt-1.5 text-2xl font-semibold tracking-tight text-[#F8F9FA]">
                {dbError ? 'Database request failed' : 'Request not found or access restricted'}
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-[#94A3B8]">
                {dbError ??
                  `No client request matching "${trimmedReference}" is accessible to your agency account.`}
              </p>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-6">
            <button
              type="button"
              onClick={() => onNavigate('/app/brief-analysis')}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/[0.14] bg-[#0B1122] px-4 text-xs font-medium text-[#F8F9FA] transition-colors hover:border-[#D4AF6A]/55 hover:bg-white/[0.06] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to All Requests</span>
            </button>

            {dbError && (
              <button
                type="button"
                onClick={() => setDbReloadNonce((n) => n + 1)}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#D4AF6A] px-5 text-xs font-semibold text-[#070B16] transition-colors hover:bg-[#E0BF7E] cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Retry</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const displayReference = isDemoMode
    ? trimmedReference
    : persistedRequest?.referenceCode ?? trimmedReference;

  const headerStatus: AnalysisReviewStatus | 'Not Generated' = isDemoMode
    ? demoApproved
      ? 'Approved'
      : 'Draft Ready for Review'
    : selectedAnalysis?.analysisStatus ?? 'Not Generated';

  return (
    <div className="relative min-h-screen bg-[#070B16] text-[#F8F9FA]">
      <BriefAnalysisHeader
        reference={displayReference}
        projectTypeLabel={originalBrief.projectTypeLabel}
        analysisStatus={headerStatus}
        sourceVersion={originalBrief.sourceVersion}
        isEditing={isEditing}
        hasUnsavedChanges={hasUnsavedChanges}
        isDemoMode={isDemoMode}
        isDemoApproved={isDemoMode && demoApproved}
        analysisVersion={selectedAnalysis?.version ?? null}
        hasAnalysis={Boolean(displayedAnalysis)}
        canEdit={isDemoMode || canEditRealAnalysis}
        isSaving={isSaving}
        onStartEdit={handleStartEdit}
        onSaveChanges={() => {
          void handleSaveChanges();
        }}
        onCancelEdit={handleCancelEdit}
        onBack={handleBack}
        onNavigate={onNavigate}
      />

      <main className="relative z-10 mx-auto w-full max-w-6xl space-y-8 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {/* Error Banner */}
        {actionError && (
          <div
            role="alert"
            className="flex items-center justify-between gap-4 rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-xs leading-relaxed text-rose-200"
          >
            <div className="flex items-center gap-2.5">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-200" aria-hidden="true" />
              <span>{actionError}</span>
            </div>
            <button
              type="button"
              onClick={() => setActionError(null)}
              aria-label="Dismiss error"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-rose-200/75 hover:bg-rose-500/10 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Success / Status Notice Banner */}
        {noticeMessage && (
          <div
            role="status"
            className={`flex items-center justify-between gap-4 rounded-xl border px-4 py-3 text-xs leading-relaxed ${
              (isDemoMode && demoApproved) || (!isDemoMode && selectedAnalysis)
                ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200'
                : 'border-[#D4AF6A]/30 bg-[#D4AF6A]/10 text-[#D4AF6A]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{noticeMessage}</span>
            </div>

            <button
              type="button"
              onClick={() => setNoticeMessage(null)}
              aria-label="Dismiss notification"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-current/70 transition-colors hover:bg-black/5 hover:text-current cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Version History Bar (Real Mode when >= 1 version exists) */}
        {!isDemoMode && analyses.length > 0 && selectedAnalysis && (
          <section
            aria-label="AI analysis version history"
            className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-5"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2.5">
                <History className="h-4 w-4 text-[#D4AF6A]" aria-hidden="true" />
                <div>
                  <h2 className="font-editorial text-sm font-semibold text-[#F8F9FA]">
                    Analysis Version History ({analyses.length})
                  </h2>
                  <p className="text-xs text-[#94A3B8]">
                    Last updated {formatDateTime(selectedAnalysis.updatedAt)} ·{' '}
                    {selectedAnalysis.isAiGenerated ? 'AI Generated' : 'Manual Draft'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {analyses.map((item) => {
                  const active = item.id === selectedAnalysis.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectVersion(item)}
                      className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'border-[#D4AF6A]/55 bg-[#D4AF6A]/10 text-[#D4AF6A]'
                          : 'border-white/[0.08] bg-[#070B16] text-[#CBD5E1] hover:border-white/[0.14] hover:text-[#F8F9FA]'
                      }`}
                    >
                      <span className="font-mono tabular-nums">v{item.version}</span>
                      <span className="text-[11px] opacity-85">· {item.analysisStatus}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {!isViewingLatestActiveVersion && latestAnalysis && (
              <div className="mt-4 flex flex-col gap-2 rounded-lg border border-amber-400/35 bg-amber-500/10 px-4 py-3 text-xs text-amber-200 sm:flex-row sm:items-center sm:justify-between">
                <span>
                  Viewing historical version v{selectedAnalysis.version} ({selectedAnalysis.analysisStatus}
                  ). Editing is disabled on historical versions.
                </span>
                <button
                  type="button"
                  onClick={() => handleSelectVersion(latestAnalysis)}
                  className="font-semibold text-[#D4AF6A] underline underline-offset-4 hover:text-[#E0BF7E] cursor-pointer"
                >
                  Jump to latest (v{latestAnalysis.version})
                </button>
              </div>
            )}
          </section>
        )}

        {/* Original Client Brief Overview */}
        <OriginalBriefOverview
          brief={originalBrief}
          isFromSessionSubmission={Boolean(isDemoMode && sessionBrief)}
          isDatabaseRecord={!isDemoMode}
        />

        {/* Empty State (Real Mode before first AI generation) */}
        {!isDemoMode && !displayedAnalysis ? (
          <section className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-8 text-center sm:p-12">
            <Sparkles className="mx-auto h-7 w-7 text-[#D4AF6A]" aria-hidden="true" />
            <h2 className="font-editorial mt-4 text-xl font-semibold text-[#F8F9FA]">
              No AI brief analysis generated yet
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-xs leading-relaxed text-[#94A3B8]">
              {isManagerForRequest
                ? 'Run server-side Gemini AI analysis to extract requirements, clarification questions, assumptions, risks, complexity, and suggested delivery phases directly from this client brief.'
                : 'Your role has read-only access to AI brief analyses. An Agency Admin or Project Manager must generate the initial scope draft.'}
            </p>

            {isManagerForRequest && (
              <button
                type="button"
                disabled={isGenerating}
                onClick={() => {
                  void handleGenerateAnalysis();
                }}
                className="mt-6 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#D4AF6A] px-6 text-xs font-semibold text-[#070B16] transition-colors hover:bg-[#E0BF7E] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
              >
                {isGenerating ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                )}
                <span>{isGenerating ? 'Generating AI Analysis…' : 'Generate AI Analysis'}</span>
              </button>
            )}
          </section>
        ) : (
          displayedAnalysis && (
            <>
              {/* Structured & Editable AI Analysis Summary (Sections A–J) */}
              <AnalysisSections
                analysis={displayedAnalysis}
                isEditing={isEditing}
                isDatabaseRecord={!isDemoMode}
                onChange={(updated) => {
                  if (isDemoMode) {
                    setDemoDraft(updated);
                  } else {
                    setDbDraft(updated);
                  }
                }}
              />

              {/* Review Actions Bar */}
              <section
                aria-labelledby="review-actions-heading"
                className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-6 sm:p-8"
              >
                <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#94A3B8]">
                      {isDemoMode ? 'Reviewer Decision (Demo)' : 'Analysis Review & Versioning'}
                    </p>
                    <h2
                      id="review-actions-heading"
                      className="font-editorial mt-1.5 text-lg font-semibold text-[#F8F9FA]"
                    >
                      {isDemoMode
                        ? demoApproved
                          ? 'Demo approval completed'
                          : 'Review Actions'
                        : 'Analysis Actions'}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-[#94A3B8]">
                      {isDemoMode
                        ? demoApproved
                          ? 'This scope draft is marked as approved in your current browser session only.'
                          : 'Request follow-up clarification, view the regeneration notice, or complete a demo scope approval.'
                        : !isManagerForRequest
                          ? 'Viewing saved AI analysis under staff permissions. Only Agency Admins and Project Managers can edit, regenerate, approve, or convert.'
                          : 'Add clarification questions, toggle review readiness, generate a new Gemini AI version, or proceed to Scope Review for formal approval and project conversion.'}
                    </p>
                  </div>

                  {isDemoMode ? (
                    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                      <button
                        type="button"
                        onClick={() => setActiveModal('clarification')}
                        className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-white/[0.14] bg-[#0B1122] px-4 text-xs font-medium text-[#F8F9FA] transition-colors hover:border-[#D4AF6A]/55 hover:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-[#D4AF6A] cursor-pointer"
                      >
                        <MessageSquarePlus className="h-4 w-4 text-[#D4AF6A]" aria-hidden="true" />
                        <span>Request Clarification</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveModal('regenerate')}
                        className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-white/[0.14] bg-[#0B1122] px-4 text-xs font-medium text-[#CBD5E1] transition-colors hover:border-[#D4AF6A]/55 hover:text-[#F8F9FA] focus-visible:outline-2 focus-visible:outline-[#D4AF6A] cursor-pointer"
                      >
                        <RefreshCw className="h-4 w-4 text-[#94A3B8]" aria-hidden="true" />
                        <span>Regenerate Analysis</span>
                      </button>

                      <button
                        type="button"
                        disabled={demoApproved}
                        onClick={() => setActiveModal('approve')}
                        className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg px-5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF6A] ${
                          demoApproved
                            ? 'cursor-default border border-emerald-400/30 bg-emerald-500/10 text-emerald-200'
                            : 'bg-[#D4AF6A] text-[#070B16] hover:bg-[#E0BF7E] cursor-pointer'
                        }`}
                      >
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        <span>{demoApproved ? 'Demo approval completed' : 'Approve Scope'}</span>
                      </button>
                    </div>
                  ) : (
                    isManagerForRequest && (
                      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                        <button
                          type="button"
                          disabled={!isViewingLatestActiveVersion || isSaving}
                          onClick={() => {
                            setModalError(null);
                            setActiveModal('clarification');
                          }}
                          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-white/[0.14] bg-[#0B1122] px-4 text-xs font-medium text-[#F8F9FA] transition-colors hover:border-[#D4AF6A]/55 hover:bg-white/[0.06] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                        >
                          <MessageSquarePlus className="h-4 w-4 text-[#D4AF6A]" aria-hidden="true" />
                          <span>Request Clarification</span>
                        </button>

                        <button
                          type="button"
                          disabled={!isViewingLatestActiveVersion || isSaving || selectedAnalysis?.analysisStatus === 'Approved'}
                          onClick={() => {
                            void handleToggleReviewStatus();
                          }}
                          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-white/[0.14] bg-[#0B1122] px-4 text-xs font-medium text-[#F8F9FA] transition-colors hover:border-[#D4AF6A]/55 hover:bg-white/[0.06] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                        >
                          <CheckCircle2 className="h-4 w-4 text-[#D4AF6A]" aria-hidden="true" />
                          <span>
                            {selectedAnalysis?.analysisStatus === 'In Review'
                              ? 'Return to Draft'
                              : 'Mark In Review'}
                          </span>
                        </button>

                        <button
                          type="button"
                          disabled={isGenerating || isSaving}
                          onClick={() => {
                            setModalError(null);
                            setActiveModal('regenerate');
                          }}
                          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-white/[0.14] bg-[#0B1122] px-4 text-xs font-medium text-[#CBD5E1] transition-colors hover:border-[#D4AF6A]/55 hover:text-[#F8F9FA] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
                        >
                          <RefreshCw
                            className={`h-4 w-4 ${isGenerating ? 'animate-spin' : ''}`}
                            aria-hidden="true"
                          />
                          <span>Regenerate Analysis</span>
                        </button>

                        {persistedRequest && (
                          <button
                            type="button"
                            onClick={() =>
                              onNavigate(`/app/requests/${encodeURIComponent(persistedRequest.id)}`)
                            }
                            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#D4AF6A] px-5 text-xs font-semibold text-[#070B16] transition-colors hover:bg-[#E0BF7E] cursor-pointer"
                          >
                            <span>Review &amp; Approve Scope</span>
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    )
                  )}
                </div>
              </section>
            </>
          )
        )}

        {/* Footer */}
        <footer className="flex flex-col items-center justify-between gap-3 border-t border-white/[0.08] pt-6 pb-8 text-xs text-[#8F99AA] sm:flex-row">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#D4AF6A]" aria-hidden="true" />
            <span>
              {isDemoMode
                ? 'Demo preview · Edits and scope approvals exist in session state only and are not saved to a database.'
                : 'Live workspace · Analyses are protected by PostgreSQL row-level security and never exposed to clients.'}
            </span>
          </div>

          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="text-[#CBD5E1] transition-colors hover:text-[#F8F9FA]"
          >
            Return to Homepage
          </a>
        </footer>
      </main>

      {/* Modals */}
      <ClarificationModal
        isOpen={activeModal === 'clarification'}
        onClose={() => {
          setModalError(null);
          setActiveModal(null);
        }}
        onSubmitQuestion={handleSubmitClarification}
        isPersistedMode={!isDemoMode}
        isSubmitting={isSubmittingClarification}
        errorMessage={modalError}
      />

      <RegenerateModal
        isOpen={activeModal === 'regenerate'}
        onClose={() => {
          setModalError(null);
          setActiveModal(null);
        }}
        onConfirmResetDemo={() => {
          if (isDemoMode) {
            handleConfirmResetDemo();
          } else {
            void handleGenerateAnalysis();
          }
        }}
        isPersistedMode={!isDemoMode}
        isGenerating={isGenerating}
        currentVersion={latestAnalysis?.version ?? selectedAnalysis?.version ?? null}
        errorMessage={modalError}
      />

      {isDemoMode && (
        <ApproveScopeModal
          isOpen={activeModal === 'approve'}
          reference={displayReference}
          hasUnsavedChanges={hasUnsavedChanges}
          onClose={() => setActiveModal(null)}
          onConfirmApprove={handleConfirmDemoApprove}
        />
      )}
    </div>
  );
};
