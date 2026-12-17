import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  FolderPlus,
  MessageSquarePlus,
  Pencil,
  StickyNote,
  X,
  XCircle,
} from 'lucide-react';
import { AgencyRequestRecord } from '../../types/agencyWorkspace';
import { BriefAnalysisData } from '../../types/briefAnalysis';
import { cloneBriefAnalysisData } from '../../data/sampleBriefAnalysis';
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

export const RequestReviewPage: React.FC<RequestReviewPageProps> = ({
  request,
  openRequestsCount,
  onNavigate,
  onSaveAnalysis,
  onRequestClarification,
  onAddInternalNote,
  onApproveScope,
  onRejectRequest,
  onConvertToProject,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [draftAnalysis, setDraftAnalysis] = useState<BriefAnalysisData | null>(null);
  const [clarificationOpen, setClarificationOpen] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [approveOpen, setApproveOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [convertOpen, setConvertOpen] = useState(false);
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  const activeDraft = useMemo(() => {
    if (!request) return null;
    if (isEditing && draftAnalysis) return draftAnalysis;
    return request.analysis;
  }, [request, isEditing, draftAnalysis]);

  const hasUnsavedChanges = useMemo(() => {
    if (!request || !isEditing || !draftAnalysis) return false;
    return JSON.stringify(draftAnalysis) !== JSON.stringify(request.analysis);
  }, [request, isEditing, draftAnalysis]);

  if (!request || !activeDraft) {
    return (
      <AgencyLayout
        activeSection="requests"
        eyebrow="Request Not Found"
        title="Client Request Unavailable"
        openRequestsCount={openRequestsCount}
        onNavigate={onNavigate}
      >
        <div className="rounded-2xl border border-[#E8D5B5]/16 bg-[#0B1122] p-8 text-center">
          <p className="text-sm text-[#C6D1E4]">
            The requested brief could not be found in this session.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/app/requests')}
            className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#D4AF6A] px-5 text-xs font-semibold text-[#070B16]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Client Requests</span>
          </button>
        </div>
      </AgencyLayout>
    );
  }

  const startEditing = () => {
    setDraftAnalysis(cloneBriefAnalysisData(request.analysis));
    setIsEditing(true);
    setFeedbackBanner(null);
  };

  const saveEdits = () => {
    if (!draftAnalysis) return;
    onSaveAnalysis(request.id, draftAnalysis);
    setIsEditing(false);
    setDraftAnalysis(null);
    setFeedbackBanner('Scope analysis updates applied to current session state only.');
  };

  const cancelEdits = () => {
    setIsEditing(false);
    setDraftAnalysis(null);
    setFeedbackBanner('Pending analysis edits discarded.');
  };

  return (
    <AgencyLayout
      activeSection="requests"
      eyebrow={`Request Review · ${request.reference}`}
      title={request.clientName}
      subtitle={`${request.projectTitle} · Submitted ${request.submittedDate} · Reviewer: ${request.assignedReviewer}`}
      openRequestsCount={openRequestsCount}
      onNavigate={onNavigate}
      headerActions={
        <div className="flex flex-wrap items-center gap-3">
          <RequestStatusBadge status={request.status} />

          <button
            type="button"
            onClick={() => onNavigate('/app/requests')}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-white/12 px-3.5 text-xs font-medium text-[#D6DFEE] hover:border-white/25 hover:text-[#F8F3EA]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Inbox</span>
          </button>

          {isEditing ? (
            <>
              {hasUnsavedChanges && (
                <span className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-amber-400/35 bg-amber-400/10 px-3 text-xs font-medium text-amber-200">
                  <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Unsaved changes</span>
                </span>
              )}
              <button
                type="button"
                onClick={cancelEdits}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-white/12 px-4 text-xs font-medium text-[#D6DFEE] hover:border-white/25"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Cancel</span>
              </button>
              <button
                type="button"
                onClick={saveEdits}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#D4AF6A] px-4 text-xs font-semibold text-[#070B16] hover:bg-[#DFC79F]"
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Save Changes</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={startEditing}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#D4AF6A]/45 bg-[#0F172D] px-4 text-xs font-medium text-[#F8F3EA] hover:border-[#D4AF6A]"
            >
              <Pencil className="h-3.5 w-3.5 text-[#D4AF6A]" aria-hidden="true" />
              <span>Edit Analysis</span>
            </button>
          )}
        </div>
      }
    >
      <div className="space-y-8">
        {/* Session Feedback Banner */}
        {feedbackBanner && (
          <div
            role="status"
            className="flex items-center justify-between gap-4 rounded-xl border border-[#D4AF6A]/35 bg-[#0F172D] px-4 py-3 text-xs text-[#EADBC2]"
          >
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#D4AF6A]" aria-hidden="true" />
              <span>{feedbackBanner}</span>
            </div>
            <button
              type="button"
              onClick={() => setFeedbackBanner(null)}
              aria-label="Dismiss notification"
              className="text-[#A8B4CA] hover:text-[#F8F3EA]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Status Context Banners (Rejected or Converted) */}
        {request.status === 'Rejected' && request.rejectionReason && (
          <div className="rounded-xl border border-rose-400/35 bg-rose-500/[0.08] p-4 text-xs leading-relaxed text-rose-100">
            <p className="font-semibold text-rose-200">Request Declined (Demo Session)</p>
            <p className="mt-1">{request.rejectionReason}</p>
          </div>
        )}

        {request.convertedProjectId && (
          <div className="flex flex-col gap-3 rounded-xl border border-teal-400/35 bg-teal-500/[0.08] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-xs leading-relaxed text-teal-100">
              <p className="font-semibold">
                Linked Project Workspace: {request.convertedProjectId}
              </p>
              <p className="mt-0.5 text-teal-200/80">
                Milestones and draft tasks are active in your session workspace.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onNavigate(`/app/projects/${encodeURIComponent(request.convertedProjectId!)}`)
              }
              className="inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-xl bg-[#D4AF6A] px-4 text-xs font-semibold text-[#070B16] hover:bg-[#DFC79F]"
            >
              <span>Open Project Workspace</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Manager Actions Bar */}
        <section
          aria-labelledby="manager-actions-heading"
          className="rounded-2xl border border-[#E8D5B5]/20 bg-[#0B1122] p-6"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2
                id="manager-actions-heading"
                className="font-display text-base font-medium text-[#F8F3EA]"
              >
                Manager Review Actions (Demo)
              </h2>
              <p className="mt-0.5 text-xs text-[#8E9BB3]">
                Actions update in-session React state only and do not permanently approve or message
                the client.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setClarificationOpen(true)}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-white/14 bg-[#070B16]/75 px-3.5 text-xs font-medium text-[#F8F3EA] hover:border-[#D4AF6A]/45"
              >
                <MessageSquarePlus className="h-3.5 w-3.5 text-[#D4AF6A]" aria-hidden="true" />
                <span>Request Clarification</span>
              </button>

              <button
                type="button"
                onClick={() => setNoteOpen(true)}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-white/14 bg-[#070B16]/75 px-3.5 text-xs font-medium text-[#D6DFEE] hover:border-white/30"
              >
                <StickyNote className="h-3.5 w-3.5 text-[#D4AF6A]" aria-hidden="true" />
                <span>Add Internal Note</span>
              </button>

              <button
                type="button"
                onClick={() => setApproveOpen(true)}
                disabled={request.status === 'Approved' || request.status === 'Converted'}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/12 px-3.5 text-xs font-medium text-emerald-100 hover:bg-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Approve Scope</span>
              </button>

              <button
                type="button"
                onClick={() => setRejectOpen(true)}
                disabled={request.status === 'Rejected' || request.status === 'Converted'}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-rose-400/35 bg-rose-500/10 px-3.5 text-xs font-medium text-rose-200 hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reject Request</span>
              </button>

              {request.convertedProjectId ? (
                <button
                  type="button"
                  onClick={() =>
                    onNavigate(`/app/projects/${encodeURIComponent(request.convertedProjectId!)}`)
                  }
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#D4AF6A] px-4 text-xs font-semibold text-[#070B16] hover:bg-[#DFC79F]"
                >
                  <span>Open Project</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={request.status === 'Rejected'}
                  onClick={() => setConvertOpen(true)}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#D4AF6A] px-4 text-xs font-semibold text-[#070B16] hover:bg-[#DFC79F] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Convert to Project</span>
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Internal Notes */}
        <section
          aria-labelledby="internal-notes-heading"
          className="rounded-2xl border border-[#E8D5B5]/16 bg-[#0B1122] p-6"
        >
          <div className="flex items-center justify-between gap-4 border-b border-white/[0.07] pb-4">
            <div>
              <h2
                id="internal-notes-heading"
                className="font-display text-lg font-medium text-[#F8F3EA]"
              >
                Internal Agency Notes
              </h2>
              <p className="mt-0.5 text-xs text-[#7F8CA6]">
                Private reviewer notes · Not visible to clients
              </p>
            </div>
            <button
              type="button"
              onClick={() => setNoteOpen(true)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/12 px-3 text-xs font-medium text-[#D6DFEE] hover:border-[#D4AF6A]/45"
            >
              <StickyNote className="h-3.5 w-3.5 text-[#D4AF6A]" aria-hidden="true" />
              <span>Add Note</span>
            </button>
          </div>

          {request.internalNotes.length === 0 ? (
            <p className="mt-4 text-xs text-[#7F8CA6]">No internal notes recorded yet.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {request.internalNotes.map((note) => (
                <li
                  key={note.id}
                  className="rounded-xl border border-white/[0.07] bg-[#070B16]/65 p-4"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-[#EADBC2]">{note.author}</span>
                    <span className="font-mono text-[#7F8CA6]">{note.createdAt}</span>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#C6D1E4]">{note.content}</p>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Reused Phase 4 Original Brief Overview */}
        <OriginalBriefOverview brief={request.brief} isFromSessionSubmission={false} />

        {/* Reused Phase 4 Editable AI Analysis Summary (Sections A–J) */}
        <AnalysisSections
          analysis={activeDraft}
          isEditing={isEditing}
          onChange={(updated) => setDraftAnalysis(updated)}
        />
      </div>

      {/* Modals */}
      <ClarificationModal
        isOpen={clarificationOpen}
        onClose={() => setClarificationOpen(false)}
        onSubmitQuestion={(question) => {
          onRequestClarification(request.id, question);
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
          onAddInternalNote(request.id, noteText);
          setNoteOpen(false);
          setFeedbackBanner('Internal note added for this session.');
        }}
      />

      <ApproveScopeModal
        isOpen={approveOpen}
        reference={request.reference}
        hasUnsavedChanges={hasUnsavedChanges}
        onClose={() => setApproveOpen(false)}
        onConfirmApprove={() => {
          if (isEditing && draftAnalysis) {
            onSaveAnalysis(request.id, draftAnalysis);
            setIsEditing(false);
            setDraftAnalysis(null);
          }
          onApproveScope(request.id);
          setApproveOpen(false);
          setFeedbackBanner(
            'Demo scope approval completed in session state (not permanently recorded).'
          );
        }}
      />

      <RejectRequestModal
        isOpen={rejectOpen}
        reference={request.reference}
        onClose={() => setRejectOpen(false)}
        onConfirmReject={(reason) => {
          onRejectRequest(request.id, reason);
          setRejectOpen(false);
          setFeedbackBanner('Request marked Rejected in session state (demo only).');
        }}
      />

      <ConvertToProjectModal
        isOpen={convertOpen}
        clientName={request.clientName}
        phaseCount={request.analysis.phases.length}
        onClose={() => setConvertOpen(false)}
        onConfirmConvert={() => {
          const newProjectId = onConvertToProject(request.id);
          setConvertOpen(false);
          if (newProjectId) {
            onNavigate(`/app/projects/${encodeURIComponent(newProjectId)}`);
          }
        }}
      />
    </AgencyLayout>
  );
};
