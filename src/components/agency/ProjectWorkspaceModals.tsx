import React, { useEffect, useState } from 'react';
import {
  Calendar,
  Check,
  Loader2,
  MessageSquarePlus,
  Pencil,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import {
  MilestoneStatus,
  PersistedAgencyMemberOption,
  PersistedProjectDetail,
  PersistedTaskComment,
  ProjectHealth,
  ProjectMilestone,
  ProjectTask,
  TASK_COLUMNS,
  TaskColumnStatus,
  TaskPriority,
  TeamMember,
} from '../../types/agencyWorkspace';

interface ModalWrapperProps {
  isOpen: boolean;
  titleId: string;
  eyebrow: string;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

const ModalWrapper: React.FC<ModalWrapperProps> = ({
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
      <div className="relative z-10 max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-white/[0.08] bg-[#0B1122] shadow-[0_24px_60px_-18px_rgba(32,35,41,0.22)]">
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-white/[0.08] bg-[#0B1122] px-6 py-5">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#D4AF6A]">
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
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] text-[#94A3B8] transition-colors hover:border-white/[0.14] hover:bg-white/[0.06] hover:text-[#F8F9FA] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div className="px-6 py-6">{children}</div>
      </div>
    </div>
  );
};

const inputCls =
  'w-full rounded-lg border border-white/[0.14] bg-[#0B1122] px-3.5 py-2.5 text-sm text-[#F8F9FA] placeholder:text-[#667085] transition-colors focus:border-[#D4AF6A]/55 focus:outline-none focus:ring-2 focus:ring-[#D4AF6A]/25 disabled:bg-[#0E1529] disabled:text-[#8F99AA] disabled:opacity-75';

/* ============================================================================
   PROJECT EDIT MODAL (MANAGER ONLY — LIVE SUPABASE PROJECTS)
   ============================================================================ */
interface ProjectEditModalProps {
  isOpen: boolean;
  project: PersistedProjectDetail;
  agencyMembers: PersistedAgencyMemberOption[];
  isSubmitting?: boolean;
  errorMessage?: string | null;
  onClose: () => void;
  onSave: (payload: {
    name: string;
    objective: string;
    currentPhase: string;
    health: ProjectHealth;
    ownerId: string | null;
    startDate: string;
    targetDate: string | null;
  }) => void;
}

export const ProjectEditModal: React.FC<ProjectEditModalProps> = ({
  isOpen,
  project,
  agencyMembers,
  isSubmitting = false,
  errorMessage = null,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState(project.name);
  const [objective, setObjective] = useState(project.objective);
  const [currentPhase, setCurrentPhase] = useState(project.currentPhase);
  const [health, setHealth] = useState<ProjectHealth>(project.health);
  const [ownerId, setOwnerId] = useState(project.ownerId ?? '');
  const [startDate, setStartDate] = useState(project.startDate);
  const [targetDate, setTargetDate] = useState(project.targetDate ?? '');
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setName(project.name);
    setObjective(project.objective);
    setCurrentPhase(project.currentPhase);
    setHealth(project.health);
    setOwnerId(project.ownerId ?? '');
    setStartDate(project.startDate);
    setTargetDate(project.targetDate ?? '');
    setLocalError(null);
  }, [isOpen, project]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setLocalError('Project name is required.');
      return;
    }
    onSave({
      name: name.trim(),
      objective: objective.trim(),
      currentPhase: currentPhase.trim(),
      health,
      ownerId: ownerId || null,
      startDate,
      targetDate: targetDate || null,
    });
  };

  const displayError = localError || errorMessage;

  return (
    <ModalWrapper
      isOpen={isOpen}
      titleId="project-edit-modal-title"
      eyebrow={`${project.projectCode} · Project Settings`}
      title="Edit Project Details"
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div>
          <label
            htmlFor="project-name-input"
            className="mb-1.5 block text-xs font-medium text-[#F8F9FA]"
          >
            Project name <span className="text-rose-200">*</span>
          </label>
          <input
            id="project-name-input"
            type="text"
            value={name}
            disabled={isSubmitting}
            onChange={(e) => {
              setName(e.target.value);
              if (localError) setLocalError(null);
            }}
            className={`${inputCls} min-h-[42px]`}
          />
        </div>

        <div>
          <label
            htmlFor="project-objective-input"
            className="mb-1.5 block text-xs font-medium text-[#F8F9FA]"
          >
            Objective (visible to client portal)
          </label>
          <textarea
            id="project-objective-input"
            rows={3}
            value={objective}
            disabled={isSubmitting}
            onChange={(e) => setObjective(e.target.value)}
            className={`${inputCls} resize-y leading-relaxed`}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="project-phase-input"
              className="mb-1.5 block text-xs font-medium text-[#F8F9FA]"
            >
              Current phase
            </label>
            <input
              id="project-phase-input"
              type="text"
              value={currentPhase}
              disabled={isSubmitting}
              onChange={(e) => setCurrentPhase(e.target.value)}
              className={`${inputCls} min-h-[42px]`}
            />
          </div>

          <div>
            <label
              htmlFor="project-health-select"
              className="mb-1.5 block text-xs font-medium text-[#F8F9FA]"
            >
              Project health
            </label>
            <select
              id="project-health-select"
              value={health}
              disabled={isSubmitting}
              onChange={(e) => setHealth(e.target.value as ProjectHealth)}
              className={`${inputCls} min-h-[42px]`}
            >
              <option value="On Track">On Track</option>
              <option value="At Risk">At Risk</option>
              <option value="Needs Attention">Needs Attention</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="project-owner-select"
              className="mb-1.5 block text-xs font-medium text-[#F8F9FA]"
            >
              Project owner
            </label>
            <select
              id="project-owner-select"
              value={ownerId}
              disabled={isSubmitting}
              onChange={(e) => setOwnerId(e.target.value)}
              className={`${inputCls} min-h-[42px]`}
            >
              <option value="">Unassigned</option>
              {agencyMembers.map((m) => (
                <option key={m.userId} value={m.userId}>
                  {m.fullName} ({m.role.replace('_', ' ')})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="project-start-date-input"
              className="mb-1.5 block text-xs font-medium text-[#F8F9FA]"
            >
              Start date
            </label>
            <input
              id="project-start-date-input"
              type="date"
              value={startDate}
              disabled={isSubmitting}
              onChange={(e) => setStartDate(e.target.value)}
              className={`${inputCls} min-h-[42px]`}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="project-target-date-input"
            className="mb-1.5 block text-xs font-medium text-[#F8F9FA]"
          >
            Target completion date
          </label>
          <input
            id="project-target-date-input"
            type="date"
            value={targetDate}
            disabled={isSubmitting}
            onChange={(e) => setTargetDate(e.target.value)}
            className={`${inputCls} min-h-[42px]`}
          />
        </div>

        <p className="rounded-lg border border-white/[0.08] bg-[#0E1529] px-3.5 py-2.5 text-[11px] leading-relaxed text-[#94A3B8]">
          For private team notes, use the internal-only comment composer in Project Discussion
          rather than project summary fields.
        </p>

        {displayError && (
          <p role="alert" className="text-xs font-medium text-rose-200">
            {displayError}
          </p>
        )}

        <div className="flex flex-col-reverse gap-3 border-t border-white/[0.08] pt-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-white/[0.14] bg-[#0B1122] px-4 text-xs font-medium text-[#F8F9FA] transition-colors hover:bg-white/[0.06] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#D4AF6A] px-5 text-xs font-medium text-[#070B16] transition-colors hover:bg-[#E0BF7E] disabled:opacity-60 cursor-pointer"
          >
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{isSubmitting ? 'Saving…' : 'Save Changes'}</span>
          </button>
        </div>
      </form>
    </ModalWrapper>
  );
};

/* ============================================================================
   MILESTONE MODAL (CREATE / EDIT — Supports Manual 0-100% Progress & Delete)
   ============================================================================ */
interface MilestoneModalProps {
  isOpen: boolean;
  editingMilestone: ProjectMilestone | null;
  isPersistedMode?: boolean;
  isSubmitting?: boolean;
  errorMessage?: string | null;
  onClose: () => void;
  onSave: (payload: Omit<ProjectMilestone, 'id'>, existingId?: string) => void;
  onDelete?: (milestoneId: string) => void;
}

export const MilestoneModal: React.FC<MilestoneModalProps> = ({
  isOpen,
  editingMilestone,
  isPersistedMode = false,
  isSubmitting = false,
  errorMessage = null,
  onClose,
  onSave,
  onDelete,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [status, setStatus] = useState<MilestoneStatus>('Planned');
  const [completionProgress, setCompletionProgress] = useState(0);
  const [clientVisible, setClientVisible] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (editingMilestone) {
      setTitle(editingMilestone.title);
      setDescription(editingMilestone.description ?? '');
      setTargetDate(editingMilestone.targetDate);
      setStatus(editingMilestone.status);
      setCompletionProgress(
        typeof editingMilestone.completionProgress === 'number'
          ? Math.min(100, Math.max(0, editingMilestone.completionProgress))
          : 0
      );
      setClientVisible(editingMilestone.clientVisible);
    } else {
      setTitle('');
      setDescription('');
      setTargetDate(new Date().toISOString().slice(0, 10));
      setStatus('Planned');
      setCompletionProgress(0);
      setClientVisible(true);
    }
    setConfirmDelete(false);
    setError(null);
  }, [isOpen, editingMilestone]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Milestone title is required.');
      return;
    }
    if (!targetDate) {
      setError('Target date is required.');
      return;
    }
    onSave(
      {
        title: title.trim(),
        description: description.trim() || undefined,
        targetDate,
        status,
        completionProgress: Math.min(100, Math.max(0, Math.round(completionProgress))),
        clientVisible,
      },
      editingMilestone?.id
    );
  };

  const displayError = error || errorMessage;

  return (
    <ModalWrapper
      isOpen={isOpen}
      titleId="milestone-modal-title"
      eyebrow="Delivery Checkpoint"
      title={editingMilestone ? 'Edit Milestone' : 'Add Milestone'}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div>
          <label
            htmlFor="milestone-title-input"
            className="mb-1.5 block text-xs font-medium text-[#F8F9FA]"
          >
            Milestone title <span className="text-rose-200">*</span>
          </label>
          <input
            id="milestone-title-input"
            type="text"
            value={title}
            disabled={isSubmitting}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError(null);
            }}
            placeholder="e.g. Phase 02: Booking Calendar Sign-Off"
            className={`${inputCls} min-h-[42px]`}
          />
        </div>

        {isPersistedMode && (
          <div>
            <label
              htmlFor="milestone-description-input"
              className="mb-1.5 block text-xs font-medium text-[#F8F9FA]"
            >
              Description
            </label>
            <textarea
              id="milestone-description-input"
              rows={2}
              value={description}
              disabled={isSubmitting}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Checkpoint deliverables or acceptance criteria..."
              className={`${inputCls} resize-y leading-relaxed`}
            />
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="milestone-date-input"
              className="mb-1.5 block text-xs font-medium text-[#F8F9FA]"
            >
              Target date <span className="text-rose-200">*</span>
            </label>
            <input
              id="milestone-date-input"
              type="date"
              value={targetDate}
              disabled={isSubmitting}
              onChange={(e) => setTargetDate(e.target.value)}
              className={`${inputCls} min-h-[42px]`}
            />
          </div>

          <div>
            <label
              htmlFor="milestone-status-select"
              className="mb-1.5 block text-xs font-medium text-[#F8F9FA]"
            >
              Status
            </label>
            <select
              id="milestone-status-select"
              value={status}
              disabled={isSubmitting}
              onChange={(e) => setStatus(e.target.value as MilestoneStatus)}
              className={`${inputCls} min-h-[42px]`}
            >
              <option value="Planned">Planned</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
              <option value="Delayed">Delayed</option>
            </select>
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between text-xs">
            <label htmlFor="milestone-progress-range" className="font-medium text-[#F8F9FA]">
              Completion progress (manual)
            </label>
            <div className="flex items-center gap-1.5">
              <input
                aria-label="Completion progress percent"
                type="number"
                min={0}
                max={100}
                disabled={isSubmitting}
                value={completionProgress}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (Number.isNaN(val)) return;
                  setCompletionProgress(Math.min(100, Math.max(0, Math.round(val))));
                }}
                className="w-16 rounded-md border border-white/[0.14] bg-[#0B1122] px-2 py-1 text-right font-mono text-xs text-[#F8F9FA] tabular-nums focus:border-[#D4AF6A]/55 focus:outline-none"
              />
              <span className="font-mono text-[#D4AF6A]">%</span>
            </div>
          </div>
          <input
            id="milestone-progress-range"
            type="range"
            min={0}
            max={100}
            step={5}
            disabled={isSubmitting}
            value={completionProgress}
            onChange={(e) => setCompletionProgress(Number(e.target.value))}
            className="w-full accent-[#D4AF6A]"
          />
          <p className="mt-1 text-[11px] text-[#8F99AA]">
            Set independently (0–100%). Task status changes will not overwrite this value.
          </p>
        </div>

        <label className="flex cursor-pointer items-center justify-between rounded-lg border border-white/[0.08] bg-[#070B16] px-4 py-3">
          <div>
            <span className="block text-sm font-medium text-[#F8F9FA]">Client-visible milestone</span>
            <span className="block text-xs text-[#94A3B8]">
              {isPersistedMode
                ? 'Controls whether this checkpoint appears in the live client portal'
                : 'Mark whether this checkpoint is intended for client portal visibility later'}
            </span>
          </div>
          <input
            type="checkbox"
            checked={clientVisible}
            disabled={isSubmitting}
            onChange={(e) => setClientVisible(e.target.checked)}
            className="h-4 w-4 accent-[#D4AF6A]"
          />
        </label>

        {displayError && (
          <p role="alert" className="text-xs font-medium text-rose-200">
            {displayError}
          </p>
        )}

        <div className="flex flex-col-reverse gap-3 border-t border-white/[0.08] pt-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            {editingMilestone && onDelete && (
              confirmDelete ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => onDelete(editingMilestone.id)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-rose-600/90 px-3 text-xs font-medium text-[#F8F9FA] transition-colors hover:bg-rose-600 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Confirm Delete</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="text-xs text-[#94A3B8] hover:text-[#F8F9FA] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 text-xs font-medium text-rose-200 transition-colors hover:bg-[#F4DFDF] cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Delete</span>
                </button>
              )
            )}
          </div>

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-white/[0.14] bg-[#0B1122] px-4 text-xs font-medium text-[#F8F9FA] transition-colors hover:bg-white/[0.06] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#D4AF6A] px-5 text-xs font-medium text-[#070B16] transition-colors hover:bg-[#E0BF7E] disabled:opacity-60 cursor-pointer"
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Calendar className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{editingMilestone ? 'Save Milestone' : 'Create Milestone'}</span>
            </button>
          </div>
        </div>
      </form>
    </ModalWrapper>
  );
};

/* ============================================================================
   TASK MODAL (CREATE / EDIT + DEMO OR PERSISTED COMMENTS CRUD)
   ============================================================================ */
interface TaskModalProps {
  isOpen: boolean;
  editingTask: ProjectTask | null;
  defaultStatus?: TaskColumnStatus;
  milestones: ProjectMilestone[];
  teamMembers: TeamMember[];
  allowUnassigned?: boolean;
  isPersistedMode?: boolean;
  isTeamMember?: boolean;
  currentUserId?: string | null;
  isSubmitting?: boolean;
  errorMessage?: string | null;
  onClose: () => void;
  onSaveTask: (
    payload: {
      title: string;
      description: string;
      assigneeId: string;
      priority: TaskPriority;
      dueDate: string;
      status: TaskColumnStatus;
      milestoneId?: string;
    },
    existingTaskId?: string
  ) => void;
  onDeleteTask?: (taskId: string) => void;
  onAddComment: (taskId: string, commentText: string) => void;
  persistedComments?: PersistedTaskComment[];
  commentsLoading?: boolean;
  commentsError?: string | null;
  onAddPersistedComment?: (taskId: string, commentText: string) => Promise<void> | void;
  onUpdatePersistedComment?: (commentId: string, body: string) => Promise<void> | void;
  onDeletePersistedComment?: (commentId: string) => Promise<void> | void;
}

export const TaskModal: React.FC<TaskModalProps> = ({
  isOpen,
  editingTask,
  defaultStatus = 'To Do',
  milestones,
  teamMembers,
  allowUnassigned = false,
  isPersistedMode = false,
  isTeamMember = false,
  currentUserId = null,
  isSubmitting = false,
  errorMessage = null,
  onClose,
  onSaveTask,
  onDeleteTask,
  onAddComment,
  persistedComments,
  commentsLoading = false,
  commentsError = null,
  onAddPersistedComment,
  onUpdatePersistedComment,
  onDeletePersistedComment,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assigneeId, setAssigneeId] = useState(allowUnassigned ? '' : teamMembers[0]?.id ?? '');
  const [priority, setPriority] = useState<TaskPriority>('Medium');
  const [dueDate, setDueDate] = useState('');
  const [status, setStatus] = useState<TaskColumnStatus>(defaultStatus);
  const [milestoneId, setMilestoneId] = useState('');
  const [commentText, setCommentText] = useState('');
  const [commentBusy, setCommentBusy] = useState(false);
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingCommentBody, setEditingCommentBody] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canEditTaskFields =
    !isPersistedMode ||
    !isTeamMember ||
    !editingTask ||
    Boolean(currentUserId && editingTask.assigneeId === currentUserId);

  useEffect(() => {
    if (!isOpen) return;
    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description);
      setAssigneeId(editingTask.assigneeId);
      setPriority(editingTask.priority);
      setDueDate(editingTask.dueDate);
      setStatus(editingTask.status);
      setMilestoneId(editingTask.milestoneId ?? '');
    } else {
      setTitle('');
      setDescription('');
      setAssigneeId(
        isTeamMember && currentUserId
          ? currentUserId
          : allowUnassigned
            ? ''
            : teamMembers[0]?.id ?? ''
      );
      setPriority('Medium');
      const nextWeek = new Date();
      nextWeek.setDate(nextWeek.getDate() + 7);
      setDueDate(nextWeek.toISOString().slice(0, 10));
      setStatus(defaultStatus);
      setMilestoneId(milestones[0]?.id ?? '');
    }
    setCommentText('');
    setEditingCommentId(null);
    setEditingCommentBody('');
    setConfirmDelete(false);
    setError(null);
  }, [isOpen, editingTask, defaultStatus, milestones, teamMembers, allowUnassigned, isTeamMember, currentUserId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEditTaskFields) return;
    if (!title.trim()) {
      setError('Task title is required.');
      return;
    }
    onSaveTask(
      {
        title: title.trim(),
        description: description.trim(),
        assigneeId,
        priority,
        dueDate,
        status,
        milestoneId: milestoneId || undefined,
      },
      editingTask?.id
    );
  };

  const handlePostComment = async () => {
    if (!editingTask || !commentText.trim()) return;
    if (isPersistedMode && onAddPersistedComment) {
      setCommentBusy(true);
      await onAddPersistedComment(editingTask.id, commentText.trim());
      setCommentBusy(false);
      setCommentText('');
      return;
    }
    onAddComment(editingTask.id, commentText.trim());
    setCommentText('');
  };

  const handleSaveEditedComment = async (commentId: string) => {
    if (!onUpdatePersistedComment || !editingCommentBody.trim()) return;
    setCommentBusy(true);
    await onUpdatePersistedComment(commentId, editingCommentBody.trim());
    setCommentBusy(false);
    setEditingCommentId(null);
    setEditingCommentBody('');
  };

  const displayError = error || errorMessage;
  const commentCount = isPersistedMode
    ? persistedComments?.length ?? 0
    : editingTask?.comments.length ?? 0;

  return (
    <ModalWrapper
      isOpen={isOpen}
      titleId="task-modal-title"
      eyebrow={editingTask ? 'Task Details & Comments' : 'New Delivery Task'}
      title={editingTask ? (canEditTaskFields ? 'Edit Task' : 'View Task & Comments') : 'Create Task'}
      onClose={onClose}
    >
      {isPersistedMode && isTeamMember && editingTask && !canEditTaskFields && (
        <div className="mb-4 rounded-lg border border-amber-400/35 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200">
          You can view and comment on this task, though only the assigned team member or a manager
          can edit task fields.
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div>
          <label htmlFor="task-title-input" className="mb-1.5 block text-xs font-medium text-[#F8F9FA]">
            Task title <span className="text-rose-200">*</span>
          </label>
          <input
            id="task-title-input"
            type="text"
            value={title}
            disabled={isSubmitting || !canEditTaskFields}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError(null);
            }}
            placeholder="e.g. Build mobile class schedule filter drawer"
            className={`${inputCls} min-h-[42px]`}
          />
        </div>

        <div>
          <label
            htmlFor="task-description-input"
            className="mb-1.5 block text-xs font-medium text-[#F8F9FA]"
          >
            Description
          </label>
          <textarea
            id="task-description-input"
            rows={3}
            value={description}
            disabled={isSubmitting || !canEditTaskFields}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Acceptance criteria, edge cases, or implementation notes..."
            className={`${inputCls} resize-y leading-relaxed`}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="task-assignee-select"
              className="mb-1.5 block text-xs font-medium text-[#F8F9FA]"
            >
              Assignee {isPersistedMode && isTeamMember && <span className="text-[#8F99AA]">(Locked)</span>}
            </label>
            <select
              id="task-assignee-select"
              value={assigneeId}
              disabled={isSubmitting || !canEditTaskFields || (isPersistedMode && isTeamMember)}
              onChange={(e) => setAssigneeId(e.target.value)}
              className={`${inputCls} min-h-[42px]`}
            >
              {allowUnassigned && <option value="">Unassigned</option>}
              {teamMembers.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name} ({member.role})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="task-priority-select"
              className="mb-1.5 block text-xs font-medium text-[#F8F9FA]"
            >
              Priority
            </label>
            <select
              id="task-priority-select"
              value={priority}
              disabled={isSubmitting || !canEditTaskFields}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
              className={`${inputCls} min-h-[42px]`}
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="task-status-select"
              className="mb-1.5 block text-xs font-medium text-[#F8F9FA]"
            >
              Status
            </label>
            <select
              id="task-status-select"
              value={status}
              disabled={isSubmitting || !canEditTaskFields}
              onChange={(e) => setStatus(e.target.value as TaskColumnStatus)}
              className={`${inputCls} min-h-[42px]`}
            >
              {TASK_COLUMNS.map((col) => (
                <option key={col} value={col}>
                  {col}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="task-due-date-input"
              className="mb-1.5 block text-xs font-medium text-[#F8F9FA]"
            >
              Due date
            </label>
            <input
              id="task-due-date-input"
              type="date"
              value={dueDate}
              disabled={isSubmitting || !canEditTaskFields}
              onChange={(e) => setDueDate(e.target.value)}
              className={`${inputCls} min-h-[42px]`}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="task-milestone-select"
            className="mb-1.5 block text-xs font-medium text-[#F8F9FA]"
          >
            Milestone
          </label>
          <select
            id="task-milestone-select"
            value={milestoneId}
            disabled={isSubmitting || !canEditTaskFields}
            onChange={(e) => setMilestoneId(e.target.value)}
            className={`${inputCls} min-h-[42px]`}
          >
            <option value="">Unlinked / General</option>
            {milestones.map((ms) => (
              <option key={ms.id} value={ms.id}>
                {ms.title}
              </option>
            ))}
          </select>
        </div>

        {displayError && (
          <p role="alert" className="text-xs font-medium text-rose-200">
            {displayError}
          </p>
        )}

        <div className="flex flex-col-reverse gap-3 border-t border-white/[0.08] pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            {editingTask && onDeleteTask && !(isPersistedMode && isTeamMember) && (
              confirmDelete ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => onDeleteTask(editingTask.id)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-rose-600/90 px-3 text-xs font-medium text-[#F8F9FA] transition-colors hover:bg-rose-600 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Confirm Delete</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="text-xs text-[#94A3B8] hover:text-[#F8F9FA] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 text-xs font-medium text-rose-200 transition-colors hover:bg-[#F4DFDF] cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Delete</span>
                </button>
              )
            )}
          </div>

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-white/[0.14] bg-[#0B1122] px-4 text-xs font-medium text-[#F8F9FA] transition-colors hover:bg-white/[0.06] cursor-pointer"
            >
              {canEditTaskFields ? 'Cancel' : 'Close'}
            </button>
            {canEditTaskFields && (
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#D4AF6A] px-5 text-xs font-medium text-[#070B16] transition-colors hover:bg-[#E0BF7E] disabled:opacity-60 cursor-pointer"
              >
                {isSubmitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Save className="h-4 w-4" aria-hidden="true" />
                )}
                <span>{editingTask ? 'Save Task Changes' : 'Create Task'}</span>
              </button>
            )}
          </div>
        </div>
      </form>

      {/* Comments Section (Available when editing an existing task) */}
      {editingTask && (
        <div className="mt-6 border-t border-white/[0.08] pt-5">
          <h3 className="font-editorial text-sm font-semibold text-[#F8F9FA]">
            Task Comments ({commentCount})
          </h3>

          {isPersistedMode ? (
            <div className="mt-3">
              {commentsLoading ? (
                <div className="flex items-center gap-2 py-3 text-xs text-[#94A3B8]">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#D4AF6A]" aria-hidden="true" />
                  <span>Loading comments…</span>
                </div>
              ) : commentsError ? (
                <p role="alert" className="text-xs font-medium text-rose-200">
                  {commentsError}
                </p>
              ) : !persistedComments || persistedComments.length === 0 ? (
                <p className="text-xs text-[#8F99AA]">No comments yet.</p>
              ) : (
                <ul className="space-y-2.5">
                  {persistedComments.map((comment) => {
                    const isAuthor = Boolean(currentUserId && comment.authorId === currentUserId);
                    const canDelete = isAuthor || !isTeamMember;
                    const isEditing = editingCommentId === comment.id;

                    return (
                      <li
                        key={comment.id}
                        className="rounded-lg border border-white/[0.08] bg-[#070B16] p-3 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="truncate font-semibold text-[#F8F9FA]">
                              {comment.authorName}
                            </span>
                            <span className="font-mono text-[10px] text-[#8F99AA] tabular-nums">
                              {new Date(comment.createdAt).toLocaleString(undefined, {
                                dateStyle: 'short',
                                timeStyle: 'short',
                              })}
                            </span>
                          </div>
                          {!isEditing && (isAuthor || canDelete) && (
                            <div className="flex items-center gap-1 shrink-0">
                              {isAuthor && onUpdatePersistedComment && (
                                <button
                                  type="button"
                                  aria-label="Edit comment"
                                  onClick={() => {
                                    setEditingCommentId(comment.id);
                                    setEditingCommentBody(comment.body);
                                  }}
                                  className="rounded p-1 text-[#94A3B8] hover:bg-white/[0.08] hover:text-[#F8F9FA] cursor-pointer"
                                >
                                  <Pencil className="h-3 w-3" aria-hidden="true" />
                                </button>
                              )}
                              {canDelete && onDeletePersistedComment && (
                                <button
                                  type="button"
                                  disabled={commentBusy}
                                  aria-label="Delete comment"
                                  onClick={() => void onDeletePersistedComment(comment.id)}
                                  className="rounded p-1 text-[#94A3B8] hover:bg-rose-500/10 hover:text-rose-200 cursor-pointer"
                                >
                                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                                </button>
                              )}
                            </div>
                          )}
                        </div>

                        {isEditing ? (
                          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                            <input
                              type="text"
                              value={editingCommentBody}
                              onChange={(e) => setEditingCommentBody(e.target.value)}
                              className={`${inputCls} min-h-[36px] flex-1 text-xs`}
                            />
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={commentBusy || !editingCommentBody.trim()}
                                onClick={() => void handleSaveEditedComment(comment.id)}
                                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-[#D4AF6A] px-2.5 text-xs font-medium text-[#070B16] hover:bg-[#E0BF7E] disabled:opacity-50 cursor-pointer"
                              >
                                <Check className="h-3 w-3" aria-hidden="true" />
                                <span>Save</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingCommentId(null)}
                                className="inline-flex min-h-[36px] items-center rounded-lg border border-white/[0.14] bg-[#0B1122] px-2 text-xs text-[#CBD5E1] hover:bg-white/[0.06] cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <p className="mt-1 whitespace-pre-wrap text-[#CBD5E1]">{comment.body}</p>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          ) : editingTask.comments.length > 0 ? (
            <ul className="mt-3 space-y-2.5">
              {editingTask.comments.map((comment) => (
                <li
                  key={comment.id}
                  className="rounded-lg border border-white/[0.08] bg-[#070B16] p-3 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#F8F9FA]">{comment.author}</span>
                    <span className="font-mono text-[#8F99AA] tabular-nums">{comment.createdAt}</span>
                  </div>
                  <p className="mt-1 text-[#CBD5E1]">{comment.text}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-xs text-[#8F99AA]">No comments yet.</p>
          )}

          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={commentText}
              disabled={commentBusy}
              onChange={(e) => setCommentText(e.target.value)}
              aria-label="Add task comment"
              placeholder={
                isPersistedMode ? 'Write a team comment...' : 'Write a session comment...'
              }
              className={`${inputCls} min-h-[40px] flex-1`}
            />
            <button
              type="button"
              onClick={() => void handlePostComment()}
              disabled={commentBusy || !commentText.trim()}
              className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[#D4AF6A]/30 bg-[#D4AF6A]/10 px-4 text-xs font-medium text-[#D4AF6A] transition-colors hover:bg-[#DFE7EF] disabled:opacity-45 cursor-pointer"
            >
              {commentBusy ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>Add Comment</span>
            </button>
          </div>
        </div>
      )}
    </ModalWrapper>
  );
};
