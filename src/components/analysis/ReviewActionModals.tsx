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
      if (e.key === 'Escape') {
        onClose();
      }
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
        className="fixed inset-0 bg-[#04070F]/85 backdrop-blur-sm"
      />

      <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-[#E8D5B5]/22 bg-[#0B1122] shadow-[0_32px_90px_-20px_rgba(0,0,0,0.9)]">
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] px-6 py-5">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#D4AF6A]">
              {eyebrow}
            </p>
            <h2 id={titleId} className="font-display mt-1 text-lg font-semibold text-[#F8F3EA]">
              {title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 text-[#A8B4CA] transition-colors hover:border-white/25 hover:text-[#F8F3EA] focus-visible:outline-2 focus-visible:outline-[#D4AF6A]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="px-6 py-6">{children}</div>
      </div>
    </div>
  );
};

interface ClarificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitQuestion: (question: string) => void;
}

export const ClarificationModal: React.FC<ClarificationModalProps> = ({
  isOpen,
  onClose,
  onSubmitQuestion,
}) => {
  const [question, setQuestion] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setQuestion('');
      setError(null);
    }
  }, [isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = question.trim();
    if (!trimmed) {
      setError('Please enter a clarification question before submitting.');
      return;
    }
    onSubmitQuestion(trimmed);
  };

  return (
    <ModalShell
      isOpen={isOpen}
      titleId="clarification-modal-title"
      eyebrow="Client Follow-Up (Demo)"
      title="Request Clarification"
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <p className="text-xs leading-relaxed text-[#A8B4CA]">
          Add a question to clarify requirements with the client before approving scope. In this
          frontend preview, submitting appends the question to your current session draft only and
          does not send an external message.
        </p>

        <div>
          <label
            htmlFor="clarification-question-input"
            className="mb-2 block text-xs font-medium tracking-wide text-[#E5DEC9]"
          >
            Clarification question <span className="text-[#D4AF6A]">*</span>
          </label>
          <textarea
            id="clarification-question-input"
            rows={4}
            value={question}
            onChange={(e) => {
              setQuestion(e.target.value);
              if (error) setError(null);
            }}
            placeholder="e.g. Will class waitlists automatically notify members when a spot opens?"
            aria-invalid={Boolean(error)}
            className={`w-full rounded-xl border bg-[#070B16]/85 px-4 py-3 text-sm text-[#F8F3EA] placeholder:text-[#66748F] transition-colors focus:outline-none focus:ring-1 resize-y ${
              error
                ? 'border-rose-400/70 focus:border-rose-400 focus:ring-rose-400/30'
                : 'border-white/12 focus:border-[#D4AF6A]/65 focus:ring-[#D4AF6A]/30'
            }`}
          />
          {error && (
            <p role="alert" className="mt-1.5 text-xs text-rose-300">
              {error}
            </p>
          )}
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-white/[0.08] pt-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-white/12 px-4 text-xs font-medium text-[#D6DFEE] transition-colors hover:border-white/25 hover:text-[#F8F3EA] focus-visible:outline-2 focus-visible:outline-[#D4AF6A]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#D4AF6A] px-5 text-xs font-semibold text-[#070B16] transition-colors hover:bg-[#DFC79F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF6A]"
          >
            <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
            <span>Submit Clarification Question</span>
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
}

export const RegenerateModal: React.FC<RegenerateModalProps> = ({
  isOpen,
  onClose,
  onConfirmResetDemo,
}) => {
  return (
    <ModalShell
      isOpen={isOpen}
      titleId="regenerate-modal-title"
      eyebrow="Frontend Demonstration"
      title="Regenerate Analysis"
      onClose={onClose}
    >
      <div className="space-y-5">
        <div className="flex items-start gap-3 rounded-xl border border-[#D4AF6A]/30 bg-[#070B16]/75 p-4 text-xs leading-relaxed text-[#C6D1E4]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF6A]" aria-hidden="true" />
          <p>
            Regeneration is only a <strong className="font-medium text-[#F8F3EA]">frontend demonstration</strong>{' '}
            in this phase — <strong className="font-medium text-[#F8F3EA]">no real AI request is being made</strong>{' '}
            and no external AI service is connected.
          </p>
        </div>

        <p className="text-sm leading-relaxed text-[#A8B4CA]">
          You can close this dialog to continue reviewing your current draft, or reset the session
          back to the default sample analysis preview.
        </p>

        <div className="flex flex-col-reverse gap-3 border-t border-white/[0.08] pt-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-white/12 px-4 text-xs font-medium text-[#D6DFEE] transition-colors hover:border-white/25 hover:text-[#F8F3EA] focus-visible:outline-2 focus-visible:outline-[#D4AF6A]"
          >
            Keep Current Draft
          </button>
          <button
            type="button"
            onClick={onConfirmResetDemo}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#D4AF6A]/55 bg-[#D4AF6A]/15 px-5 text-xs font-semibold text-[#F8F3EA] transition-colors hover:bg-[#D4AF6A]/25 focus-visible:outline-2 focus-visible:outline-[#D4AF6A]"
          >
            <RefreshCw className="h-3.5 w-3.5 text-[#D4AF6A]" aria-hidden="true" />
            <span>Reset Sample Preview</span>
          </button>
        </div>
      </div>
    </ModalShell>
  );
};

interface ApproveScopeModalProps {
  isOpen: boolean;
  reference: string;
  hasUnsavedChanges: boolean;
  onClose: () => void;
  onConfirmApprove: () => void;
}

export const ApproveScopeModal: React.FC<ApproveScopeModalProps> = ({
  isOpen,
  reference,
  hasUnsavedChanges,
  onClose,
  onConfirmApprove,
}) => {
  return (
    <ModalShell
      isOpen={isOpen}
      titleId="approve-modal-title"
      eyebrow="Scope Sign-Off (Demo)"
      title="Approve Scope"
      onClose={onClose}
    >
      <div className="space-y-5">
        <p className="text-sm leading-relaxed text-[#C6D1E4]">
          Confirming will mark reference{' '}
          <span className="font-mono text-xs text-[#F8F3EA]">{reference}</span> as{' '}
          <strong className="font-medium text-[#F8F3EA]">Demo approval completed</strong> for the
          current browser session.
        </p>

        {hasUnsavedChanges && (
          <div className="rounded-xl border border-amber-400/35 bg-amber-500/[0.08] px-4 py-3 text-xs leading-relaxed text-amber-200">
            You currently have unsaved edits in Edit mode. Confirming will commit your current
            session edits along with this demo approval.
          </div>
        )}

        <div className="flex items-start gap-3 rounded-xl border border-white/[0.08] bg-[#070B16]/75 p-4 text-xs leading-relaxed text-[#A8B4CA]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF6A]" aria-hidden="true" />
          <p>
            This approval is a frontend demonstration only and is not permanently recorded to a
            database or backend system.
          </p>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-white/[0.08] pt-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-white/12 px-4 text-xs font-medium text-[#D6DFEE] transition-colors hover:border-white/25 hover:text-[#F8F3EA] focus-visible:outline-2 focus-visible:outline-[#D4AF6A]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirmApprove}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#D4AF6A] px-5 text-xs font-semibold text-[#070B16] transition-colors hover:bg-[#DFC79F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF6A]"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>Confirm Demo Approval</span>
          </button>
        </div>
      </div>
    </ModalShell>
  );
};
