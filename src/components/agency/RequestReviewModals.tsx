import React, { useEffect, useState } from 'react';
import { FolderPlus, Info, StickyNote, X, XCircle } from 'lucide-react';

interface BaseModalProps {
  isOpen: boolean;
  titleId: string;
  eyebrow: string;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

const BaseReviewModal: React.FC<BaseModalProps> = ({
  isOpen,
  titleId,
  eyebrow,
  title,
  onClose,
  children,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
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
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 text-[#A8B4CA] hover:border-white/25 hover:text-[#F8F3EA]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div className="px-6 py-6">{children}</div>
      </div>
    </div>
  );
};

interface AddInternalNoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitNote: (noteText: string) => void;
}

export const AddInternalNoteModal: React.FC<AddInternalNoteModalProps> = ({
  isOpen,
  onClose,
  onSubmitNote,
}) => {
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setNote('');
      setError(null);
    }
  }, [isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = note.trim();
    if (!trimmed) {
      setError('Please enter an internal note before saving.');
      return;
    }
    onSubmitNote(trimmed);
  };

  return (
    <BaseReviewModal
      isOpen={isOpen}
      titleId="internal-note-modal-title"
      eyebrow="Agency Internal Only"
      title="Add Internal Note"
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <p className="text-xs leading-relaxed text-[#A8B4CA]">
          Internal notes help agency leads track scoping context during review. Notes update
          in-session state only and are not stored in a database.
        </p>

        <div>
          <label
            htmlFor="internal-note-input"
            className="mb-2 block text-xs font-medium tracking-wide text-[#E5DEC9]"
          >
            Note <span className="text-[#D4AF6A]">*</span>
          </label>
          <textarea
            id="internal-note-input"
            rows={4}
            value={note}
            onChange={(e) => {
              setNote(e.target.value);
              if (error) setError(null);
            }}
            placeholder="e.g. Confirm whether Mindbody API access is included in Phase 1..."
            aria-invalid={Boolean(error)}
            className="w-full rounded-xl border border-white/12 bg-[#070B16]/85 px-4 py-3 text-sm text-[#F8F3EA] placeholder:text-[#66748F] focus:border-[#D4AF6A]/65 focus:outline-none focus:ring-1 focus:ring-[#D4AF6A]/30 resize-y"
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
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-white/12 px-4 text-xs font-medium text-[#D6DFEE] hover:border-white/25"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#D4AF6A] px-5 text-xs font-semibold text-[#070B16] hover:bg-[#DFC79F]"
          >
            <StickyNote className="h-4 w-4" aria-hidden="true" />
            <span>Save Note (Session)</span>
          </button>
        </div>
      </form>
    </BaseReviewModal>
  );
};

interface RejectRequestModalProps {
  isOpen: boolean;
  reference: string;
  onClose: () => void;
  onConfirmReject: (reason: string) => void;
}

export const RejectRequestModal: React.FC<RejectRequestModalProps> = ({
  isOpen,
  reference,
  onClose,
  onConfirmReject,
}) => {
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setReason('');
      setError(null);
    }
  }, [isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = reason.trim();
    if (!trimmed) {
      setError('A rejection reason is required before declining this request.');
      return;
    }
    onConfirmReject(trimmed);
  };

  return (
    <BaseReviewModal
      isOpen={isOpen}
      titleId="reject-request-modal-title"
      eyebrow="Request Decision (Demo)"
      title="Reject Request"
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <p className="text-xs leading-relaxed text-[#A8B4CA]">
          Provide a clear reason for declining{' '}
          <span className="font-mono text-[#F8F3EA]">{reference}</span>. No automated email is sent
          to the client in this frontend demonstration.
        </p>

        <div>
          <label
            htmlFor="reject-reason-input"
            className="mb-2 block text-xs font-medium tracking-wide text-[#E5DEC9]"
          >
            Reason for rejection <span className="text-rose-300">*</span>
          </label>
          <textarea
            id="reject-reason-input"
            rows={4}
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              if (error) setError(null);
            }}
            placeholder="Explain timeline, budget, or capability mismatch..."
            aria-invalid={Boolean(error)}
            className="w-full rounded-xl border border-white/12 bg-[#070B16]/85 px-4 py-3 text-sm text-[#F8F3EA] placeholder:text-[#66748F] focus:border-rose-400/70 focus:outline-none focus:ring-1 focus:ring-rose-400/30 resize-y"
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
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-white/12 px-4 text-xs font-medium text-[#D6DFEE] hover:border-white/25"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-rose-400/50 bg-rose-500/20 px-5 text-xs font-semibold text-rose-100 hover:bg-rose-500/30"
          >
            <XCircle className="h-4 w-4" aria-hidden="true" />
            <span>Confirm Rejection (Demo)</span>
          </button>
        </div>
      </form>
    </BaseReviewModal>
  );
};

interface ConvertProjectModalProps {
  isOpen: boolean;
  clientName: string;
  phaseCount: number;
  onClose: () => void;
  onConfirmConvert: () => void;
}

export const ConvertToProjectModal: React.FC<ConvertProjectModalProps> = ({
  isOpen,
  clientName,
  phaseCount,
  onClose,
  onConfirmConvert,
}) => (
  <BaseReviewModal
    isOpen={isOpen}
    titleId="convert-project-modal-title"
    eyebrow="Project Handover (Demo)"
    title="Convert to Project"
    onClose={onClose}
  >
    <div className="space-y-5">
      <p className="text-sm leading-relaxed text-[#C6D1E4]">
        Converting <strong className="font-medium text-[#F8F3EA]">{clientName}</strong> will create
        a new active project workspace seeded with{' '}
        <strong className="font-medium text-[#F8F3EA]">{phaseCount} milestones</strong> and draft
        tasks from the reviewed AI analysis.
      </p>

      <div className="flex items-start gap-3 rounded-xl border border-white/[0.08] bg-[#070B16]/75 p-4 text-xs leading-relaxed text-[#A8B4CA]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF6A]" aria-hidden="true" />
        <p>
          This conversion updates in-session React state only and is not saved to a backend
          database.
        </p>
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-white/[0.08] pt-5 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-white/12 px-4 text-xs font-medium text-[#D6DFEE] hover:border-white/25"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirmConvert}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#D4AF6A] px-5 text-xs font-semibold text-[#070B16] hover:bg-[#DFC79F]"
        >
          <FolderPlus className="h-4 w-4" aria-hidden="true" />
          <span>Create Project Workspace</span>
        </button>
      </div>
    </div>
  </BaseReviewModal>
);
