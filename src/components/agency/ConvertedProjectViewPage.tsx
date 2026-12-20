import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  FolderOpen,
  History,
  Loader2,
  Lock,
  MessageCircleQuestion,
  MessageSquare,
  Newspaper,
  Pencil,
  Plus,
  RefreshCw,
  Send,
  Sparkles,
  Trash2,
  User,
  X,
} from 'lucide-react';
import {
  createAgencyProjectComment,
  createProjectClarification,
  createProjectMilestone,
  createProjectTask,
  createProjectUpdate,
  createTaskComment,
  deleteAgencyProjectComment,
  deleteProjectClarification,
  deleteProjectMilestone,
  deleteProjectTask,
  deleteProjectUpdate,
  deleteTaskComment,
  fetchAgencyProjectDetail,
  fetchTaskComments,
  updateAgencyProject,
  updateProjectMilestone,
  updateProjectTask,
  updateProjectUpdate,
  updateTaskComment,
} from '../../services/projects';
import {
  MilestoneStatus,
  PersistedProjectDetail,
  PersistedProjectMilestone,
  PersistedProjectTask,
  PersistedProjectUpdate,
  PersistedTaskComment,
  ProjectHealth,
  ProjectMilestone,
  ProjectTask,
  TASK_COLUMNS,
  TaskColumnStatus,
  TaskPriority,
  TeamMember,
} from '../../types/agencyWorkspace';
import { AgencyLayout } from './AgencyLayout';
import {
  MilestoneStatusBadge,
  ProjectHealthBadge,
  TaskPriorityBadge,
} from './AgencyStatusBadges';
import { ProjectFilesPanel } from './ProjectFilesPanel';
import { MilestoneModal, ProjectEditModal, TaskModal } from './ProjectWorkspaceModals';

interface ConvertedProjectViewPageProps {
  projectId: string;
  openRequestsCount: number;
  onNavigate: (path: string) => void;
}

const inputCls =
  'w-full rounded-lg border border-white/[0.14] bg-[#0B1122] px-3.5 py-2 text-xs text-[#F8F9FA] placeholder:text-[#667085] transition-colors focus:border-[#D4AF6A]/55 focus:outline-none focus:ring-2 focus:ring-[#D4AF6A]/25 disabled:bg-[#0E1529] disabled:text-[#8F99AA] disabled:opacity-75';

function formatDateTime(iso: string | null): string {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return iso;
  }
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'TM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export const ConvertedProjectViewPage: React.FC<ConvertedProjectViewPageProps> = ({
  projectId,
  openRequestsCount,
  onNavigate,
}) => {
  const [state, setState] = useState<'loading' | 'loaded' | 'not-found' | 'error'>('loading');
  const [project, setProject] = useState<PersistedProjectDetail | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [actionFeedback, setActionFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Project edit modal
  const [editProjectOpen, setEditProjectOpen] = useState(false);
  const [projectModalSubmitting, setProjectModalSubmitting] = useState(false);
  const [projectModalError, setProjectModalError] = useState<string | null>(null);

  // Milestone modal
  const [milestoneModalOpen, setMilestoneModalOpen] = useState(false);
  const [editingMilestone, setEditingMilestone] = useState<ProjectMilestone | null>(null);
  const [milestoneSubmitting, setMilestoneSubmitting] = useState(false);
  const [milestoneError, setMilestoneError] = useState<string | null>(null);

  // Task modal & comments
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<PersistedProjectTask | null>(null);
  const [taskDefaultStatus, setTaskDefaultStatus] = useState<TaskColumnStatus>('To Do');
  const [taskSubmitting, setTaskSubmitting] = useState(false);
  const [taskError, setTaskError] = useState<string | null>(null);
  const [taskComments, setTaskComments] = useState<PersistedTaskComment[]>([]);
  const [taskCommentsLoading, setTaskCommentsLoading] = useState(false);
  const [taskCommentsError, setTaskCommentsError] = useState<string | null>(null);

  // Task board filters
  const [assigneeFilter, setAssigneeFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState<'All' | TaskPriority>('All');
  const [milestoneFilter, setMilestoneFilter] = useState('All');

  // Updates composer
  const [editingUpdateId, setEditingUpdateId] = useState<string | null>(null);
  const [updateTitle, setUpdateTitle] = useState('');
  const [updateMessage, setUpdateMessage] = useState('');
  const [updateBusy, setUpdateBusy] = useState(false);
  const [confirmDeleteUpdateId, setConfirmDeleteUpdateId] = useState<string | null>(null);

  // Project comments
  const [commentBody, setCommentBody] = useState('');
  const [commentClientVisible, setCommentClientVisible] = useState(false);
  const [commentBusy, setCommentBusy] = useState(false);
  const [confirmDeleteCommentId, setConfirmDeleteCommentId] = useState<string | null>(null);

  // Clarifications composer
  const [clarificationQuestion, setClarificationQuestion] = useState('');
  const [clarificationBusy, setClarificationBusy] = useState(false);
  const [confirmDeleteClarId, setConfirmDeleteClarId] = useState<string | null>(null);

  const [busyInlineId, setBusyInlineId] = useState<string | null>(null);

  const loadProject = useCallback(
    async (silent = false) => {
      if (!silent) {
        setState('loading');
        setErrorMessage(null);
      }

      const res = await fetchAgencyProjectDetail(projectId);
      if (res.error) {
        if (!silent) {
          setProject(null);
          setErrorMessage(res.error);
          setState('error');
        } else {
          setActionFeedback({ type: 'error', message: res.error });
        }
        return;
      }

      if (res.notFound || !res.project) {
        setProject(null);
        setState('not-found');
        return;
      }

      setProject(res.project);
      setState('loaded');
    },
    [projectId]
  );

  useEffect(() => {
    void loadProject(false);
  }, [loadProject]);

  const callerRole = project?.callerRole ?? null;
  const callerUserId = project?.callerUserId ?? null;
  const isManager = callerRole === 'agency_admin' || callerRole === 'project_manager';
  const isTeamMember = callerRole === 'team_member';

  const todayIso = new Date().toISOString().slice(0, 10);

  const teamMembersForModals: TeamMember[] = useMemo(
    () =>
      (project?.agencyMembers ?? []).map((m) => ({
        id: m.userId,
        name: m.fullName,
        role: m.title || m.role.replace('_', ' '),
        initials: getInitials(m.fullName),
        email: m.email,
      })),
    [project?.agencyMembers]
  );

  const memberNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const m of project?.agencyMembers ?? []) {
      map.set(m.userId, m.fullName);
    }
    return map;
  }, [project?.agencyMembers]);

  const milestoneNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const ms of project?.milestones ?? []) {
      map.set(ms.id, ms.title);
    }
    return map;
  }, [project?.milestones]);

  const modalMilestones: ProjectMilestone[] = useMemo(
    () =>
      (project?.milestones ?? []).map((m) => ({
        id: m.id,
        title: m.title,
        description: m.description,
        targetDate: m.targetDate,
        status: m.status,
        completionProgress: m.completionProgress,
        clientVisible: m.clientVisible,
      })),
    [project?.milestones]
  );

  const modalEditingTask: ProjectTask | null = useMemo(() => {
    if (!editingTask) return null;
    return {
      id: editingTask.id,
      projectId: editingTask.projectId,
      title: editingTask.title,
      description: editingTask.description,
      assigneeId: editingTask.assigneeId ?? '',
      priority: editingTask.priority,
      dueDate: editingTask.dueDate ?? '',
      status: editingTask.status,
      milestoneId: editingTask.milestoneId ?? undefined,
      comments: [],
    };
  }, [editingTask]);

  const overallMilestoneProgress = useMemo(() => {
    const list = project?.milestones ?? [];
    if (list.length === 0) return 0;
    const sum = list.reduce(
      (acc, ms) => acc + Math.min(100, Math.max(0, ms.completionProgress)),
      0
    );
    return Math.round(sum / list.length);
  }, [project?.milestones]);

  const taskStats = useMemo(() => {
    const tasks = project?.tasks ?? [];
    const done = tasks.filter((t) => t.status === 'Done').length;
    const overdue = tasks.filter(
      (t) => t.status !== 'Done' && Boolean(t.dueDate) && (t.dueDate as string) < todayIso
    ).length;
    return { total: tasks.length, done, overdue };
  }, [project?.tasks, todayIso]);

  const filteredTasks = useMemo(() => {
    const tasks = project?.tasks ?? [];
    return tasks.filter((t) => {
      if (assigneeFilter === 'UNASSIGNED' && t.assigneeId) return false;
      if (
        assigneeFilter !== 'All' &&
        assigneeFilter !== 'UNASSIGNED' &&
        t.assigneeId !== assigneeFilter
      ) {
        return false;
      }
      if (priorityFilter !== 'All' && t.priority !== priorityFilter) return false;
      if (milestoneFilter === 'UNLINKED' && t.milestoneId) return false;
      if (
        milestoneFilter !== 'All' &&
        milestoneFilter !== 'UNLINKED' &&
        t.milestoneId !== milestoneFilter
      ) {
        return false;
      }
      return true;
    });
  }, [project?.tasks, assigneeFilter, priorityFilter, milestoneFilter]);

  const canModifyTask = (task: PersistedProjectTask) =>
    isManager || Boolean(callerUserId && task.assigneeId === callerUserId);

  const callerDisplayName = useMemo(() => {
    if (!callerUserId) return 'You';
    return memberNameById.get(callerUserId) ?? 'You';
  }, [callerUserId, memberNameById]);

  const notify = (type: 'success' | 'error', message: string) => {
    setActionFeedback({ type, message });
  };

  /* ── Project Edit ──────────────────────────────────────────────────────── */
  const handleSaveProjectMeta = async (payload: {
    name: string;
    objective: string;
    currentPhase: string;
    health: ProjectHealth;
    ownerId: string | null;
    startDate: string;
    targetDate: string | null;
  }) => {
    if (!project || !isManager) return;
    setProjectModalSubmitting(true);
    setProjectModalError(null);
    const res = await updateAgencyProject({
      projectId: project.id,
      agencyId: project.agencyId,
      ...payload,
    });
    setProjectModalSubmitting(false);
    if (res.error) {
      setProjectModalError(res.error);
      return;
    }
    setEditProjectOpen(false);
    notify('success', 'Project details updated.');
    await loadProject(true);
  };

  const handleQuickHealthChange = async (nextHealth: ProjectHealth) => {
    if (!project || !isManager || nextHealth === project.health) return;
    setBusyInlineId(`health:${project.id}`);
    const res = await updateAgencyProject({
      projectId: project.id,
      agencyId: project.agencyId,
      health: nextHealth,
    });
    setBusyInlineId(null);
    if (res.error) {
      notify('error', res.error);
      return;
    }
    notify('success', `Project health updated to ${nextHealth}.`);
    await loadProject(true);
  };

  /* ── Milestones CRUD ───────────────────────────────────────────────────── */
  const openCreateMilestone = () => {
    setEditingMilestone(null);
    setMilestoneError(null);
    setMilestoneModalOpen(true);
  };

  const openEditMilestone = (ms: PersistedProjectMilestone) => {
    setEditingMilestone({
      id: ms.id,
      title: ms.title,
      description: ms.description,
      targetDate: ms.targetDate,
      status: ms.status,
      completionProgress: ms.completionProgress,
      clientVisible: ms.clientVisible,
    });
    setMilestoneError(null);
    setMilestoneModalOpen(true);
  };

  const handleSaveMilestone = async (payload: Omit<ProjectMilestone, 'id'>, existingId?: string) => {
    if (!project || !isManager) return;
    setMilestoneSubmitting(true);
    setMilestoneError(null);

    const progress =
      typeof payload.completionProgress === 'number' ? payload.completionProgress : 0;

    const res = existingId
      ? await updateProjectMilestone({
          milestoneId: existingId,
          projectId: project.id,
          agencyId: project.agencyId,
          title: payload.title,
          description: payload.description ?? '',
          targetDate: payload.targetDate,
          status: payload.status,
          completionProgress: progress,
          clientVisible: payload.clientVisible,
        })
      : await createProjectMilestone({
          projectId: project.id,
          agencyId: project.agencyId,
          title: payload.title,
          description: payload.description ?? '',
          targetDate: payload.targetDate,
          status: payload.status,
          completionProgress: progress,
          clientVisible: payload.clientVisible,
          sortOrder: project.milestones.length,
        });

    setMilestoneSubmitting(false);
    if (res.error) {
      setMilestoneError(res.error);
      return;
    }

    setMilestoneModalOpen(false);
    notify('success', existingId ? 'Milestone saved.' : 'Milestone created.');
    await loadProject(true);
  };

  const handleDeleteMilestone = async (milestoneId: string) => {
    if (!project || !isManager) return;
    const ms = project.milestones.find((m) => m.id === milestoneId);
    setMilestoneSubmitting(true);
    setMilestoneError(null);
    const res = await deleteProjectMilestone({
      milestoneId,
      projectId: project.id,
      agencyId: project.agencyId,
      title: ms?.title ?? 'Milestone',
    });
    setMilestoneSubmitting(false);
    if (res.error) {
      setMilestoneError(res.error);
      return;
    }
    setMilestoneModalOpen(false);
    notify('success', 'Milestone deleted. Any linked tasks were unlinked.');
    await loadProject(true);
  };

  const handleInlineMilestoneStatus = async (ms: PersistedProjectMilestone, next: MilestoneStatus) => {
    if (!project || !isManager || next === ms.status) return;
    setBusyInlineId(`ms:${ms.id}`);
    const res = await updateProjectMilestone({
      milestoneId: ms.id,
      projectId: project.id,
      agencyId: project.agencyId,
      status: next,
    });
    setBusyInlineId(null);
    if (res.error) {
      notify('error', res.error);
      return;
    }
    notify('success', `Milestone "${ms.title}" set to ${next}.`);
    await loadProject(true);
  };

  const handleToggleMilestoneVisibility = async (ms: PersistedProjectMilestone) => {
    if (!project || !isManager) return;
    setBusyInlineId(`ms-vis:${ms.id}`);
    const res = await updateProjectMilestone({
      milestoneId: ms.id,
      projectId: project.id,
      agencyId: project.agencyId,
      clientVisible: !ms.clientVisible,
    });
    setBusyInlineId(null);
    if (res.error) {
      notify('error', res.error);
      return;
    }
    notify(
      'success',
      `Milestone "${ms.title}" is now ${!ms.clientVisible ? 'client visible' : 'internal only'}.`
    );
    await loadProject(true);
  };

  /* ── Tasks CRUD & Comments ─────────────────────────────────────────────── */
  const openCreateTask = (defaultStatus: TaskColumnStatus = 'To Do') => {
    setEditingTask(null);
    setTaskDefaultStatus(defaultStatus);
    setTaskError(null);
    setTaskComments([]);
    setTaskCommentsError(null);
    setTaskModalOpen(true);
  };

  const openEditTask = async (task: PersistedProjectTask) => {
    setEditingTask(task);
    setTaskError(null);
    setTaskComments([]);
    setTaskCommentsError(null);
    setTaskModalOpen(true);
    setTaskCommentsLoading(true);
    const res = await fetchTaskComments(task.id, memberNameById);
    setTaskCommentsLoading(false);
    if (res.error) {
      setTaskCommentsError(res.error);
    } else {
      setTaskComments(res.comments);
    }
  };

  const handleSaveTask = async (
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
  ) => {
    if (!project) return;
    setTaskSubmitting(true);
    setTaskError(null);

    const res = existingTaskId
      ? await updateProjectTask({
          taskId: existingTaskId,
          projectId: project.id,
          agencyId: project.agencyId,
          title: payload.title,
          description: payload.description,
          assigneeId: payload.assigneeId || null,
          priority: payload.priority,
          dueDate: payload.dueDate || null,
          status: payload.status,
          milestoneId: payload.milestoneId || null,
          callerRole,
        })
      : await createProjectTask({
          projectId: project.id,
          agencyId: project.agencyId,
          title: payload.title,
          description: payload.description,
          assigneeId: payload.assigneeId || null,
          priority: payload.priority,
          dueDate: payload.dueDate || null,
          status: payload.status,
          milestoneId: payload.milestoneId || null,
          callerRole,
        });

    setTaskSubmitting(false);
    if (res.error) {
      setTaskError(res.error);
      return;
    }

    setTaskModalOpen(false);
    notify('success', existingTaskId ? 'Task updated.' : 'Task created.');
    await loadProject(true);
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!project || !isManager) return;
    const target = project.tasks.find((t) => t.id === taskId);
    setTaskSubmitting(true);
    setTaskError(null);
    const res = await deleteProjectTask({
      taskId,
      projectId: project.id,
      agencyId: project.agencyId,
      title: target?.title ?? 'Task',
    });
    setTaskSubmitting(false);
    if (res.error) {
      setTaskError(res.error);
      return;
    }
    setTaskModalOpen(false);
    notify('success', 'Task deleted.');
    await loadProject(true);
  };

  const handleInlineTaskStatus = async (task: PersistedProjectTask, next: TaskColumnStatus) => {
    if (!project || !canModifyTask(task) || next === task.status) return;
    setBusyInlineId(`task:${task.id}`);
    const res = await updateProjectTask({
      taskId: task.id,
      projectId: project.id,
      agencyId: project.agencyId,
      status: next,
      callerRole,
    });
    setBusyInlineId(null);
    if (res.error) {
      notify('error', res.error);
      return;
    }
    await loadProject(true);
  };

  const handleInlineTaskPriority = async (task: PersistedProjectTask, next: TaskPriority) => {
    if (!project || !canModifyTask(task) || next === task.priority) return;
    setBusyInlineId(`task:${task.id}`);
    const res = await updateProjectTask({
      taskId: task.id,
      projectId: project.id,
      agencyId: project.agencyId,
      priority: next,
      callerRole,
    });
    setBusyInlineId(null);
    if (res.error) {
      notify('error', res.error);
      return;
    }
    await loadProject(true);
  };

  const handleAddPersistedTaskComment = async (taskId: string, body: string) => {
    setTaskCommentsError(null);
    const res = await createTaskComment({
      taskId,
      body,
      authorDisplayName: callerDisplayName,
    });
    if (res.error || !res.comment) {
      setTaskCommentsError(res.error ?? 'Unable to post comment.');
      return;
    }
    setTaskComments((prev) => [...prev, res.comment!]);
    setProject((prev) =>
      prev
        ? {
            ...prev,
            taskCommentCounts: {
              ...prev.taskCommentCounts,
              [taskId]: (prev.taskCommentCounts[taskId] ?? 0) + 1,
            },
          }
        : prev
    );
  };

  const handleUpdatePersistedTaskComment = async (commentId: string, body: string) => {
    setTaskCommentsError(null);
    const res = await updateTaskComment({ commentId, body });
    if (res.error || !res.comment) {
      setTaskCommentsError(res.error ?? 'Unable to update comment.');
      return;
    }
    setTaskComments((prev) =>
      prev.map((c) => (c.id === commentId ? { ...c, body: res.comment!.body, updatedAt: res.comment!.updatedAt } : c))
    );
  };

  const handleDeletePersistedTaskComment = async (commentId: string) => {
    setTaskCommentsError(null);
    const res = await deleteTaskComment(commentId);
    if (res.error) {
      setTaskCommentsError(res.error);
      return;
    }
    setTaskComments((prev) => prev.filter((c) => c.id !== commentId));
    if (editingTask) {
      setProject((prev) =>
        prev
          ? {
              ...prev,
              taskCommentCounts: {
                ...prev.taskCommentCounts,
                [editingTask.id]: Math.max(0, (prev.taskCommentCounts[editingTask.id] ?? 1) - 1),
              },
            }
          : prev
      );
    }
  };

  /* ── Project Updates CRUD ──────────────────────────────────────────────── */
  const resetUpdateComposer = () => {
    setEditingUpdateId(null);
    setUpdateTitle('');
    setUpdateMessage('');
  };

  const handleSaveUpdate = async (publish: boolean) => {
    if (!project || !isManager) return;
    if (!updateTitle.trim() || !updateMessage.trim()) {
      notify('error', 'Please enter both an update title and message.');
      return;
    }
    setUpdateBusy(true);
    const existing = editingUpdateId
      ? project.updates.find((u) => u.id === editingUpdateId)
      : undefined;

    const res = editingUpdateId
      ? await updateProjectUpdate({
          updateId: editingUpdateId,
          projectId: project.id,
          agencyId: project.agencyId,
          title: updateTitle,
          message: updateMessage,
          isPublished: publish,
          existingAuthorName: existing?.authorName,
        })
      : await createProjectUpdate({
          projectId: project.id,
          agencyId: project.agencyId,
          title: updateTitle,
          message: updateMessage,
          isPublished: publish,
          authorDisplayName: callerDisplayName,
        });

    setUpdateBusy(false);
    if (res.error) {
      notify('error', res.error);
      return;
    }

    resetUpdateComposer();
    notify(
      'success',
      publish ? 'Update published to client portal.' : 'Update saved as draft.'
    );
    await loadProject(true);
  };

  const handleToggleUpdatePublished = async (upd: PersistedProjectUpdate) => {
    if (!project || !isManager) return;
    setBusyInlineId(`upd:${upd.id}`);
    const res = await updateProjectUpdate({
      updateId: upd.id,
      projectId: project.id,
      agencyId: project.agencyId,
      isPublished: !upd.isPublished,
      existingAuthorName: upd.authorName,
    });
    setBusyInlineId(null);
    if (res.error) {
      notify('error', res.error);
      return;
    }
    notify(
      'success',
      !upd.isPublished ? 'Update published to client portal.' : 'Update moved back to draft.'
    );
    await loadProject(true);
  };

  const handleDeleteUpdate = async (upd: PersistedProjectUpdate) => {
    if (!project || !isManager) return;
    setBusyInlineId(`upd:${upd.id}`);
    setConfirmDeleteUpdateId(null);
    const res = await deleteProjectUpdate({
      updateId: upd.id,
      projectId: project.id,
      agencyId: project.agencyId,
      title: upd.title,
    });
    setBusyInlineId(null);
    if (res.error) {
      notify('error', res.error);
      return;
    }
    if (editingUpdateId === upd.id) resetUpdateComposer();
    notify('success', 'Project update deleted.');
    await loadProject(true);
  };

  /* ── Project Comments (Internal & Client-Visible) ──────────────────────── */
  const handlePostProjectComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!project || !commentBody.trim()) return;
    setCommentBusy(true);
    const res = await createAgencyProjectComment({
      projectId: project.id,
      agencyId: project.agencyId,
      body: commentBody,
      isClientVisible: isManager ? commentClientVisible : false,
      callerRole,
      authorDisplayName: callerDisplayName,
    });
    setCommentBusy(false);
    if (res.error) {
      notify('error', res.error);
      return;
    }
    setCommentBody('');
    notify(
      'success',
      isManager && commentClientVisible
        ? 'Message shared with client portal.'
        : 'Internal project note added.'
    );
    await loadProject(true);
  };

  const handleDeleteProjectComment = async (commentId: string) => {
    if (!project || !isManager) return;
    setConfirmDeleteCommentId(null);
    setBusyInlineId(`cmt:${commentId}`);
    const res = await deleteAgencyProjectComment({
      commentId,
      projectId: project.id,
      agencyId: project.agencyId,
    });
    setBusyInlineId(null);
    if (res.error) {
      notify('error', res.error);
      return;
    }
    notify('success', 'Comment removed.');
    await loadProject(true);
  };

  /* ── Project Clarifications ────────────────────────────────────────────── */
  const handleAskClarification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!project || !clarificationQuestion.trim()) return;
    setClarificationBusy(true);
    const res = await createProjectClarification({
      projectId: project.id,
      agencyId: project.agencyId,
      question: clarificationQuestion,
      callerRole,
    });
    setClarificationBusy(false);
    if (res.error) {
      notify('error', res.error);
      return;
    }
    setClarificationQuestion('');
    notify('success', 'Clarification question sent to client portal.');
    await loadProject(true);
  };

  const handleDeleteClarification = async (clarificationId: string) => {
    if (!project || !isManager) return;
    setConfirmDeleteClarId(null);
    setBusyInlineId(`clr:${clarificationId}`);
    const res = await deleteProjectClarification({
      clarificationId,
      projectId: project.id,
      agencyId: project.agencyId,
    });
    setBusyInlineId(null);
    if (res.error) {
      notify('error', res.error);
      return;
    }
    notify('success', 'Clarification question deleted.');
    await loadProject(true);
  };

  return (
    <AgencyLayout
      activeSection="projects"
      eyebrow={
        project ? `${project.projectCode} · Live Execution Workspace` : 'Live Execution Workspace'
      }
      title={project ? project.name : 'Project Workspace'}
      subtitle={
        project
          ? `${project.clientName} · ${project.projectType}${
              callerRole ? ` · Role: ${callerRole.replace('_', ' ')}` : ''
            }`
          : 'Loading live Supabase project workspace.'
      }
      openRequestsCount={openRequestsCount}
      onNavigate={onNavigate}
      headerActions={
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('/app/projects')}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-white/[0.14] bg-[#0B1122] px-3.5 text-xs font-medium text-[#F8F9FA] transition-colors hover:bg-white/[0.06] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>All Projects</span>
          </button>

          {project && (
            <a
              href={`/portal/projects/${encodeURIComponent(project.id)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-white/[0.14] bg-[#0B1122] px-3.5 text-xs font-medium text-[#F8F9FA] transition-colors hover:bg-white/[0.06]"
            >
              <ExternalLink className="h-3.5 w-3.5 text-[#D4AF6A]" aria-hidden="true" />
              <span>Client Portal</span>
            </a>
          )}

          {project && isManager && (
            <button
              type="button"
              onClick={() => {
                setProjectModalError(null);
                setEditProjectOpen(true);
              }}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-[#D4AF6A] px-3.5 text-xs font-medium text-[#070B16] transition-colors hover:bg-[#E0BF7E] cursor-pointer"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Edit Project</span>
            </button>
          )}
        </div>
      }
    >
      {state === 'loading' ? (
        <section className="rounded-xl border border-white/[0.08] bg-[#0B1122] px-6 py-16 text-center">
          <Loader2 className="mx-auto h-7 w-7 animate-spin text-[#D4AF6A]" aria-hidden="true" />
          <p className="mt-4 font-editorial text-sm font-medium text-[#F8F9FA]">
            Loading live project execution workspace…
          </p>
        </section>
      ) : state === 'error' ? (
        <section className="rounded-xl border border-rose-400/30 bg-rose-500/10 p-7">
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-rose-400/30 bg-[#0B1122] text-rose-200">
              <AlertCircle className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-editorial text-lg font-semibold text-[#F8F9FA]">
                Unable to load project
              </h2>
              <p className="mt-1.5 text-sm text-rose-200">
                {errorMessage ?? 'An unexpected database error occurred.'}
              </p>
              <button
                type="button"
                onClick={() => void loadProject(false)}
                className="mt-5 inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#D4AF6A] px-4 text-xs font-medium text-[#070B16] hover:bg-[#E0BF7E] cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Retry</span>
              </button>
            </div>
          </div>
        </section>
      ) : state === 'not-found' || !project ? (
        <section className="rounded-xl border border-white/[0.08] bg-[#0B1122] px-6 py-14 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#D4AF6A]/30 bg-[#D4AF6A]/10 text-[#D4AF6A]">
            <FolderOpen className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="font-editorial mt-4 text-2xl font-semibold text-[#F8F9FA]">
            Project not found or inaccessible
          </h2>
          <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-[#94A3B8]">
            No project matching <span className="font-mono text-[#F8F9FA]">{projectId}</span> is
            accessible to your active agency membership.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/app/projects')}
            className="mt-6 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#D4AF6A] px-5 text-xs font-medium text-[#070B16] hover:bg-[#E0BF7E] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Projects</span>
          </button>
        </section>
      ) : (
        <div className="space-y-6">
          {/* Action Feedback Banner */}
          {actionFeedback && (
            <div
              role={actionFeedback.type === 'error' ? 'alert' : 'status'}
              className={`flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-xs ${
                actionFeedback.type === 'error'
                  ? 'border-rose-400/30 bg-rose-500/10 text-rose-200'
                  : 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200'
              }`}
            >
              <span className="flex items-center gap-2">
                {actionFeedback.type === 'error' ? (
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-200" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-200" aria-hidden="true" />
                )}
                <span>{actionFeedback.message}</span>
              </span>
              <button
                type="button"
                onClick={() => setActionFeedback(null)}
                aria-label="Dismiss notification"
                className="opacity-75 hover:opacity-100 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}

          {isTeamMember && (
            <div className="flex items-start gap-3 rounded-xl border border-[#D4AF6A]/30 bg-[#D4AF6A]/10 px-5 py-3.5 text-xs text-[#D4AF6A]">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF6A]" aria-hidden="true" />
              <p className="leading-relaxed">
                <span className="font-semibold">Team member workspace access:</span>{' '}
                You can update tasks assigned to you, create tasks assigned to yourself, add task
                comments, post internal notes, ask project clarifications, and upload internal
                files. Milestone management, client-visible publishing, reassignment, and deletions
                are reserved for Project Managers and Agency Admins.
              </p>
            </div>
          )}

          {/* Overview Card */}
          <section className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-6 sm:p-8">
            <div className="flex flex-col gap-5 border-b border-white/[0.08] pb-6 lg:flex-row lg:items-start lg:justify-between">
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-xs font-medium text-[#D4AF6A]">{project.projectCode}</span>
                  {isManager ? (
                    <select
                      aria-label="Quick update project health"
                      value={project.health}
                      disabled={busyInlineId === `health:${project.id}`}
                      onChange={(e) => void handleQuickHealthChange(e.target.value as ProjectHealth)}
                      className="rounded-lg border border-[#D4AF6A]/30 bg-[#D4AF6A]/10 px-2.5 py-1 text-xs font-medium text-[#D4AF6A] focus:border-[#D4AF6A]/55 focus:outline-none"
                    >
                      <option value="On Track">On Track</option>
                      <option value="At Risk">At Risk</option>
                      <option value="Needs Attention">Needs Attention</option>
                      <option value="Completed">Completed</option>
                    </select>
                  ) : (
                    <ProjectHealthBadge health={project.health} />
                  )}
                  <button
                    type="button"
                    onClick={() => void loadProject(true)}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/[0.14] bg-[#0B1122] px-2.5 py-1 text-[11px] font-medium text-[#CBD5E1] hover:bg-white/[0.06] hover:text-[#F8F9FA] cursor-pointer"
                  >
                    <RefreshCw className="h-3 w-3" aria-hidden="true" />
                    <span>Refresh</span>
                  </button>
                </div>
                <h2 className="font-editorial text-2xl font-semibold tracking-[-0.02em] text-[#F8F9FA] sm:text-3xl">
                  {project.name}
                </h2>
                <p className="max-w-3xl text-sm leading-relaxed text-[#CBD5E1]">
                  {project.objective}
                </p>
              </div>

              <div className="w-full shrink-0 rounded-xl border border-white/[0.08] bg-[#070B16] p-4 lg:w-64">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#94A3B8]">Milestone progress (manual avg)</span>
                  <span className="font-mono font-semibold text-[#F8F9FA] tabular-nums">
                    {overallMilestoneProgress}%
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/[0.1]">
                  <div
                    className="h-full rounded-full bg-[#D4AF6A] transition-all duration-300"
                    style={{ width: `${overallMilestoneProgress}%` }}
                  />
                </div>
                <div className="mt-3 flex items-center justify-between text-[11px] text-[#94A3B8] tabular-nums">
                  <span>
                    Tasks: <strong className="text-[#F8F9FA]">{taskStats.done}</strong>/
                    {taskStats.total} done
                  </span>
                  {taskStats.overdue > 0 ? (
                    <span className="inline-flex items-center gap-1 font-medium text-amber-200">
                      <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                      {taskStats.overdue} overdue
                    </span>
                  ) : (
                    <span className="font-medium text-emerald-200">0 overdue</span>
                  )}
                </div>
              </div>
            </div>

            <dl className="mt-6 grid grid-cols-1 gap-5 text-sm sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <dt className="flex items-center gap-1.5 text-xs text-[#8F99AA]">
                  <User className="h-3.5 w-3.5 text-[#D4AF6A]" aria-hidden="true" />
                  <span>Project Owner</span>
                </dt>
                <dd className="mt-1 font-medium text-[#F8F9FA]">{project.ownerName}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#8F99AA]">Current Phase</dt>
                <dd className="mt-1 font-medium text-[#D4AF6A]">{project.currentPhase}</dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-xs text-[#8F99AA]">
                  <Calendar className="h-3.5 w-3.5 text-[#D4AF6A]" aria-hidden="true" />
                  <span>Start Date</span>
                </dt>
                <dd className="mt-1 font-mono text-[#CBD5E1] tabular-nums">{project.startDate}</dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-xs text-[#8F99AA]">
                  <Calendar className="h-3.5 w-3.5 text-[#D4AF6A]" aria-hidden="true" />
                  <span>Target Date</span>
                </dt>
                <dd className="mt-1 font-mono text-[#CBD5E1] tabular-nums">
                  {project.targetDate ?? 'To be scheduled'}
                </dd>
              </div>
            </dl>

            {(project.sourceRequestId || project.approvedAnalysisId) && (
              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-white/[0.08] pt-5">
                {project.sourceRequestId && (
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate(`/app/requests/${encodeURIComponent(project.sourceRequestId!)}`)
                    }
                    className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-white/[0.14] bg-[#0B1122] px-3.5 text-xs font-medium text-[#F8F9FA] transition-colors hover:bg-white/[0.06] cursor-pointer"
                  >
                    <FileText className="h-3.5 w-3.5 text-[#D4AF6A]" aria-hidden="true" />
                    <span>Origin Brief: {project.sourceRequestReference ?? 'View Request'}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#8F99AA]" aria-hidden="true" />
                  </button>
                )}
                {project.sourceRequestId && (
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate(
                        `/app/brief-analysis/${encodeURIComponent(project.sourceRequestId!)}`
                      )
                    }
                    className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-[#D4AF6A]/30 bg-[#D4AF6A]/10 px-3.5 text-xs font-medium text-[#D4AF6A] transition-colors hover:bg-[#DFE7EF] cursor-pointer"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#D4AF6A]" aria-hidden="true" />
                    <span>
                      Approved AI Analysis
                      {project.approvedAnalysisVersion
                        ? ` (v${project.approvedAnalysisVersion})`
                        : ''}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            )}
          </section>

          {/* Milestones CRUD */}
          <section className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
              <div>
                <h3 className="font-editorial text-lg font-semibold text-[#F8F9FA]">Milestones</h3>
                <p className="mt-0.5 text-xs text-[#8F99AA]">
                  Manually tracked delivery progress (0–100%) — never overwritten automatically by
                  tasks
                </p>
              </div>
              {isManager && (
                <button
                  type="button"
                  onClick={openCreateMilestone}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#D4AF6A] px-4 text-xs font-medium text-[#070B16] hover:bg-[#E0BF7E] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Milestone</span>
                </button>
              )}
            </div>

            {project.milestones.length === 0 ? (
              <p className="mt-5 text-sm text-[#8F99AA]">
                No milestones have been recorded for this project yet.
              </p>
            ) : (
              <ul className="mt-5 space-y-3.5">
                {project.milestones.map((ms) => (
                  <li
                    key={ms.id}
                    className="rounded-lg border border-white/[0.08] bg-[#070B16] p-5"
                  >
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="font-editorial text-base font-semibold text-[#F8F9FA]">
                            {ms.title}
                          </h4>
                          {isManager ? (
                            <button
                              type="button"
                              disabled={busyInlineId === `ms-vis:${ms.id}`}
                              onClick={() => void handleToggleMilestoneVisibility(ms)}
                              className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium cursor-pointer ${
                                ms.clientVisible
                                  ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200 hover:bg-[#E1F0E7]'
                                  : 'border-white/[0.08] bg-[#0B1122] text-[#94A3B8] hover:border-white/[0.14]'
                              }`}
                            >
                              {ms.clientVisible ? (
                                <Eye className="h-3 w-3" aria-hidden="true" />
                              ) : (
                                <EyeOff className="h-3 w-3" aria-hidden="true" />
                              )}
                              <span>{ms.clientVisible ? 'Client visible' : 'Internal only'}</span>
                            </button>
                          ) : (
                            <span
                              className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                                ms.clientVisible
                                  ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200'
                                  : 'border-white/[0.08] bg-[#0B1122] text-[#94A3B8]'
                              }`}
                            >
                              {ms.clientVisible ? (
                                <Eye className="h-3 w-3" aria-hidden="true" />
                              ) : (
                                <EyeOff className="h-3 w-3" aria-hidden="true" />
                              )}
                              <span>{ms.clientVisible ? 'Client visible' : 'Internal only'}</span>
                            </span>
                          )}
                        </div>
                        {ms.description && (
                          <p className="mt-1.5 text-xs leading-relaxed text-[#CBD5E1]">
                            {ms.description}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                        <span className="font-mono text-xs text-[#94A3B8] tabular-nums">
                          Target {ms.targetDate}
                        </span>
                        {isManager ? (
                          <select
                            aria-label={`Status for ${ms.title}`}
                            value={ms.status}
                            disabled={busyInlineId === `ms:${ms.id}`}
                            onChange={(e) =>
                              void handleInlineMilestoneStatus(ms, e.target.value as MilestoneStatus)
                            }
                            className="rounded-lg border border-white/[0.14] bg-[#0B1122] px-2.5 py-1 text-xs text-[#F8F9FA]"
                          >
                            <option value="Planned">Planned</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Completed">Completed</option>
                            <option value="Delayed">Delayed</option>
                          </select>
                        ) : (
                          <MilestoneStatusBadge status={ms.status} />
                        )}
                        {isManager && (
                          <button
                            type="button"
                            onClick={() => openEditMilestone(ms)}
                            className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-white/[0.14] bg-[#0B1122] px-2.5 text-xs font-medium text-[#F8F9FA] hover:bg-white/[0.06] cursor-pointer"
                          >
                            <Pencil className="h-3 w-3" aria-hidden="true" />
                            <span>Edit</span>
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="mt-4">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#8F99AA]">Manual completion progress</span>
                        <span className="font-mono font-medium text-[#D4AF6A] tabular-nums">{ms.completionProgress}%</span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.1]">
                        <div
                          className="h-full rounded-full bg-[#D4AF6A] transition-all duration-300"
                          style={{ width: `${ms.completionProgress}%` }}
                        />
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* 5-Column Kanban Task Board */}
          <section className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-6 sm:p-8">
            <div className="flex flex-col gap-4 border-b border-white/[0.08] pb-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-center gap-2.5">
                <ClipboardList className="h-4 w-4 text-[#D4AF6A]" aria-hidden="true" />
                <div>
                  <h3 className="font-editorial text-lg font-semibold text-[#F8F9FA]">Task Board</h3>
                  <p className="mt-0.5 text-xs text-[#8F99AA]">
                    5-column execution workflow with task comments and role-scoped editing
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <select
                  aria-label="Filter tasks by assignee"
                  value={assigneeFilter}
                  onChange={(e) => setAssigneeFilter(e.target.value)}
                  className="min-h-[36px] rounded-lg border border-white/[0.14] bg-[#0B1122] px-2.5 text-xs text-[#F8F9FA]"
                >
                  <option value="All">All Assignees</option>
                  <option value="UNASSIGNED">Unassigned</option>
                  {project.agencyMembers.map((m) => (
                    <option key={m.userId} value={m.userId}>
                      {m.fullName}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Filter tasks by priority"
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value as 'All' | TaskPriority)}
                  className="min-h-[36px] rounded-lg border border-white/[0.14] bg-[#0B1122] px-2.5 text-xs text-[#F8F9FA]"
                >
                  <option value="All">All Priorities</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>

                <select
                  aria-label="Filter tasks by milestone"
                  value={milestoneFilter}
                  onChange={(e) => setMilestoneFilter(e.target.value)}
                  className="min-h-[36px] rounded-lg border border-white/[0.14] bg-[#0B1122] px-2.5 text-xs text-[#F8F9FA]"
                >
                  <option value="All">All Milestones</option>
                  <option value="UNLINKED">Unlinked</option>
                  {project.milestones.map((ms) => (
                    <option key={ms.id} value={ms.id}>
                      {ms.title}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => openCreateTask('To Do')}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#D4AF6A] px-3.5 text-xs font-medium text-[#070B16] hover:bg-[#E0BF7E] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Task</span>
                </button>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
              {TASK_COLUMNS.map((col) => {
                const colTasks = filteredTasks.filter((t) => t.status === col);
                return (
                  <div
                    key={col}
                    className="flex flex-col rounded-xl border border-white/[0.08] bg-[#0E1529] p-3"
                  >
                    <div className="mb-3 flex items-center justify-between gap-2 border-b border-white/[0.08] pb-2 px-0.5">
                      <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#F8F9FA]">
                        {col}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#D4AF6A] tabular-nums">
                          {colTasks.length}
                        </span>
                        <button
                          type="button"
                          aria-label={`Add task to ${col}`}
                          onClick={() => openCreateTask(col)}
                          className="rounded p-0.5 text-[#94A3B8] hover:bg-[#0B1122] hover:text-[#D4AF6A] cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2.5 flex-1">
                      {colTasks.length === 0 ? (
                        <p className="rounded-lg border border-dashed border-white/[0.14] px-2.5 py-4 text-center text-[11px] text-[#8F99AA]">
                          No tasks
                        </p>
                      ) : (
                        colTasks.map((task) => {
                          const isOverdue =
                            task.status !== 'Done' &&
                            Boolean(task.dueDate) &&
                            (task.dueDate as string) < todayIso;
                          const canEdit = canModifyTask(task);
                          const commentCount = project.taskCommentCounts[task.id] ?? 0;
                          const assigneeLabel = task.assigneeId
                            ? memberNameById.get(task.assigneeId) ?? 'Assigned'
                            : 'Unassigned';

                          return (
                            <article
                              key={task.id}
                              className={`rounded-lg border p-3 transition-colors ${
                                isOverdue
                                  ? 'border-amber-400/35 bg-amber-500/10'
                                  : 'border-white/[0.08] bg-[#0B1122]'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <TaskPriorityBadge priority={task.priority} />
                                {isOverdue && (
                                  <span className="font-mono text-[10px] font-medium text-amber-200">
                                    Overdue
                                  </span>
                                )}
                              </div>

                              <button
                                type="button"
                                onClick={() => void openEditTask(task)}
                                className="mt-2 block w-full text-left text-xs font-medium leading-snug text-[#F8F9FA] hover:text-[#D4AF6A] cursor-pointer"
                              >
                                {task.title}
                              </button>

                              {task.milestoneId && (
                                <p className="mt-1 truncate text-[10px] text-[#8F99AA]">
                                  {milestoneNameById.get(task.milestoneId) ?? ''}
                                </p>
                              )}

                              <div className="mt-2.5 flex items-center justify-between gap-2 text-[10px] text-[#94A3B8]">
                                <span className="truncate">{assigneeLabel}</span>
                                <span className="inline-flex items-center gap-1 shrink-0 tabular-nums">
                                  <MessageSquare className="h-3 w-3 text-[#8F99AA]" aria-hidden="true" />
                                  {commentCount}
                                </span>
                              </div>

                              {task.dueDate && (
                                <p
                                  className={`mt-1 font-mono text-[10px] tabular-nums ${
                                    isOverdue ? 'font-medium text-amber-200' : 'text-[#8F99AA]'
                                  }`}
                                >
                                  Due {task.dueDate}
                                </p>
                              )}

                              <div className="mt-2.5 flex items-center gap-1.5 border-t border-white/[0.08] pt-2">
                                <select
                                  aria-label={`Column for ${task.title}`}
                                  value={task.status}
                                  disabled={!canEdit || busyInlineId === `task:${task.id}`}
                                  onChange={(e) =>
                                    void handleInlineTaskStatus(
                                      task,
                                      e.target.value as TaskColumnStatus
                                    )
                                  }
                                  className="min-w-0 flex-1 rounded border border-white/[0.14] bg-[#0B1122] px-1.5 py-1 text-[10px] text-[#F8F9FA] disabled:bg-[#0E1529] disabled:opacity-60"
                                >
                                  {TASK_COLUMNS.map((c) => (
                                    <option key={c} value={c}>
                                      {c}
                                    </option>
                                  ))}
                                </select>
                                <select
                                  aria-label={`Priority for ${task.title}`}
                                  value={task.priority}
                                  disabled={!canEdit || busyInlineId === `task:${task.id}`}
                                  onChange={(e) =>
                                    void handleInlineTaskPriority(
                                      task,
                                      e.target.value as TaskPriority
                                    )
                                  }
                                  className="rounded border border-white/[0.14] bg-[#0B1122] px-1.5 py-1 text-[10px] text-[#F8F9FA] disabled:bg-[#0E1529] disabled:opacity-60"
                                >
                                  <option value="Low">Low</option>
                                  <option value="Medium">Med</option>
                                  <option value="High">High</option>
                                </select>
                              </div>
                            </article>
                          );
                        })
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Updates (Client Portal Publishing) & Clarifications */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            {/* Project Updates */}
            <section className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-4">
                <div className="flex items-center gap-2">
                  <Newspaper className="h-4 w-4 text-[#D4AF6A]" aria-hidden="true" />
                  <h3 className="font-editorial text-base font-semibold text-[#F8F9FA]">
                    Client Portal Updates
                  </h3>
                </div>
                <a
                  href={`/portal/projects/${encodeURIComponent(project.id)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#D4AF6A] hover:underline"
                >
                  <span>View Client Portal</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>

              {isManager ? (
                <div className="mt-4 space-y-2.5 rounded-lg border border-white/[0.08] bg-[#070B16] p-4">
                  <input
                    type="text"
                    value={updateTitle}
                    disabled={updateBusy}
                    onChange={(e) => setUpdateTitle(e.target.value)}
                    placeholder="Update headline (e.g. Sprint 2 Completed)"
                    className={inputCls}
                  />
                  <textarea
                    rows={2}
                    value={updateMessage}
                    disabled={updateBusy}
                    onChange={(e) => setUpdateMessage(e.target.value)}
                    placeholder="Write progress summary for the client..."
                    className={`${inputCls} resize-y`}
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    {editingUpdateId ? (
                      <button
                        type="button"
                        onClick={resetUpdateComposer}
                        className="text-xs text-[#94A3B8] hover:text-[#F8F9FA] cursor-pointer"
                      >
                        Cancel edit
                      </button>
                    ) : (
                      <span className="text-[11px] text-[#8F99AA]">
                        Drafts remain private until published.
                      </span>
                    )}
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={updateBusy}
                        onClick={() => void handleSaveUpdate(false)}
                        className="inline-flex min-h-[34px] items-center rounded-lg border border-white/[0.14] bg-[#0B1122] px-3 text-xs font-medium text-[#F8F9FA] hover:bg-white/[0.06] disabled:opacity-50 cursor-pointer"
                      >
                        Save Draft
                      </button>
                      <button
                        type="button"
                        disabled={updateBusy}
                        onClick={() => void handleSaveUpdate(true)}
                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-[#D4AF6A] px-3 text-xs font-medium text-[#070B16] hover:bg-[#E0BF7E] disabled:opacity-50 cursor-pointer"
                      >
                        {updateBusy && <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />}
                        <span>{editingUpdateId ? 'Update & Publish' : 'Publish Update'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="mt-4 text-xs text-[#94A3B8]">
                  Only Project Managers and Agency Admins can publish client-facing updates.
                </p>
              )}

              {project.updates.length === 0 ? (
                <p className="mt-4 text-xs text-[#8F99AA]">No updates recorded yet.</p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {project.updates.map((upd) => (
                    <li
                      key={upd.id}
                      className="rounded-lg border border-white/[0.08] bg-[#070B16] p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-[#F8F9FA]">{upd.title}</p>
                        <span
                          className={`rounded-md border px-2 py-0.5 text-[10px] font-medium ${
                            upd.isPublished
                              ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200'
                              : 'border-white/[0.08] bg-[#0B1122] text-[#94A3B8]'
                          }`}
                        >
                          {upd.isPublished ? 'Published' : 'Draft'}
                        </span>
                      </div>
                      <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-[#CBD5E1]">
                        {upd.message}
                      </p>
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                        <p className="font-mono text-[10px] text-[#8F99AA] tabular-nums">
                          {upd.authorName} · {formatDateTime(upd.publishedAt ?? upd.createdAt)}
                        </p>
                        {isManager && (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={busyInlineId === `upd:${upd.id}`}
                              onClick={() => void handleToggleUpdatePublished(upd)}
                              className="text-[11px] font-medium text-[#D4AF6A] hover:underline cursor-pointer"
                            >
                              {upd.isPublished ? 'Unpublish' : 'Publish'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingUpdateId(upd.id);
                                setUpdateTitle(upd.title);
                                setUpdateMessage(upd.message);
                              }}
                              className="text-[11px] text-[#CBD5E1] hover:text-[#F8F9FA] cursor-pointer"
                            >
                              Edit
                            </button>
                            {confirmDeleteUpdateId === upd.id ? (
                              <span className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteUpdate(upd)}
                                  className="text-[11px] font-medium text-rose-200 cursor-pointer"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteUpdateId(null)}
                                  className="text-[11px] text-[#8F99AA] cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteUpdateId(upd.id)}
                                aria-label={`Delete update ${upd.title}`}
                                className="text-[#94A3B8] hover:text-rose-200 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Clarifications */}
            <section className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-6">
              <div className="flex items-center gap-2 border-b border-white/[0.08] pb-4">
                <MessageCircleQuestion className="h-4 w-4 text-[#D4AF6A]" aria-hidden="true" />
                <h3 className="font-editorial text-base font-semibold text-[#F8F9FA]">
                  Project Clarifications
                </h3>
              </div>

              <form onSubmit={(e) => void handleAskClarification(e)} className="mt-4 flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={clarificationQuestion}
                  disabled={clarificationBusy}
                  onChange={(e) => setClarificationQuestion(e.target.value)}
                  placeholder="Ask the client a project clarification question..."
                  className={`${inputCls} flex-1`}
                />
                <button
                  type="submit"
                  disabled={clarificationBusy || !clarificationQuestion.trim()}
                  className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#D4AF6A] px-4 text-xs font-medium text-[#070B16] hover:bg-[#E0BF7E] disabled:opacity-50 cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ask Client</span>
                </button>
              </form>

              {project.clarifications.length === 0 ? (
                <p className="mt-4 text-xs text-[#8F99AA]">
                  No clarification questions linked to this project or its source brief.
                </p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {project.clarifications.map((clr) => (
                    <li
                      key={clr.id}
                      className="rounded-lg border border-white/[0.08] bg-[#070B16] p-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-medium leading-relaxed text-[#F8F9FA]">
                          {clr.question}
                        </p>
                        <div className="flex items-center gap-2 shrink-0">
                          <span
                            className={`rounded-md border px-2 py-0.5 text-[10px] font-medium ${
                              clr.status === 'Pending'
                                ? 'border-amber-400/35 bg-amber-500/10 text-amber-200'
                                : 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200'
                            }`}
                          >
                            {clr.status}
                          </span>
                          {isManager &&
                            (confirmDeleteClarId === clr.id ? (
                              <span className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteClarification(clr.id)}
                                  className="text-[10px] font-medium text-rose-200 cursor-pointer"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteClarId(null)}
                                  className="text-[10px] text-[#8F99AA] cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteClarId(clr.id)}
                                aria-label="Delete clarification"
                                className="text-[#94A3B8] hover:text-rose-200 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            ))}
                        </div>
                      </div>
                      {clr.answer && (
                        <p className="mt-2 rounded-lg border border-white/[0.08] bg-[#0B1122] p-2.5 text-xs text-[#F8F9FA]">
                          <CheckCircle2
                            className="mr-1.5 inline h-3.5 w-3.5 text-emerald-200"
                            aria-hidden="true"
                          />
                          {clr.answer}
                        </p>
                      )}
                      <p className="mt-2 font-mono text-[10px] text-[#8F99AA] tabular-nums">
                        Asked {formatDateTime(clr.askedAt)}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          {/* Project Discussion (Internal Notes & Client-Visible Replies) */}
          <section className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-6 sm:p-8">
            <div className="border-b border-white/[0.08] pb-4">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-[#D4AF6A]" aria-hidden="true" />
                <h3 className="font-editorial text-lg font-semibold text-[#F8F9FA]">
                  Project Discussion &amp; Internal Notes
                </h3>
              </div>
              <p className="mt-0.5 text-xs text-[#8F99AA]">
                Private internal notes stay strictly hidden from the client portal.
              </p>
            </div>

            {project.comments.length === 0 ? (
              <p className="mt-4 text-xs text-[#8F99AA]">No project comments yet.</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {project.comments.map((c) => (
                  <li
                    key={c.id}
                    className={`rounded-lg border p-4 ${
                      c.isClientVisible
                        ? 'border-white/[0.08] bg-[#070B16]'
                        : 'border-amber-400/35 bg-amber-500/10/60'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-[#F8F9FA]">{c.authorName}</span>
                        <span className="rounded border border-[#D4AF6A]/30 bg-[#D4AF6A]/10 px-1.5 py-0.5 text-[10px] font-medium text-[#D4AF6A]">
                          {c.authorRole}
                        </span>
                        <span
                          className={`rounded border px-1.5 py-0.5 text-[10px] font-medium ${
                            c.isClientVisible
                              ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200'
                              : 'border-amber-400/35 bg-amber-500/10 text-amber-200'
                          }`}
                        >
                          {c.isClientVisible ? 'Client Visible' : 'Internal Only'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] text-[#8F99AA] tabular-nums">
                          {formatDateTime(c.createdAt)}
                        </span>
                        {isManager &&
                          (confirmDeleteCommentId === c.id ? (
                            <span className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => void handleDeleteProjectComment(c.id)}
                                className="text-[10px] font-medium text-rose-200 cursor-pointer"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteCommentId(null)}
                                className="text-[10px] text-[#8F99AA] cursor-pointer"
                              >
                                Cancel
                              </button>
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteCommentId(c.id)}
                              aria-label="Delete project comment"
                              className="text-[#94A3B8] hover:text-rose-200 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          ))}
                      </div>
                    </div>
                    <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-[#CBD5E1]">
                      {c.body}
                    </p>
                  </li>
                ))}
              </ul>
            )}

            <form onSubmit={(e) => void handlePostProjectComment(e)} className="mt-5 space-y-3">
              <textarea
                rows={2}
                value={commentBody}
                disabled={commentBusy}
                onChange={(e) => setCommentBody(e.target.value)}
                placeholder={
                  isManager && commentClientVisible
                    ? 'Write a reply visible to the client...'
                    : 'Add an internal team note...'
                }
                className={`${inputCls} resize-y`}
              />
              <div className="flex flex-wrap items-center justify-between gap-3">
                {isManager ? (
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#CBD5E1]">
                    <input
                      type="checkbox"
                      checked={commentClientVisible}
                      onChange={(e) => setCommentClientVisible(e.target.checked)}
                      className="h-3.5 w-3.5 accent-[#D4AF6A]"
                    />
                    <span>Make visible in client portal</span>
                  </label>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-[11px] text-[#94A3B8]">
                    <Lock className="h-3 w-3 text-[#D4AF6A]" aria-hidden="true" />
                    <span>Team member comments are always Internal Team Only.</span>
                  </span>
                )}

                <button
                  type="submit"
                  disabled={commentBusy || !commentBody.trim()}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#D4AF6A] px-4 text-xs font-medium text-[#070B16] hover:bg-[#E0BF7E] disabled:opacity-50 cursor-pointer"
                >
                  {commentBusy ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>
                    {isManager && commentClientVisible ? 'Post Client Reply' : 'Add Internal Note'}
                  </span>
                </button>
              </div>
            </form>
          </section>

          {/* Shared Project Files (Private Supabase Storage) */}
          <ProjectFilesPanel
            projectId={project.id}
            agencyId={project.agencyId}
            files={project.files}
            callerRole={callerRole}
            onFilesChanged={() => void loadProject(true)}
          />

          {/* Activity Timeline */}
          <section className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-6">
            <div className="flex items-center gap-2 border-b border-white/[0.08] pb-4">
              <History className="h-4 w-4 text-[#D4AF6A]" aria-hidden="true" />
              <h3 className="font-editorial text-base font-semibold text-[#F8F9FA]">
                Project Activity Timeline
              </h3>
            </div>

            {project.activities.length === 0 ? (
              <p className="mt-4 text-xs text-[#8F99AA]">No project activity logged yet.</p>
            ) : (
              <ol className="mt-4 space-y-2.5">
                {project.activities.map((item) => (
                  <li
                    key={item.id}
                    className="flex flex-col gap-1 rounded-lg border border-white/[0.08] bg-[#070B16] px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="text-xs font-semibold text-[#F8F9FA]">{item.eventType}</p>
                      <p className="mt-0.5 text-xs text-[#CBD5E1]">{item.summary}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[10px] font-medium text-[#94A3B8]">
                        {item.isClientVisible ? 'Client visible' : 'Internal'}
                      </span>
                      <span className="font-mono text-[11px] text-[#8F99AA] tabular-nums">
                        {formatDateTime(item.createdAt)}
                      </span>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </section>

          {/* Modals */}
          <ProjectEditModal
            isOpen={editProjectOpen}
            project={project}
            agencyMembers={project.agencyMembers}
            isSubmitting={projectModalSubmitting}
            errorMessage={projectModalError}
            onClose={() => setEditProjectOpen(false)}
            onSave={(payload) => void handleSaveProjectMeta(payload)}
          />

          <MilestoneModal
            isOpen={milestoneModalOpen}
            editingMilestone={editingMilestone}
            isPersistedMode
            isSubmitting={milestoneSubmitting}
            errorMessage={milestoneError}
            onClose={() => setMilestoneModalOpen(false)}
            onSave={(payload, existingId) => void handleSaveMilestone(payload, existingId)}
            onDelete={(msId) => void handleDeleteMilestone(msId)}
          />

          <TaskModal
            isOpen={taskModalOpen}
            editingTask={modalEditingTask}
            defaultStatus={taskDefaultStatus}
            milestones={modalMilestones}
            teamMembers={teamMembersForModals}
            allowUnassigned
            isPersistedMode
            isTeamMember={isTeamMember}
            currentUserId={callerUserId}
            isSubmitting={taskSubmitting}
            errorMessage={taskError}
            onClose={() => setTaskModalOpen(false)}
            onSaveTask={(payload, existingId) => void handleSaveTask(payload, existingId)}
            onDeleteTask={(tId) => void handleDeleteTask(tId)}
            onAddComment={() => {}}
            persistedComments={taskComments}
            commentsLoading={taskCommentsLoading}
            commentsError={taskCommentsError}
            onAddPersistedComment={handleAddPersistedTaskComment}
            onUpdatePersistedComment={handleUpdatePersistedTaskComment}
            onDeletePersistedComment={handleDeletePersistedTaskComment}
          />
        </div>
      )}
    </AgencyLayout>
  );
};
