import React, { useEffect, useState } from 'react';
import { CheckCircle2, Info, MessageSquarePlus, RefreshCw, X } from 'lucide-react';

export type ActiveReviewModal = 'clarification' | 'regenerate' | 'approve' | null;

interface ModalShellProps {
  isOpen: boolean;
  titleId: string;
  title: string;
  eyebrow: string;
  onClose: () => void;
  children: React.ReactNode;
}

const ModalShell: React.FC<ModalShellProps> = ({
  isOpen,
  titleId,
  title,
  eyebrow,
  onClose,
  children,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-black/75 backdrop-blur-[2px]"
      />

      <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-xl border border-white/[0.08] bg-[#0B1122] shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] px-6 py-4">
          <div>
            <p className="text-[12px] font-medium text-[#94A3B8]">{eyebrow}</p>
            <h2 id={titleId} className="mt-0.5 font-editorial text-[17px] font-semibold text-[#F8F9FA]">
              {title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-white/[0.08] text-[#94A3B8] transition-colors hover:bg-white/[0.06] hover:text-[#F8F9FA] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  );
};

interface ClarificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitQuestion: (question: string) => void | Promise<void>;
  isPersistedMode?: boolean;
  isSubmitting?: boolean;
  errorMessage?: string | null;
}

export const ClarificationModal: React.FC<ClarificationModalProps> = ({
  isOpen,
  onClose,
  onSubmitQuestion,
  isPersistedMode = false,
  isSubmitting = false,
  errorMessage = null,
}) => {
  const [question, setQuestion] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setQuestion('');
      setLocalError(null);
    }
  }, [isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    const trimmed = question.trim();
    if (!trimmed) {
      setLocalError('Please enter a clarification question before submitting.');
      return;
    }
    void onSubmitQuestion(trimmed);
  };

  const activeError = localError || errorMessage;

  return (
    <ModalShell
      isOpen={isOpen}
      titleId="clarification-modal-title"
      eyebrow={isPersistedMode ? 'Client Follow-Up' : 'Client Follow-Up (Demo)'}
      title="Request Clarification"
      onClose={isSubmitting ? () => undefined : onClose}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <p className="text-[13.5px] leading-relaxed text-[#94A3B8]">
          {isPersistedMode
            ? 'Add a clarification question to the saved AI analysis record so reviewers and account leads can resolve open ambiguities before formal scope approval.'
            : 'Add a question to clarify requirements with the client before approving scope. In this preview, submitting appends the question to your current session draft only.'}
        </p>

        <div>
          <label
            htmlFor="clarification-question-input"
            className="mb-1.5 block text-[13px] font-medium text-[#F8F9FA]"
          >
            Clarification question <span className="text-rose-200">*</span>
          </label>
          <textarea
            id="clarification-question-input"
            rows={4}
            value={question}
            disabled={isSubmitting}
            onChange={(e) => {
              setQuestion(e.target.value);
              if (localError) setLocalError(null);
            }}
            placeholder="e.g. Will class waitlists automatically notify members when a spot opens?"
            aria-invalid={Boolean(activeError)}
            className={`w-full resize-y rounded-md border bg-[#0B1122] px-3.5 py-2.5 text-[14px] text-[#F8F9FA] placeholder:text-[#667085] focus:outline-none focus:ring-2 ${
              activeError
                ? 'border-rose-400/60 focus:border-rose-400 focus:ring-rose-400/20'
                : 'border-white/[0.14] focus:border-[#D4AF6A]/55 focus:ring-[#D4AF6A]/25'
            }`}
          />
          {activeError && (
            <p role="alert" className="mt-1.5 text-[12px] text-rose-200">
              {activeError}
            </p>
          )}
        </div>

        <div className="flex flex-col-reverse gap-2.5 border-t border-white/[0.08] pt-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            className="inline-flex h-10 items-center justify-center rounded-md border border-white/[0.14] bg-[#0B1122] px-4 text-[13px] font-medium text-[#F8F9FA] hover:bg-white/[0.06] disabled:opacity-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-md bg-[#D4AF6A] px-4 text-[13px] font-medium text-[#070B16] hover:bg-[#E0BF7E] disabled:opacity-60 cursor-pointer"
          >
            <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
            <span>{isSubmitting ? 'Saving Question…' : 'Submit Clarification Question'}</span>
          </button>
        </div>
      </form>
    </ModalShell>
  );
};

interface RegenerateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmResetDemo: () => void;
  isPersistedMode?: boolean;
  isGenerating?: boolean;
  currentVersion?: number | null;
  errorMessage?: string | null;
}

export const RegenerateModal: React.FC<RegenerateModalProps> = ({
  isOpen,
  onClose,
  onConfirmResetDemo,
  isPersistedMode = false,
  isGenerating = false,
  currentVersion = null,
  errorMessage = null,
}) => {
  const nextVersion = (currentVersion ?? 1) + 1;

  return (
    <ModalShell
      isOpen={isOpen}
      titleId="regenerate-modal-title"
      eyebrow={isPersistedMode ? 'Gemini AI Scoping' : 'Frontend Demonstration'}
      title="Regenerate Analysis"
      onClose={isGenerating ? () => undefined : onClose}
    >
      <div className="space-y-4">
        {isPersistedMode ? (
          <>
            <div className="flex items-start gap-2.5 rounded-md border border-[#D4AF6A]/30 bg-[#D4AF6A]/10 p-3.5 text-[13px] leading-relaxed text-[#D4AF6A]">
              <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p>
                This will run a fresh server-side <strong className="font-semibold">Gemini AI analysis</strong>{' '}
                from the saved client brief and save <strong className="font-semibold">v{nextVersion}</strong>.
                Version v{currentVersion ?? 1} will only be marked{' '}
                <strong className="font-semibold">Superseded</strong> once v{nextVersion} is saved.
              </p>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="rounded-md border border-rose-400/30 bg-rose-500/10 p-3.5 text-[13px] leading-relaxed text-rose-200"
              >
                {errorMessage}
              </div>
            )}

            <div className="flex flex-col-reverse gap-2.5 border-t border-white/[0.08] pt-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={isGenerating}
                onClick={onClose}
                className="inline-flex h-10 items-center justify-center rounded-md border border-white/[0.14] bg-[#0B1122] px-4 text-[13px] font-medium text-[#F8F9FA] hover:bg-white/[0.06] disabled:opacity-50 cursor-pointer"
              >
                Keep Current Draft
              </button>
              <button
                type="button"
                disabled={isGenerating}
                onClick={onConfirmResetDemo}
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-md bg-[#D4AF6A] px-4 text-[13px] font-medium text-[#070B16] hover:bg-[#E0BF7E] disabled:opacity-60 cursor-pointer"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${isGenerating ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>{isGenerating ? `Generating v${nextVersion}…` : `Generate v${nextVersion}`}</span>
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-start gap-2.5 rounded-md border border-white/[0.08] bg-[#070B16] p-3.5 text-[13px] leading-relaxed text-[#CBD5E1]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF6A]" aria-hidden="true" />
              <p>
                Regeneration is only a <strong className="font-semibold text-[#F8F9FA]">frontend demonstration</strong>{' '}
                in sample preview mode — no real AI request is being made.
              </p>
            </div>

            <div className="flex flex-col-reverse gap-2.5 border-t border-white/[0.08] pt-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-10 items-center justify-center rounded-md border border-white/[0.14] bg-[#0B1122] px-4 text-[13px] font-medium text-[#F8F9FA] hover:bg-white/[0.06] cursor-pointer"
              >
                Keep Current Draft
              </button>
              <button
                type="button"
                onClick={onConfirmResetDemo}
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-md bg-[#D4AF6A] px-4 text-[13px] font-medium text-[#070B16] hover:bg-[#E0BF7E] cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Sample Preview</span>
              </button>
            </div>
          </>
        )}
      </div>
    </ModalShell>
  );
};

interface ApproveScopeModalProps {
  isOpen: boolean;
  reference: string;
  hasUnsavedChanges: boolean;
  onClose: () => void;
  onConfirmApprove: (notes?: string) => void | Promise<void>;
  isPersistedMode?: boolean;
  isSubmitting?: boolean;
  analysisVersion?: number | null;
  errorMessage?: string | null;
}

export const ApproveScopeModal: React.FC<ApproveScopeModalProps> = ({
  isOpen,
  reference,
  hasUnsavedChanges,
  onClose,
  onConfirmApprove,
  isPersistedMode = false,
  isSubmitting = false,
  analysisVersion = null,
  errorMessage = null,
}) => {
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (isOpen) setNotes('');
  }, [isOpen]);

  return (
    <ModalShell
      isOpen={isOpen}
      titleId="approve-modal-title"
      eyebrow={isPersistedMode ? 'Formal Scope Sign-Off' : 'Scope Sign-Off (Demo)'}
      title="Approve Scope"
      onClose={isSubmitting ? () => undefined : onClose}
    >
      <div className="space-y-4">
        {isPersistedMode ? (
          <p className="text-[14px] leading-relaxed text-[#CBD5E1]">
            Confirming will approve{' '}
            <span className="font-mono text-[13px] font-medium text-[#F8F9FA]">{reference}</span>
            {analysisVersion ? (
              <>
                {' '}using AI brief analysis{' '}
                <strong className="font-semibold text-[#F8F9FA]">v{analysisVersion}</strong>
              </>
            ) : null}{' '}
            and persist the decision to{' '}
            <span className="font-mono text-[12.5px] text-[#D4AF6A]">public.scope_approvals</span>.
            The request status will update to <strong className="font-semibold text-[#F8F9FA]">Approved</strong>.
          </p>
        ) : (
          <p className="text-[14px] leading-relaxed text-[#CBD5E1]">
            Confirming will mark reference{' '}
            <span className="font-mono text-[13px] font-medium text-[#F8F9FA]">{reference}</span> as{' '}
            <strong className="font-semibold text-[#F8F9FA]">Demo approval completed</strong> for
            the current browser session.
          </p>
        )}

        {hasUnsavedChanges && (
          <div className="rounded-md border border-amber-400/35 bg-amber-500/10 px-3.5 py-2.5 text-[12.5px] leading-relaxed text-amber-200">
            {isPersistedMode
              ? 'You currently have unsaved edits. Save or cancel your analysis edits before approving.'
              : 'Confirming will commit your current session edits along with this demo approval.'}
          </div>
        )}

        {isPersistedMode && (
          <div>
            <label
              htmlFor="approve-scope-notes"
              className="mb-1.5 block text-[13px] font-medium text-[#F8F9FA]"
            >
              Internal approval note{' '}
              <span className="font-normal text-[#8F99AA]">(optional · staff only)</span>
            </label>
            <textarea
              id="approve-scope-notes"
              rows={3}
              value={notes}
              disabled={isSubmitting}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Confirmed delivery phases and acceptance criteria with engineering lead."
              className="w-full resize-y rounded-md border border-white/[0.14] bg-[#0B1122] px-3.5 py-2.5 text-[14px] text-[#F8F9FA] placeholder:text-[#667085] focus:border-[#D4AF6A]/55 focus:outline-none focus:ring-2 focus:ring-[#D4AF6A]/25"
            />
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="rounded-md border border-rose-400/30 bg-rose-500/10 p-3 text-[13px] leading-relaxed text-rose-200"
          >
            {errorMessage}
          </div>
        )}

        {!isPersistedMode && (
          <div className="flex items-start gap-2.5 rounded-md border border-white/[0.08] bg-[#070B16] p-3.5 text-[12.5px] leading-relaxed text-[#94A3B8]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF6A]" aria-hidden="true" />
            <p>
              This approval is a frontend demonstration only and is not permanently recorded to a
              database.
            </p>
          </div>
        )}

        <div className="flex flex-col-reverse gap-2.5 border-t border-white/[0.08] pt-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            className="inline-flex h-10 items-center justify-center rounded-md border border-white/[0.14] bg-[#0B1122] px-4 text-[13px] font-medium text-[#F8F9FA] hover:bg-white/[0.06] disabled:opacity-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => {
              void onConfirmApprove(isPersistedMode ? notes.trim() : undefined);
            }}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-md bg-[#D4AF6A] px-4 text-[13px] font-medium text-[#070B16] hover:bg-[#E0BF7E] disabled:opacity-60 cursor-pointer"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>
              {isPersistedMode
                ? isSubmitting
                  ? 'Approving Scope…'
                  : 'Confirm Scope Approval'
                : 'Confirm Demo Approval'}
            </span>
          </button>
        </div>
      </div>
    </ModalShell>
  );
};
