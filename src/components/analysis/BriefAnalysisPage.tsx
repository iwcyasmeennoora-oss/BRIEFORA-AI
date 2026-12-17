import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  MessageSquarePlus,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';
import { SubmittedBriefRecord } from '../../types/briefWizard';
import {
  AnalysisReviewStatus,
  BriefAnalysisData,
} from '../../types/briefAnalysis';
import {
  SAMPLE_AI_ANALYSIS,
  SAMPLE_ORIGINAL_BRIEF,
  cloneBriefAnalysisData,
  createOverviewFromSubmittedBrief,
} from '../../data/sampleBriefAnalysis';
import { BriefAnalysisHeader } from './BriefAnalysisHeader';
import { OriginalBriefOverview } from './OriginalBriefOverview';
import { AnalysisSections } from './AnalysisSections';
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

function sanitizeAnalysisData(data: BriefAnalysisData): BriefAnalysisData {
  const cleanList = (items: string[]) =>
    items.map((item) => item.trim()).filter((item) => item.length > 0);

  return {
    ...data,
    briefSummary: data.briefSummary.trim(),
    businessGoal: data.businessGoal.trim(),
    targetUsers: cleanList(data.targetUsers),
    requirements: cleanList(data.requirements),
    clarificationQuestions: cleanList(data.clarificationQuestions),
    assumptions: cleanList(data.assumptions),
    risks: cleanList(data.risks),
    dependencies: cleanList(data.dependencies),
    phases: data.phases.map((phase) => ({
      ...phase,
      name: phase.name.trim(),
      objective: phase.objective.trim(),
      draftTasks: cleanList(phase.draftTasks),
      dependencyNotes: phase.dependencyNotes.trim(),
    })),
  };
}

export const BriefAnalysisPage: React.FC<BriefAnalysisPageProps> = ({
  reference,
  sessionBrief,
  onNavigate,
}) => {
  const [committedAnalysis, setCommittedAnalysis] = useState<BriefAnalysisData>(() =>
    cloneBriefAnalysisData(SAMPLE_AI_ANALYSIS)
  );
  const [draftAnalysis, setDraftAnalysis] = useState<BriefAnalysisData>(() =>
    cloneBriefAnalysisData(SAMPLE_AI_ANALYSIS)
  );
  const [isEditing, setIsEditing] = useState(false);
  const [analysisStatus, setAnalysisStatus] = useState<AnalysisReviewStatus>(
    'Draft Ready for Review'
  );
  const [activeModal, setActiveModal] = useState<ActiveReviewModal>(null);
  const [sessionNotice, setSessionNotice] = useState<string | null>(null);

  const originalBrief = useMemo(() => {
    if (sessionBrief) {
      return createOverviewFromSubmittedBrief(sessionBrief);
    }
    return SAMPLE_ORIGINAL_BRIEF;
  }, [sessionBrief]);

  const hasUnsavedChanges = useMemo(() => {
    if (!isEditing) return false;
    return JSON.stringify(draftAnalysis) !== JSON.stringify(committedAnalysis);
  }, [isEditing, draftAnalysis, committedAnalysis]);

  const displayedAnalysis = isEditing ? draftAnalysis : committedAnalysis;

  const handleStartEdit = () => {
    setDraftAnalysis(cloneBriefAnalysisData(committedAnalysis));
    setIsEditing(true);
    setSessionNotice(null);
  };

  const handleSaveChanges = () => {
    const cleaned = sanitizeAnalysisData(draftAnalysis);
    setCommittedAnalysis(cleaned);
    setDraftAnalysis(cloneBriefAnalysisData(cleaned));
    setIsEditing(false);
    setSessionNotice(
      'Edits updated in this browser session only. Changes are not saved to a database.'
    );
  };

  const handleCancelEdit = () => {
    setDraftAnalysis(cloneBriefAnalysisData(committedAnalysis));
    setIsEditing(false);
    setSessionNotice('Pending edits were discarded.');
  };

  const handleSubmitClarification = (question: string) => {
    setCommittedAnalysis((prev) => ({
      ...prev,
      clarificationQuestions: [...prev.clarificationQuestions, question],
    }));
    setDraftAnalysis((prev) => ({
      ...prev,
      clarificationQuestions: [...prev.clarificationQuestions, question],
    }));
    setActiveModal(null);
    setSessionNotice(
      'Clarification question added to the current session list (demo preview — no external message sent).'
    );
  };

  const handleConfirmResetDemo = () => {
    const resetData = cloneBriefAnalysisData(SAMPLE_AI_ANALYSIS);
    setCommittedAnalysis(resetData);
    setDraftAnalysis(cloneBriefAnalysisData(resetData));
    setIsEditing(false);
    setAnalysisStatus('Draft Ready for Review');
    setActiveModal(null);
    setSessionNotice(
      'Sample analysis preview reset for this session. No live AI request was made.'
    );
  };

  const handleConfirmApprove = () => {
    if (isEditing) {
      const cleaned = sanitizeAnalysisData(draftAnalysis);
      setCommittedAnalysis(cleaned);
      setDraftAnalysis(cloneBriefAnalysisData(cleaned));
      setIsEditing(false);
    }
    setAnalysisStatus('Demo approval completed');
    setActiveModal(null);
    setSessionNotice(
      'Demo approval completed for this session only. This approval has not been permanently recorded.'
    );
  };

  const handleBack = () => {
    if (sessionBrief) {
      onNavigate(`/request/${encodeURIComponent(reference)}`);
      return;
    }
    onNavigate('/');
  };

  const isApproved = analysisStatus === 'Demo approval completed';

  return (
    <div className="relative min-h-screen bg-[#070B16] text-[#F4EFE6]">
      {/* Subtle ambient champagne radiance */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 h-[440px] w-[860px] rounded-full bg-[#D4AF6A]/[0.045] blur-[150px]"
      />

      <BriefAnalysisHeader
        reference={reference}
        projectTypeLabel={originalBrief.projectTypeLabel}
        analysisStatus={analysisStatus}
        sourceVersion={originalBrief.sourceVersion}
        isEditing={isEditing}
        hasUnsavedChanges={hasUnsavedChanges}
        onStartEdit={handleStartEdit}
        onSaveChanges={handleSaveChanges}
        onCancelEdit={handleCancelEdit}
        onBack={handleBack}
        onNavigate={onNavigate}
      />

      <main className="relative z-10 mx-auto w-full max-w-6xl space-y-8 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {/* Session Feedback Banner */}
        {sessionNotice && (
          <div
            role="status"
            className={`flex items-center justify-between gap-4 rounded-xl border px-4 py-3 text-xs leading-relaxed ${
              isApproved
                ? 'border-emerald-400/35 bg-emerald-500/[0.08] text-emerald-100'
                : 'border-[#D4AF6A]/35 bg-[#0F172D] text-[#EADBC2]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <CheckCircle2
                className={`h-4 w-4 shrink-0 ${
                  isApproved ? 'text-emerald-300' : 'text-[#D4AF6A]'
                }`}
                aria-hidden="true"
              />
              <span>{sessionNotice}</span>
            </div>

            <button
              type="button"
              onClick={() => setSessionNotice(null)}
              aria-label="Dismiss notification"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-current/70 transition-colors hover:bg-white/[0.06] hover:text-current"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Compact Original Client Brief Overview */}
        <OriginalBriefOverview
          brief={originalBrief}
          isFromSessionSubmission={Boolean(sessionBrief)}
        />

        {/* Structured & Editable AI Analysis Summary (Sections A–J) */}
        <AnalysisSections
          analysis={displayedAnalysis}
          isEditing={isEditing}
          onChange={setDraftAnalysis}
        />

        {/* Review Actions Bar */}
        <section
          aria-labelledby="review-actions-heading"
          className="rounded-2xl border border-[#E8D5B5]/20 bg-[#0B1122] p-6 sm:p-8"
        >
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#D4AF6A]">
                Reviewer Decision (Demo)
              </p>
              <h2
                id="review-actions-heading"
                className="font-display mt-1.5 text-lg font-medium text-[#F8F3EA]"
              >
                {isApproved ? 'Demo approval completed' : 'Review Actions'}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#A8B4CA]">
                {isApproved
                  ? 'This scope draft is marked as approved in your current browser session only.'
                  : 'Request follow-up clarification, view the regeneration notice, or complete a demo scope approval.'}
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <button
                type="button"
                onClick={() => setActiveModal('clarification')}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-white/14 bg-[#070B16]/70 px-4 text-xs font-medium text-[#F8F3EA] transition-colors hover:border-[#D4AF6A]/45 hover:bg-[#0F172D] focus-visible:outline-2 focus-visible:outline-[#D4AF6A]"
              >
                <MessageSquarePlus className="h-4 w-4 text-[#D4AF6A]" aria-hidden="true" />
                <span>Request Clarification</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveModal('regenerate')}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-white/14 bg-[#070B16]/70 px-4 text-xs font-medium text-[#D6DFEE] transition-colors hover:border-white/30 hover:text-[#F8F3EA] focus-visible:outline-2 focus-visible:outline-[#D4AF6A]"
              >
                <RefreshCw className="h-4 w-4 text-[#94A3BD]" aria-hidden="true" />
                <span>Regenerate Analysis</span>
              </button>

              <button
                type="button"
                disabled={isApproved}
                onClick={() => setActiveModal('approve')}
                className={`inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl px-5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF6A] ${
                  isApproved
                    ? 'cursor-default border border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                    : 'bg-[#D4AF6A] text-[#070B16] hover:bg-[#DFC79F]'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>{isApproved ? 'Demo approval completed' : 'Approve Scope'}</span>
              </button>
            </div>
          </div>
        </section>

        {/* Quiet Non-Persistence Footer */}
        <footer className="flex flex-col items-center justify-between gap-3 border-t border-white/[0.06] pt-6 pb-8 text-xs text-[#7F8CA6] sm:flex-row">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#D4AF6A]" aria-hidden="true" />
            <span>
              Demo preview · Edits and scope approvals exist in session state only and are not saved to a database.
            </span>
          </div>

          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="text-[#A8B4CA] transition-colors hover:text-[#F8F3EA]"
          >
            Return to Homepage
          </a>
        </footer>
      </main>

      {/* Modals */}
      <ClarificationModal
        isOpen={activeModal === 'clarification'}
        onClose={() => setActiveModal(null)}
        onSubmitQuestion={handleSubmitClarification}
      />

      <RegenerateModal
        isOpen={activeModal === 'regenerate'}
        onClose={() => setActiveModal(null)}
        onConfirmResetDemo={handleConfirmResetDemo}
      />

      <ApproveScopeModal
        isOpen={activeModal === 'approve'}
        reference={reference}
        hasUnsavedChanges={hasUnsavedChanges}
        onClose={() => setActiveModal(null)}
        onConfirmApprove={handleConfirmApprove}
      />
    </div>
  );
};
