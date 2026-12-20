import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Megaphone,
  MessageSquare,
  Pencil,
  Plus,
  Send,
  X,
} from 'lucide-react';
import {
  AgencyActivityEvent,
  AgencyProjectRecord,
  MilestoneStatus,
  ProjectHealth,
  ProjectMilestone,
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
import { MilestoneModal, TaskModal } from './ProjectWorkspaceModals';

interface ProjectWorkspacePageProps {
  project?: AgencyProjectRecord;
  activities: AgencyActivityEvent[];
  teamMembers: TeamMember[];
  openRequestsCount: number;
  onNavigate: (path: string) => void;
  onUpdateProjectMeta: (
    projectId: string,
    updates: { health?: ProjectHealth; latestUpdate?: string; currentPhase?: string }
  ) => void;
  onSaveMilestone: (
    projectId: string,
    payload: Omit<ProjectMilestone, 'id'>,
    existingId?: string
  ) => void;
  onToggleMilestoneVisibility: (projectId: string, milestoneId: string) => void;
  onSaveTask: (
    projectId: string,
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
  onUpdateTaskStatus: (
    projectId: string,
    taskId: string,
    nextStatus: TaskColumnStatus
  ) => void;
  onUpdateTaskPriority: (
    projectId: string,
    taskId: string,
    nextPriority: TaskPriority
  ) => void;
  onAddTaskComment: (projectId: string, taskId: string, commentText: string) => void;
  onPublishUpdate: (
    projectId: string,
    title: string,
    message: string,
    isPublished: boolean
  ) => void;
  onToggleUpdatePublished: (projectId: string, updateId: string) => void;
}

export const ProjectWorkspacePage: React.FC<ProjectWorkspacePageProps> = ({
  project,
  activities,
  teamMembers,
  openRequestsCount,
  onNavigate,
  onUpdateProjectMeta,
  onSaveMilestone,
  onToggleMilestoneVisibility,
  onSaveTask,
  onUpdateTaskStatus,
  onUpdateTaskPriority,
  onAddTaskComment,
  onPublishUpdate,
  onToggleUpdatePublished,
}) => {
  const [milestoneModalOpen, setMilestoneModalOpen] = useState(false);
  const [editingMilestone, setEditingMilestone] = useState<ProjectMilestone | null>(null);

  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [defaultTaskStatus, setDefaultTaskStatus] = useState<TaskColumnStatus>('To Do');

  const [ownerFilter, setOwnerFilter] = useState<string>('All');
  const [priorityFilter, setPriorityFilter] = useState<'All' | TaskPriority>('All');
  const [milestoneFilter, setMilestoneFilter] = useState<string>('All');

  const [editingUpdateNote, setEditingUpdateNote] = useState(false);
  const [updateDraft, setUpdateDraft] = useState('');
  const [updateComposerOpen, setUpdateComposerOpen] = useState(false);
  const [newUpdateTitle, setNewUpdateTitle] = useState('');
  const [newUpdateMessage, setNewUpdateMessage] = useState('');
  const [publishImmediately, setPublishImmediately] = useState(true);
  const [sessionBanner, setSessionBanner] = useState<string | null>(null);

  const todayIso = new Date().toISOString().slice(0, 10);

  const editingTask = useMemo(() => {
    if (!project || !editingTaskId) return null;
    return project.tasks.find((t) => t.id === editingTaskId) ?? null;
  }, [project, editingTaskId]);

  const filteredTasks = useMemo(() => {
    if (!project) return [];
    return project.tasks.filter((task) => {
      if (ownerFilter !== 'All' && task.assigneeId !== ownerFilter) return false;
      if (priorityFilter !== 'All' && task.priority !== priorityFilter) return false;
      if (milestoneFilter !== 'All' && task.milestoneId !== milestoneFilter) return false;
      return true;
    });
  }, [project, ownerFilter, priorityFilter, milestoneFilter]);

  const projectActivities = useMemo(() => {
    if (!project) return [];
    return activities.filter(
      (event) =>
        event.projectId === project.id ||
        (project.sourceRequestId && event.requestId === project.sourceRequestId)
    );
  }, [activities, project]);

  if (!project) {
    return (
      <AgencyLayout
        activeSection="projects"
        eyebrow="Workspace Not Found"
        title="Project Unavailable"
        openRequestsCount={openRequestsCount}
        onNavigate={onNavigate}
      >
        <div className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-8 text-center">
          <p className="text-sm text-[#CBD5E1]">
            The requested project workspace does not exist in the current session.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/app/projects')}
            className="mt-5 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#D4AF6A] px-5 text-xs font-medium text-[#070B16] transition-colors hover:bg-[#E0BF7E] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Projects</span>
          </button>
        </div>
      </AgencyLayout>
    );
  }

  const owner = teamMembers.find((m) => m.id === project.ownerId);
  const getMember = (id: string) => teamMembers.find((m) => m.id === id);
  const getMilestoneTitle = (id?: string) =>
    id ? project.milestones.find((m) => m.id === id)?.title : undefined;

  const hasActiveFilters =
    ownerFilter !== 'All' || priorityFilter !== 'All' || milestoneFilter !== 'All';

  return (
    <AgencyLayout
      activeSection="projects"
      eyebrow={`Project Workspace · ${project.id}`}
      title={project.name}
      subtitle={`Client: ${project.clientName} · Owner: ${owner?.name ?? 'Unassigned'}`}
      openRequestsCount={openRequestsCount}
      onNavigate={onNavigate}
      headerActions={
        <div className="flex flex-wrap items-center gap-2.5">
          <ProjectHealthBadge health={project.health} />

          <button
            type="button"
            onClick={() => onNavigate('/app/projects')}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/[0.14] bg-[#0B1122] px-3.5 text-xs font-medium text-[#F8F9FA] transition-colors hover:bg-white/[0.06] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>All Projects</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setEditingTaskId(null);
              setDefaultTaskStatus('To Do');
              setTaskModalOpen(true);
            }}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#D4AF6A] px-4 text-xs font-medium text-[#070B16] transition-colors hover:bg-[#E0BF7E] cursor-pointer"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>New Task</span>
          </button>
        </div>
      }
    >
      <div className="space-y-6">
        {sessionBanner && (
          <div
            role="status"
            className="flex items-center justify-between gap-4 rounded-lg border border-[#D4AF6A]/30 bg-[#D4AF6A]/10 px-4 py-3 text-xs text-[#D4AF6A]"
          >
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#D4AF6A]" aria-hidden="true" />
              <span>{sessionBanner}</span>
            </div>
            <button
              type="button"
              onClick={() => setSessionBanner(null)}
              aria-label="Dismiss notification"
              className="text-[#CBD5E1] hover:text-[#F8F9FA] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* 1. PROJECT OVERVIEW */}
        <section
          aria-labelledby="project-overview-heading"
          className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-6 sm:p-7"
        >
          <div className="flex flex-col gap-4 border-b border-white/[0.08] pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2
                id="project-overview-heading"
                className="font-editorial text-lg font-semibold text-[#F8F9FA]"
              >
                Project Overview
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-[#CBD5E1]">{project.objective}</p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <label htmlFor="project-health-select" className="text-xs font-medium text-[#94A3B8]">
                Health:
              </label>
              <select
                id="project-health-select"
                value={project.health}
                onChange={(e) => {
                  onUpdateProjectMeta(project.id, {
                    health: e.target.value as ProjectHealth,
                  });
                  setSessionBanner('Project health updated in current session.');
                }}
                className="min-h-[38px] rounded-lg border border-white/[0.14] bg-[#0B1122] px-3 text-xs font-medium text-[#F8F9FA] focus:border-[#D4AF6A]/55 focus:outline-none"
              >
                <option value="On Track">On Track</option>
                <option value="At Risk">At Risk</option>
                <option value="Needs Attention">Needs Attention</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          <dl className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="text-xs text-[#8F99AA]">Project Owner</dt>
              <dd className="mt-1 text-sm font-medium text-[#F8F9FA]">
                {owner ? `${owner.name} · ${owner.role}` : 'Unassigned'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#8F99AA]">Current Phase</dt>
              <dd className="mt-1 text-sm font-medium text-[#D4AF6A]">{project.currentPhase}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#8F99AA]">Start Date</dt>
              <dd className="mt-1 font-mono text-xs text-[#CBD5E1] tabular-nums">{project.startDate}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#8F99AA]">Target Date</dt>
              <dd className="mt-1 font-mono text-xs text-[#CBD5E1] tabular-nums">{project.targetDate}</dd>
            </div>
          </dl>

          {/* Latest Update */}
          <div className="mt-5 rounded-lg border border-white/[0.08] bg-[#070B16] p-4">
            <div className="flex items-center justify-between gap-4">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#D4AF6A]">
                Latest Update
              </span>
              {!editingUpdateNote && (
                <button
                  type="button"
                  onClick={() => {
                    setUpdateDraft(project.latestUpdate);
                    setEditingUpdateNote(true);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#94A3B8] hover:text-[#F8F9FA] cursor-pointer"
                >
                  <Pencil className="h-3 w-3" aria-hidden="true" />
                  <span>Edit update</span>
                </button>
              )}
            </div>

            {editingUpdateNote ? (
              <div className="mt-2.5 flex flex-col gap-2.5 sm:flex-row">
                <input
                  type="text"
                  value={updateDraft}
                  onChange={(e) => setUpdateDraft(e.target.value)}
                  aria-label="Latest project update"
                  className="min-h-[40px] flex-1 rounded-lg border border-white/[0.14] bg-[#0B1122] px-3 text-sm text-[#F8F9FA] focus:border-[#D4AF6A]/55 focus:outline-none"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingUpdateNote(false)}
                    className="min-h-[40px] rounded-lg border border-white/[0.14] bg-[#0B1122] px-3 text-xs font-medium text-[#F8F9FA] hover:bg-white/[0.06] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (updateDraft.trim()) {
                        onUpdateProjectMeta(project.id, {
                          latestUpdate: updateDraft.trim(),
                        });
                        setSessionBanner('Latest update saved in session state.');
                      }
                      setEditingUpdateNote(false);
                    }}
                    className="min-h-[40px] rounded-lg bg-[#D4AF6A] px-3.5 text-xs font-medium text-[#070B16] hover:bg-[#E0BF7E] cursor-pointer"
                  >
                    Save
                  </button>
                </div>
              </div>
            ) : (
              <p className="mt-1.5 text-sm text-[#CBD5E1]">{project.latestUpdate}</p>
            )}
          </div>
        </section>

        {/* 2. MILESTONES */}
        <section
          aria-labelledby="milestones-heading"
          className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-6 sm:p-7"
        >
          <div className="flex flex-col gap-4 border-b border-white/[0.08] pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2
                id="milestones-heading"
                className="font-editorial text-lg font-semibold text-[#F8F9FA]"
              >
                Milestones ({project.milestones.length})
              </h2>
              <p className="mt-0.5 text-xs text-[#8F99AA]">
                Manage target dates, delivery status, and client-visible flags
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setEditingMilestone(null);
                setMilestoneModalOpen(true);
              }}
              className="inline-flex min-h-[38px] w-fit items-center gap-1.5 rounded-lg border border-[#D4AF6A]/30 bg-[#D4AF6A]/10 px-3.5 text-xs font-medium text-[#D4AF6A] transition-colors hover:bg-[#DFE7EF] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add Milestone</span>
            </button>
          </div>

          {project.milestones.length === 0 ? (
            <p className="mt-4 text-xs text-[#8F99AA]">No milestones added yet.</p>
          ) : (
            <ul className="divide-y divide-white/[0.08]">
              {project.milestones.map((ms) => (
                <li
                  key={ms.id}
                  className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <p className="text-sm font-medium text-[#F8F9FA]">{ms.title}</p>
                      <MilestoneStatusBadge status={ms.status} />
                    </div>
                    <p className="mt-1 font-mono text-xs text-[#8F99AA] tabular-nums">
                      Target: {ms.targetDate}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        onToggleMilestoneVisibility(project.id, ms.id);
                        setSessionBanner('Milestone visibility toggled for this session.');
                      }}
                      aria-pressed={ms.clientVisible}
                      className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors cursor-pointer ${
                        ms.clientVisible
                          ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200'
                          : 'border-white/[0.08] bg-[#0E1529] text-[#94A3B8]'
                      }`}
                    >
                      {ms.clientVisible ? (
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>{ms.clientVisible ? 'Client Visible' : 'Internal Only'}</span>
                    </button>

                    <select
                      aria-label={`Status for ${ms.title}`}
                      value={ms.status}
                      onChange={(e) => {
                        onSaveMilestone(
                          project.id,
                          {
                            title: ms.title,
                            targetDate: ms.targetDate,
                            status: e.target.value as MilestoneStatus,
                            clientVisible: ms.clientVisible,
                          },
                          ms.id
                        );
                        setSessionBanner('Milestone status updated in session.');
                      }}
                      className="min-h-[34px] rounded-lg border border-white/[0.14] bg-[#0B1122] px-2.5 text-xs text-[#F8F9FA] focus:border-[#D4AF6A]/55 focus:outline-none"
                    >
                      <option value="Planned">Planned</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                      <option value="Delayed">Delayed</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => {
                        setEditingMilestone(ms);
                        setMilestoneModalOpen(true);
                      }}
                      aria-label={`Edit ${ms.title}`}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-white/[0.14] bg-[#0B1122] px-3 text-xs font-medium text-[#F8F9FA] hover:bg-white/[0.06] cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* 3. TASK BOARD (5 COLUMNS) */}
        <section
          aria-labelledby="task-board-heading"
          className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-6 sm:p-7"
        >
          <div className="flex flex-col gap-4 border-b border-white/[0.08] pb-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2
                id="task-board-heading"
                className="font-editorial text-lg font-semibold text-[#F8F9FA]"
              >
                Task Board ({filteredTasks.length}
                {hasActiveFilters ? ` of ${project.tasks.length}` : ''})
              </h2>
              <p className="mt-0.5 text-xs text-[#8F99AA]">
                Five-stage delivery board · Click any task to edit details or post comments
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Owner Filter */}
              <select
                aria-label="Filter tasks by owner"
                value={ownerFilter}
                onChange={(e) => setOwnerFilter(e.target.value)}
                className="min-h-[36px] rounded-lg border border-white/[0.14] bg-[#0B1122] px-3 text-xs text-[#F8F9FA]"
              >
                <option value="All">All Owners</option>
                {teamMembers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>

              {/* Priority Filter */}
              <select
                aria-label="Filter tasks by priority"
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value as 'All' | TaskPriority)}
                className="min-h-[36px] rounded-lg border border-white/[0.14] bg-[#0B1122] px-3 text-xs text-[#F8F9FA]"
              >
                <option value="All">All Priorities</option>
                <option value="High">High Priority</option>
                <option value="Medium">Medium Priority</option>
                <option value="Low">Low Priority</option>
              </select>

              {/* Milestone Filter */}
              <select
                aria-label="Filter tasks by milestone"
                value={milestoneFilter}
                onChange={(e) => setMilestoneFilter(e.target.value)}
                className="min-h-[36px] max-w-[200px] rounded-lg border border-white/[0.14] bg-[#0B1122] px-3 text-xs text-[#F8F9FA]"
              >
                <option value="All">All Milestones</option>
                {project.milestones.map((ms) => (
                  <option key={ms.id} value={ms.id}>
                    {ms.title}
                  </option>
                ))}
              </select>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setOwnerFilter('All');
                    setPriorityFilter('All');
                    setMilestoneFilter('All');
                  }}
                  className="min-h-[36px] rounded-lg border border-white/[0.14] bg-[#0B1122] px-3 text-xs font-medium text-[#D4AF6A] hover:bg-white/[0.06] cursor-pointer"
                >
                  Clear Filters
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setEditingTaskId(null);
                  setDefaultTaskStatus('To Do');
                  setTaskModalOpen(true);
                }}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#D4AF6A] px-3.5 text-xs font-medium text-[#070B16] hover:bg-[#E0BF7E] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add Task</span>
              </button>
            </div>
          </div>

          {/* 5 Columns Horizontal Scroll / Grid */}
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
            {TASK_COLUMNS.map((column) => {
              const columnTasks = filteredTasks.filter((t) => t.status === column);
              return (
                <div
                  key={column}
                  className="flex flex-col rounded-xl border border-white/[0.08] bg-[#0E1529] p-3"
                >
                  <div className="mb-3 flex items-center justify-between gap-2 border-b border-white/[0.08] pb-2.5 px-0.5">
                    <h3 className="font-editorial text-xs font-semibold uppercase tracking-wider text-[#F8F9FA]">
                      {column}
                    </h3>
                    <div className="flex items-center gap-1.5">
                      <span className="rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-[11px] font-medium text-[#D4AF6A] tabular-nums">
                        {columnTasks.length}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingTaskId(null);
                          setDefaultTaskStatus(column);
                          setTaskModalOpen(true);
                        }}
                        aria-label={`Create task in ${column}`}
                        className="inline-flex h-6 w-6 items-center justify-center rounded border border-white/[0.14] bg-[#0B1122] text-[#94A3B8] hover:border-[#D4AF6A]/55 hover:text-[#D4AF6A] cursor-pointer"
                      >
                        <Plus className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {columnTasks.length === 0 ? (
                      <p className="py-4 text-center text-[11px] text-[#8F99AA]">No tasks</p>
                    ) : (
                      columnTasks.map((task) => {
                        const assignee = getMember(task.assigneeId);
                        const msTitle = getMilestoneTitle(task.milestoneId);
                        const isOverdue =
                          task.status !== 'Done' && task.dueDate && task.dueDate < todayIso;

                        return (
                          <article
                            key={task.id}
                            className="rounded-lg border border-white/[0.08] bg-[#0B1122] p-3.5 transition-colors hover:border-[#D4AF6A]/30"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <TaskPriorityBadge priority={task.priority} />

                              <button
                                type="button"
                                onClick={() => {
                                  setEditingTaskId(task.id);
                                  setTaskModalOpen(true);
                                }}
                                aria-label={`Edit task ${task.title}`}
                                className="inline-flex h-7 w-7 items-center justify-center rounded text-[#8F99AA] hover:bg-white/[0.06] hover:text-[#F8F9FA] cursor-pointer"
                              >
                                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                setEditingTaskId(task.id);
                                setTaskModalOpen(true);
                              }}
                              className="mt-2 block w-full text-left cursor-pointer"
                            >
                              <h4 className="text-sm font-medium leading-snug text-[#F8F9FA] hover:text-[#D4AF6A]">
                                {task.title}
                              </h4>
                              {msTitle && (
                                <p className="mt-1 truncate text-[11px] text-[#8F99AA]">
                                  {msTitle}
                                </p>
                              )}
                            </button>

                            <div className="mt-3 flex items-center justify-between gap-2 text-[11px] text-[#94A3B8]">
                              <span>{assignee?.name ?? 'Unassigned'}</span>
                              <span
                                className={`font-mono tabular-nums ${
                                  isOverdue ? 'font-medium text-amber-200' : 'text-[#8F99AA]'
                                }`}
                              >
                                {task.dueDate || 'No date'}
                              </span>
                            </div>

                            {/* Quick Status & Priority Controls */}
                            <div className="mt-3 grid grid-cols-2 gap-1.5 border-t border-white/[0.08] pt-2.5">
                              <select
                                aria-label={`Move ${task.title} status`}
                                value={task.status}
                                onChange={(e) => {
                                  onUpdateTaskStatus(
                                    project.id,
                                    task.id,
                                    e.target.value as TaskColumnStatus
                                  );
                                  setSessionBanner(
                                    `Task "${task.title}" moved to ${e.target.value}.`
                                  );
                                }}
                                className="min-h-[30px] rounded border border-white/[0.14] bg-[#0B1122] px-1.5 text-[11px] text-[#F8F9FA] focus:border-[#D4AF6A]/55 focus:outline-none"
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
                                onChange={(e) => {
                                  onUpdateTaskPriority(
                                    project.id,
                                    task.id,
                                    e.target.value as TaskPriority
                                  );
                                  setSessionBanner(
                                    `Task "${task.title}" priority set to ${e.target.value}.`
                                  );
                                }}
                                className="min-h-[30px] rounded border border-white/[0.14] bg-[#0B1122] px-1.5 text-[11px] text-[#F8F9FA] focus:border-[#D4AF6A]/55 focus:outline-none"
                              >
                                <option value="Low">Low</option>
                                <option value="Medium">Medium</option>
                                <option value="High">High</option>
                              </select>
                            </div>

                            {task.comments.length > 0 && (
                              <div className="mt-2 flex items-center gap-1 text-[11px] text-[#94A3B8]">
                                <MessageSquare className="h-3 w-3 text-[#D4AF6A]" aria-hidden="true" />
                                <span className="tabular-nums">{task.comments.length} comment(s)</span>
                              </div>
                            )}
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

        {/* 4. CLIENT PORTAL UPDATES (PUBLISH / DRAFT) */}
        <section
          aria-labelledby="client-updates-heading"
          className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-6 sm:p-7"
        >
          <div className="flex flex-col gap-4 border-b border-white/[0.08] pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2
                id="client-updates-heading"
                className="font-editorial text-lg font-semibold text-[#F8F9FA]"
              >
                Client Portal Updates ({project.updates.length})
              </h2>
              <p className="mt-0.5 text-xs text-[#8F99AA]">
                Only updates marked Published appear inside the Client Portal (/portal)
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() =>
                  onNavigate(`/portal/projects/${encodeURIComponent(project.id)}`)
                }
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/[0.14] bg-[#0B1122] px-3.5 text-xs font-medium text-[#F8F9FA] hover:bg-white/[0.06] cursor-pointer"
              >
                <Eye className="h-3.5 w-3.5 text-[#D4AF6A]" aria-hidden="true" />
                <span>View Client Portal</span>
              </button>

              <button
                type="button"
                onClick={() => setUpdateComposerOpen((prev) => !prev)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#D4AF6A]/30 bg-[#D4AF6A]/10 px-3.5 text-xs font-medium text-[#D4AF6A] hover:bg-[#DFE7EF] cursor-pointer"
              >
                <Megaphone className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{updateComposerOpen ? 'Close Composer' : 'Publish Client Update'}</span>
              </button>
            </div>
          </div>

          {updateComposerOpen && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newUpdateTitle.trim() || !newUpdateMessage.trim()) return;
                onPublishUpdate(
                  project.id,
                  newUpdateTitle,
                  newUpdateMessage,
                  publishImmediately
                );
                setNewUpdateTitle('');
                setNewUpdateMessage('');
                setUpdateComposerOpen(false);
                setSessionBanner(
                  publishImmediately
                    ? 'Client update published in current session.'
                    : 'Draft update saved internally (hidden from client portal).'
                );
              }}
              className="mt-5 space-y-4 rounded-xl border border-white/[0.08] bg-[#070B16] p-5"
            >
              <div>
                <label
                  htmlFor="agency-update-title"
                  className="mb-1.5 block text-xs font-medium text-[#F8F9FA]"
                >
                  Update headline
                </label>
                <input
                  id="agency-update-title"
                  type="text"
                  required
                  value={newUpdateTitle}
                  onChange={(e) => setNewUpdateTitle(e.target.value)}
                  placeholder="e.g. Phase 02 Staging Walkthrough Ready"
                  className="min-h-[40px] w-full rounded-lg border border-white/[0.14] bg-[#0B1122] px-3.5 text-sm text-[#F8F9FA] placeholder:text-[#667085] focus:border-[#D4AF6A]/55 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="agency-update-message"
                  className="mb-1.5 block text-xs font-medium text-[#F8F9FA]"
                >
                  Message
                </label>
                <textarea
                  id="agency-update-message"
                  rows={3}
                  required
                  value={newUpdateMessage}
                  onChange={(e) => setNewUpdateMessage(e.target.value)}
                  placeholder="Write a concise client-facing progress summary..."
                  className="w-full rounded-lg border border-white/[0.14] bg-[#0B1122] px-3.5 py-2.5 text-sm text-[#F8F9FA] placeholder:text-[#667085] focus:border-[#D4AF6A]/55 focus:outline-none resize-y"
                />
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#CBD5E1]">
                  <input
                    type="checkbox"
                    checked={publishImmediately}
                    onChange={(e) => setPublishImmediately(e.target.checked)}
                    className="h-4 w-4 accent-[#D4AF6A]"
                  />
                  <span>Publish to Client Portal immediately</span>
                </label>

                <button
                  type="submit"
                  className="inline-flex min-h-[38px] items-center justify-center gap-2 rounded-lg bg-[#D4AF6A] px-4 text-xs font-medium text-[#070B16] hover:bg-[#E0BF7E] cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{publishImmediately ? 'Publish Update' : 'Save Draft'}</span>
                </button>
              </div>
            </form>
          )}

          {project.updates.length === 0 ? (
            <p className="mt-4 text-xs text-[#8F99AA]">No project updates created yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-white/[0.08]">
              {project.updates.map((upd) => (
                <li
                  key={upd.id}
                  className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-medium text-[#F8F9FA]">{upd.title}</p>
                      <span
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                          upd.isPublished
                            ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200'
                            : 'border-white/[0.08] bg-[#0E1529] text-[#94A3B8]'
                        }`}
                      >
                        {upd.isPublished ? 'Published to Client' : 'Unpublished Draft'}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#CBD5E1]">{upd.message}</p>
                    <p className="mt-1 font-mono text-[11px] text-[#8F99AA] tabular-nums">
                      {upd.authorName} · {upd.publishedAt}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onToggleUpdatePublished(project.id, upd.id);
                      setSessionBanner(
                        upd.isPublished
                          ? 'Update moved back to unpublished draft.'
                          : 'Update published to client portal for this session.'
                      );
                    }}
                    className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-lg border border-white/[0.14] bg-[#0B1122] px-3 text-xs font-medium text-[#F8F9FA] hover:bg-white/[0.06] cursor-pointer"
                  >
                    {upd.isPublished ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5 text-[#94A3B8]" aria-hidden="true" />
                        <span>Unpublish</span>
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5 text-[#D4AF6A]" aria-hidden="true" />
                        <span>Publish to Client</span>
                      </>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* 5. ACTIVITY TIMELINE */}
        <section
          aria-labelledby="project-activity-heading"
          className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-6 sm:p-7"
        >
          <div className="border-b border-white/[0.08] pb-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#D4AF6A]">
              Sample &amp; Session Activity Data
            </p>
            <h2
              id="project-activity-heading"
              className="font-editorial mt-1 text-lg font-semibold text-[#F8F9FA]"
            >
              Activity Timeline
            </h2>
          </div>

          {projectActivities.length === 0 ? (
            <p className="mt-4 text-xs text-[#8F99AA]">
              No activity recorded for this project yet. Updates appear here as you manage tasks and
              milestones in this session.
            </p>
          ) : (
            <ol className="mt-5 space-y-4">
              {projectActivities.map((event) => (
                <li key={event.id} className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#D4AF6A]"
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-[#F8F9FA]">{event.type}</span>
                      <span className="font-mono text-[11px] text-[#8F99AA] tabular-nums">
                        {event.timestamp}
                      </span>
                      <span className="text-[11px] text-[#8F99AA]">
                        · {event.isSample ? 'Sample data' : 'Session event'}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-[#CBD5E1]">{event.summary}</p>
                    <p className="mt-0.5 text-xs text-[#8F99AA]">Actor: {event.actor}</p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>

      <MilestoneModal
        isOpen={milestoneModalOpen}
        editingMilestone={editingMilestone}
        onClose={() => {
          setMilestoneModalOpen(false);
          setEditingMilestone(null);
        }}
        onSave={(payload, existingId) => {
          onSaveMilestone(project.id, payload, existingId);
          setMilestoneModalOpen(false);
          setEditingMilestone(null);
          setSessionBanner(
            existingId
              ? 'Milestone updated in session state.'
              : 'Milestone added in session state.'
          );
        }}
      />

      <TaskModal
        isOpen={taskModalOpen}
        editingTask={editingTask}
        defaultStatus={defaultTaskStatus}
        milestones={project.milestones}
        teamMembers={teamMembers}
        onClose={() => {
          setTaskModalOpen(false);
          setEditingTaskId(null);
        }}
        onSaveTask={(payload, existingId) => {
          onSaveTask(project.id, payload, existingId);
          setTaskModalOpen(false);
          setEditingTaskId(null);
          setSessionBanner(
            existingId ? 'Task updated in session state.' : 'Task created in session state.'
          );
        }}
        onAddComment={(taskId, commentText) => {
          onAddTaskComment(project.id, taskId, commentText);
          setSessionBanner('Comment added to task in current session.');
        }}
      />
    </AgencyLayout>
  );
};
