import React, { useEffect, useState } from 'react';
import { Calendar, MessageSquarePlus, Save, X } from 'lucide-react';
import {
  MilestoneStatus,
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
        className="fixed inset-0 bg-[#04070F]/85 backdrop-blur-sm"
      />
      <div className="relative z-10 max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#E8D5B5]/22 bg-[#0B1122] shadow-[0_32px_90px_-20px_rgba(0,0,0,0.9)]">
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-white/[0.08] bg-[#0B1122] px-6 py-5">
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

const inputCls =
  'w-full rounded-xl border border-white/12 bg-[#070B16]/85 px-4 py-2.5 text-sm text-[#F8F3EA] placeholder:text-[#66748F] focus:border-[#D4AF6A]/65 focus:outline-none focus:ring-1 focus:ring-[#D4AF6A]/30';

/* ============================================================================
   MILESTONE MODAL (CREATE / EDIT)
   ============================================================================ */
interface MilestoneModalProps {
  isOpen: boolean;
  editingMilestone: ProjectMilestone | null;
  onClose: () => void;
  onSave: (payload: Omit<ProjectMilestone, 'id'>, existingId?: string) => void;
}

export const MilestoneModal: React.FC<MilestoneModalProps> = ({
  isOpen,
  editingMilestone,
  onClose,
  onSave,
}) => {
  const [title, setTitle] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [status, setStatus] = useState<MilestoneStatus>('Planned');
  const [clientVisible, setClientVisible] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (editingMilestone) {
      setTitle(editingMilestone.title);
      setTargetDate(editingMilestone.targetDate);
      setStatus(editingMilestone.status);
      setClientVisible(editingMilestone.clientVisible);
    } else {
      setTitle('');
      setTargetDate(new Date().toISOString().slice(0, 10));
      setStatus('Planned');
      setClientVisible(true);
    }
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
        targetDate,
        status,
        clientVisible,
      },
      editingMilestone?.id
    );
  };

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
            className="mb-2 block text-xs font-medium text-[#E5DEC9]"
          >
            Milestone title <span className="text-[#D4AF6A]">*</span>
          </label>
          <input
            id="milestone-title-input"
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError(null);
            }}
            placeholder="e.g. Phase 02: Booking Calendar Sign-Off"
            className={`${inputCls} min-h-[44px]`}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="milestone-date-input"
              className="mb-2 block text-xs font-medium text-[#E5DEC9]"
            >
              Target date <span className="text-[#D4AF6A]">*</span>
            </label>
            <div className="relative">
              <input
                id="milestone-date-input"
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className={`${inputCls} min-h-[44px]`}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="milestone-status-select"
              className="mb-2 block text-xs font-medium text-[#E5DEC9]"
            >
              Status
            </label>
            <select
              id="milestone-status-select"
              value={status}
              onChange={(e) => setStatus(e.target.value as MilestoneStatus)}
              className={`${inputCls} min-h-[44px]`}
            >
              <option value="Planned">Planned</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
              <option value="Delayed">Delayed</option>
            </select>
          </div>
        </div>

        <label className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-[#070B16]/70 px-4 py-3">
          <div>
            <span className="block text-sm font-medium text-[#F8F3EA]">Client-visible milestone</span>
            <span className="block text-xs text-[#8E9BB3]">
              Mark whether this checkpoint is intended for client portal visibility later
            </span>
          </div>
          <input
            type="checkbox"
            checked={clientVisible}
            onChange={(e) => setClientVisible(e.target.checked)}
            className="h-4 w-4 accent-[#D4AF6A]"
          />
        </label>

        {error && (
          <p role="alert" className="text-xs text-rose-300">
            {error}
          </p>
        )}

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
            <Calendar className="h-4 w-4" aria-hidden="true" />
            <span>{editingMilestone ? 'Save Milestone' : 'Create Milestone'}</span>
          </button>
        </div>
      </form>
    </ModalWrapper>
  );
};

/* ============================================================================
   TASK MODAL (CREATE / EDIT + COMMENTS)
   ============================================================================ */
interface TaskModalProps {
  isOpen: boolean;
  editingTask: ProjectTask | null;
  defaultStatus?: TaskColumnStatus;
  milestones: ProjectMilestone[];
  teamMembers: TeamMember[];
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
  onAddComment: (taskId: string, commentText: string) => void;
}

export const TaskModal: React.FC<TaskModalProps> = ({
  isOpen,
  editingTask,
  defaultStatus = 'To Do',
  milestones,
  teamMembers,
  onClose,
  onSaveTask,
  onAddComment,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assigneeId, setAssigneeId] = useState(teamMembers[0]?.id ?? '');
  const [priority, setPriority] = useState<TaskPriority>('Medium');
  const [dueDate, setDueDate] = useState('');
  const [status, setStatus] = useState<TaskColumnStatus>(defaultStatus);
  const [milestoneId, setMilestoneId] = useState('');
  const [commentText, setCommentText] = useState('');
  const [error, setError] = useState<string | null>(null);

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
      setAssigneeId(teamMembers[0]?.id ?? '');
      setPriority('Medium');
      const nextWeek = new Date();
      nextWeek.setDate(nextWeek.getDate() + 7);
      setDueDate(nextWeek.toISOString().slice(0, 10));
      setStatus(defaultStatus);
      setMilestoneId(milestones[0]?.id ?? '');
    }
    setCommentText('');
    setError(null);
  }, [isOpen, editingTask, defaultStatus, milestones, teamMembers]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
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

  const handlePostComment = () => {
    if (!editingTask || !commentText.trim()) return;
    onAddComment(editingTask.id, commentText.trim());
    setCommentText('');
  };

  return (
    <ModalWrapper
      isOpen={isOpen}
      titleId="task-modal-title"
      eyebrow={editingTask ? 'Task Details & Comments' : 'New Delivery Task'}
      title={editingTask ? 'Edit Task' : 'Create Task'}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div>
          <label htmlFor="task-title-input" className="mb-2 block text-xs font-medium text-[#E5DEC9]">
            Task title <span className="text-[#D4AF6A]">*</span>
          </label>
          <input
            id="task-title-input"
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError(null);
            }}
            placeholder="e.g. Build mobile class schedule filter drawer"
            className={`${inputCls} min-h-[44px]`}
          />
        </div>

        <div>
          <label
            htmlFor="task-description-input"
            className="mb-2 block text-xs font-medium text-[#E5DEC9]"
          >
            Description
          </label>
          <textarea
            id="task-description-input"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Acceptance criteria, edge cases, or implementation notes..."
            className={`${inputCls} resize-y leading-relaxed`}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="task-assignee-select"
              className="mb-2 block text-xs font-medium text-[#E5DEC9]"
            >
              Assignee
            </label>
            <select
              id="task-assignee-select"
              value={assigneeId}
              onChange={(e) => setAssigneeId(e.target.value)}
              className={`${inputCls} min-h-[44px]`}
            >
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
              className="mb-2 block text-xs font-medium text-[#E5DEC9]"
            >
              Priority
            </label>
            <select
              id="task-priority-select"
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
              className={`${inputCls} min-h-[44px]`}
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="task-status-select"
              className="mb-2 block text-xs font-medium text-[#E5DEC9]"
            >
              Status
            </label>
            <select
              id="task-status-select"
              value={status}
              onChange={(e) => setStatus(e.target.value as TaskColumnStatus)}
              className={`${inputCls} min-h-[44px]`}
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
              className="mb-2 block text-xs font-medium text-[#E5DEC9]"
            >
              Due date
            </label>
            <input
              id="task-due-date-input"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className={`${inputCls} min-h-[44px]`}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="task-milestone-select"
            className="mb-2 block text-xs font-medium text-[#E5DEC9]"
          >
            Milestone
          </label>
          <select
            id="task-milestone-select"
            value={milestoneId}
            onChange={(e) => setMilestoneId(e.target.value)}
            className={`${inputCls} min-h-[44px]`}
          >
            <option value="">Unlinked / General</option>
            {milestones.map((ms) => (
              <option key={ms.id} value={ms.id}>
                {ms.title}
              </option>
            ))}
          </select>
        </div>

        {error && (
          <p role="alert" className="text-xs text-rose-300">
            {error}
          </p>
        )}

        <div className="flex flex-col-reverse gap-3 border-t border-white/[0.08] pt-4 sm:flex-row sm:justify-end">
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
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>{editingTask ? 'Save Task Changes' : 'Create Task'}</span>
          </button>
        </div>
      </form>

      {/* Comments Section (Available when editing an existing task) */}
      {editingTask && (
        <div className="mt-6 border-t border-white/[0.08] pt-5">
          <h3 className="font-display text-sm font-medium text-[#F8F3EA]">
            Task Comments ({editingTask.comments.length})
          </h3>

          {editingTask.comments.length > 0 ? (
            <ul className="mt-3 space-y-2.5">
              {editingTask.comments.map((comment) => (
                <li
                  key={comment.id}
                  className="rounded-xl border border-white/[0.07] bg-[#070B16]/70 p-3 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-[#EADBC2]">{comment.author}</span>
                    <span className="font-mono text-[#7F8CA6]">{comment.createdAt}</span>
                  </div>
                  <p className="mt-1 text-[#C6D1E4]">{comment.text}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-xs text-[#7F8CA6]">No comments yet.</p>
          )}

          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              aria-label="Add task comment"
              placeholder="Write a session comment..."
              className={`${inputCls} min-h-[42px] flex-1`}
            />
            <button
              type="button"
              onClick={handlePostComment}
              disabled={!commentText.trim()}
              className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#D4AF6A]/45 bg-[#0F172D] px-4 text-xs font-medium text-[#EADBC2] hover:border-[#D4AF6A] disabled:opacity-45"
            >
              <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add Comment</span>
            </button>
          </div>
        </div>
      )}
    </ModalWrapper>
  );
};
