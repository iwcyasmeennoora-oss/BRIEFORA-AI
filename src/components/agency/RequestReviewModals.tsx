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
        className="fixed inset-0 bg-black/75 backdrop-blur-[2px]"
      />
      <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-xl border border-white/[0.08] bg-[#0B1122] shadow-[0_24px_60px_-20px_rgba(32,35,41,0.22)]">
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] px-6 py-5">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#94A3B8]">
              {eyebrow}
            </p>
            <h2 id={titleId} className="font-editorial mt-1 text-lg font-semibold text-[#F8F9FA]">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] text-[#94A3B8] transition-colors hover:border-white/[0.14] hover:text-[#F8F9FA] cursor-pointer"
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
  onSubmitNote: (noteText: string) => void | Promise<void>;
  isPersistedMode?: boolean;
  isSubmitting?: boolean;
  errorMessage?: string | null;
}

export const AddInternalNoteModal: React.FC<AddInternalNoteModalProps> = ({
  isOpen,
  onClose,
  onSubmitNote,
  isPersistedMode = false,
  isSubmitting = false,
  errorMessage = null,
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
    if (isSubmitting) return;
    const trimmed = note.trim();
    if (!trimmed) {
      setError('Please enter an internal note before saving.');
      return;
    }
    void onSubmitNote(trimmed);
  };

  const activeError = error || errorMessage;

  return (
    <BaseReviewModal
      isOpen={isOpen}
      titleId="internal-note-modal-title"
      eyebrow="Agency Internal Only"
      title="Add Internal Note"
      onClose={isSubmitting ? () => undefined : onClose}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <p className="text-xs leading-relaxed text-[#94A3B8]">
          {isPersistedMode
            ? 'Private internal notes are stored in public.scope_approvals and protected by staff-only row-level security. Clients can never see these notes.'
            : 'Internal notes help agency leads track scoping context during review. Notes update in-session state only and are not stored in a database.'}
        </p>

        <div>
          <label
            htmlFor="internal-note-input"
            className="mb-1.5 block text-xs font-medium text-[#F8F9FA]"
          >
            Note <span className="text-rose-200">*</span>
          </label>
          <textarea
            id="internal-note-input"
            rows={4}
            value={note}
            disabled={isSubmitting}
            onChange={(e) => {
              setNote(e.target.value);
              if (error) setError(null);
            }}
            placeholder="e.g. Confirm whether Mindbody API access is included in Phase 1..."
            aria-invalid={Boolean(activeError)}
            className="w-full rounded-lg border border-white/[0.14] bg-[#0B1122] px-3.5 py-2.5 text-sm text-[#F8F9FA] placeholder:text-[#667085] focus:border-[#D4AF6A]/55 focus:outline-none focus:ring-2 focus:ring-[#D4AF6A]/25 resize-y"
          />
          {activeError && (
            <p role="alert" className="mt-1.5 text-xs text-rose-200">
              {activeError}
            </p>
          )}
        </div>

        <div className="flex flex-col-reverse gap-2.5 border-t border-white/[0.08] pt-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-white/[0.14] bg-[#0B1122] px-4 text-xs font-medium text-[#F8F9FA] hover:border-[#D4AF6A]/55 disabled:opacity-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg bg-[#D4AF6A] px-5 text-xs font-semibold text-[#070B16] hover:bg-[#E0BF7E] disabled:opacity-60 cursor-pointer"
          >
            <StickyNote className="h-4 w-4" aria-hidden="true" />
            <span>
              {isPersistedMode
                ? isSubmitting
                  ? 'Saving Note…'
                  : 'Save Internal Note'
                : 'Save Note (Session)'}
            </span>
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
  onConfirmReject: (reason: string) => void | Promise<void>;
  isPersistedMode?: boolean;
  isSubmitting?: boolean;
  errorMessage?: string | null;
}

export const RejectRequestModal: React.FC<RejectRequestModalProps> = ({
  isOpen,
  reference,
  onClose,
  onConfirmReject,
  isPersistedMode = false,
  isSubmitting = false,
  errorMessage = null,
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
    if (isSubmitting) return;
    const trimmed = reason.trim();
    if (!trimmed) {
      setError('A rejection reason is required before declining this request.');
      return;
    }
    void onConfirmReject(trimmed);
  };

  const activeError = error || errorMessage;

  return (
    <BaseReviewModal
      isOpen={isOpen}
      titleId="reject-request-modal-title"
      eyebrow={isPersistedMode ? 'Formal Request Decision' : 'Request Decision (Demo)'}
      title="Reject Request"
      onClose={isSubmitting ? () => undefined : onClose}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <p className="text-xs leading-relaxed text-[#94A3B8]">
          {isPersistedMode ? (
            <>
              Provide a client-safe reason for declining{' '}
              <span className="font-mono font-semibold text-[#F8F9FA]">{reference}</span>. This reason is saved on
              the request so the client sees why it was declined, and logged in{' '}
              <span className="font-mono text-[#D4AF6A]">public.scope_approvals</span>. Do not
              include confidential internal notes here.
            </>
          ) : (
            <>
              Provide a clear reason for declining{' '}
              <span className="font-mono font-semibold text-[#F8F9FA]">{reference}</span>. No automated email is
              sent to the client in this frontend demonstration.
            </>
          )}
        </p>

        <div>
          <label
            htmlFor="reject-reason-input"
            className="mb-1.5 block text-xs font-medium text-[#F8F9FA]"
          >
            Reason for rejection <span className="text-rose-200">*</span>
          </label>
          <textarea
            id="reject-reason-input"
            rows={4}
            value={reason}
            disabled={isSubmitting}
            onChange={(e) => {
              setReason(e.target.value);
              if (error) setError(null);
            }}
            placeholder="Explain timeline, budget, or capability mismatch..."
            aria-invalid={Boolean(activeError)}
            className="w-full rounded-lg border border-white/[0.14] bg-[#0B1122] px-3.5 py-2.5 text-sm text-[#F8F9FA] placeholder:text-[#667085] focus:border-rose-400 focus:outline-none focus:ring-2 focus:ring-rose-400/20 resize-y"
          />
          {activeError && (
            <p role="alert" className="mt-1.5 text-xs text-rose-200">
              {activeError}
            </p>
          )}
        </div>

        <div className="flex flex-col-reverse gap-2.5 border-t border-white/[0.08] pt-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-white/[0.14] bg-[#0B1122] px-4 text-xs font-medium text-[#F8F9FA] hover:border-[#D4AF6A]/55 disabled:opacity-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg border border-rose-400/30 bg-rose-600/90 px-5 text-xs font-semibold text-white hover:bg-rose-600 disabled:opacity-60 cursor-pointer"
          >
            <XCircle className="h-4 w-4" aria-hidden="true" />
            <span>
              {isPersistedMode
                ? isSubmitting
                  ? 'Declining Request…'
                  : 'Confirm Rejection'
                : 'Confirm Rejection (Demo)'}
            </span>
          </button>
        </div>
      </form>
    </BaseReviewModal>
  );
};

interface OwnerOption {
  userId: string;
  fullName: string;
  role: string;
}

interface ConvertProjectModalProps {
  isOpen: boolean;
  clientName: string;
  phaseCount: number;
  taskCount?: number;
  onClose: () => void;
  onConfirmConvert: (ownerId?: string) => void | Promise<void>;
  isPersistedMode?: boolean;
  isSubmitting?: boolean;
  ownerOptions?: OwnerOption[];
  defaultOwnerId?: string;
  errorMessage?: string | null;
}

export const ConvertToProjectModal: React.FC<ConvertProjectModalProps> = ({
  isOpen,
  clientName,
  phaseCount,
  taskCount,
  onClose,
  onConfirmConvert,
  isPersistedMode = false,
  isSubmitting = false,
  ownerOptions = [],
  defaultOwnerId = '',
  errorMessage = null,
}) => {
  const [selectedOwnerId, setSelectedOwnerId] = useState(defaultOwnerId);

  useEffect(() => {
    if (isOpen) {
      setSelectedOwnerId(defaultOwnerId || ownerOptions[0]?.userId || '');
    }
  }, [isOpen, defaultOwnerId, ownerOptions]);

  return (
    <BaseReviewModal
      isOpen={isOpen}
      titleId="convert-project-modal-title"
      eyebrow={isPersistedMode ? 'Project Handover' : 'Project Handover (Demo)'}
      title="Convert to Project"
      onClose={isSubmitting ? () => undefined : onClose}
    >
      <div className="space-y-5">
        <p className="text-sm leading-relaxed text-[#CBD5E1]">
          Converting <strong className="font-semibold text-[#F8F9FA]">{clientName}</strong> will
          create a new active project workspace seeded with{' '}
          <strong className="font-semibold text-[#F8F9FA]">
            {phaseCount} milestone{phaseCount === 1 ? '' : 's'}
          </strong>
          {typeof taskCount === 'number' && taskCount > 0 ? (
            <>
              {' '}and{' '}
              <strong className="font-semibold text-[#F8F9FA]">
                {taskCount} draft task{taskCount === 1 ? '' : 's'}
              </strong>
            </>
          ) : (
            ' and draft tasks'
          )}{' '}
          from the approved AI analysis.
        </p>

        {isPersistedMode && ownerOptions.length > 0 && (
          <div>
            <label
              htmlFor="convert-owner-select"
              className="mb-1.5 block text-xs font-medium text-[#F8F9FA]"
            >
              Project Owner
            </label>
            <select
              id="convert-owner-select"
              value={selectedOwnerId}
              disabled={isSubmitting}
              onChange={(e) => setSelectedOwnerId(e.target.value)}
              className="min-h-[42px] w-full rounded-lg border border-white/[0.14] bg-[#0B1122] px-3.5 text-xs font-medium text-[#F8F9FA] focus:border-[#D4AF6A]/55 focus:outline-none focus:ring-2 focus:ring-[#D4AF6A]/25"
            >
              {ownerOptions.map((member) => (
                <option key={member.userId} value={member.userId}>
                  {member.fullName} ({member.role.replace(/_/g, ' ')})
                </option>
              ))}
            </select>
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="rounded-lg border border-rose-400/30 bg-rose-500/10 p-3.5 text-xs leading-relaxed text-rose-200"
          >
            {errorMessage}
          </div>
        )}

        <div className="flex items-start gap-3 rounded-lg border border-white/[0.08] bg-[#070B16] p-4 text-xs leading-relaxed text-[#94A3B8]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF6A]" aria-hidden="true" />
          <p>
            {isPersistedMode
              ? 'This creates persistent records in public.projects, public.milestones, public.tasks, and public.project_updates (with duplicate-conversion protection). The client will immediately see the project and client-visible milestones in their portal.'
              : 'This conversion updates in-session React state only and is not saved to a backend database.'}
          </p>
        </div>

        <div className="flex flex-col-reverse gap-2.5 border-t border-white/[0.08] pt-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-white/[0.14] bg-[#0B1122] px-4 text-xs font-medium text-[#F8F9FA] hover:border-[#D4AF6A]/55 disabled:opacity-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => {
              void onConfirmConvert(isPersistedMode ? selectedOwnerId || undefined : undefined);
            }}
            className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg bg-[#D4AF6A] px-5 text-xs font-semibold text-[#070B16] hover:bg-[#E0BF7E] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
          >
            <FolderPlus className="h-4 w-4" aria-hidden="true" />
            <span>{isSubmitting ? 'Creating Project…' : 'Create Project Workspace'}</span>
          </button>
        </div>
      </div>
    </BaseReviewModal>
  );
};
