import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  FolderOpen,
  Loader2,
  RefreshCw,
  Settings,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  fetchAgencyProjectsList,
  fetchAgencyTasksList,
  updateProjectTask,
} from '../../services/projects';
import {
  AgencyProjectRecord,
  PersistedAgencyMemberOption,
  PersistedProjectSummaryEnriched,
  PersistedTaskWithProject,
  TASK_COLUMNS,
  TaskColumnStatus,
  TaskPriority,
  TeamMember,
} from '../../types/agencyWorkspace';
import { AgencyLayout } from './AgencyLayout';
import { ProjectHealthBadge, TaskPriorityBadge } from './AgencyStatusBadges';

/* ============================================================================
   PROJECTS DIRECTORY (/app/projects)
   ============================================================================ */
interface ProjectsDirectoryPageProps {
  projects: AgencyProjectRecord[];
  teamMembers: TeamMember[];
  openRequestsCount: number;
  onNavigate: (path: string) => void;
}

export const ProjectsDirectoryPage: React.FC<ProjectsDirectoryPageProps> = ({
  projects,
  teamMembers,
  openRequestsCount,
  onNavigate,
}) => {
  const { activeAgency, isSupabaseConfigured } = useAuth();
  const [showDemo, setShowDemo] = useState(false);
  const [liveProjects, setLiveProjects] = useState<PersistedProjectSummaryEnriched[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  useEffect(() => {
    let cancelled = false;

    if (showDemo) {
      return;
    }

    if (!isSupabaseConfigured) {
      setLiveProjects([]);
      setError('Supabase is not configured. Switch to Sample Demo to preview workspaces.');
      setLoading(false);
      return;
    }

    const load = async () => {
      setLoading(true);
      setError(null);

      const res = await fetchAgencyProjectsList(activeAgency?.agency_id ?? null);
      if (cancelled) return;

      if (res.error) {
        setLiveProjects([]);
        setError(res.error);
      } else {
        setLiveProjects(res.projects);
      }
      setLoading(false);
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [activeAgency?.agency_id, isSupabaseConfigured, showDemo, reloadNonce]);

  const getOwnerName = (id: string) =>
    teamMembers.find((m) => m.id === id)?.name ?? 'Unassigned';

  return (
    <AgencyLayout
      activeSection="projects"
      eyebrow={
        showDemo
          ? 'Delivery Workspaces · Sample Demo Mode'
          : 'Delivery Workspaces · Live Database Projects'
      }
      title="Projects"
      subtitle={
        showDemo
          ? 'Previewing interactive sample workspaces stored in session memory only.'
          : 'Live projects connected to Supabase with milestones, Kanban tasks, files, and client portal publishing.'
      }
      openRequestsCount={openRequestsCount}
      onNavigate={onNavigate}
      headerActions={
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowDemo((v) => !v)}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/[0.14] bg-[#0B1122] px-4 text-xs font-medium text-[#F8F9FA] hover:border-[#D4AF6A]/55 hover:bg-white/[0.06] cursor-pointer"
          >
            <span>{showDemo ? 'Back to Live Projects' : 'View Sample Demo'}</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/app/requests')}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#D4AF6A] px-4 text-xs font-semibold text-[#070B16] hover:bg-[#E0BF7E] cursor-pointer"
          >
            <span>Convert Request to Project</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      }
    >
      {showDemo ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {projects.map((proj) => {
            const doneCount = proj.tasks.filter((t) => t.status === 'Done').length;
            return (
              <article
                key={proj.id}
                className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#0B1122] p-6"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-xs font-medium text-[#94A3B8]">
                        {proj.id} · Demo
                      </p>
                      <h2 className="font-editorial mt-1 text-lg font-semibold text-[#F8F9FA]">
                        {proj.name}
                      </h2>
                      <p className="mt-0.5 text-xs text-[#94A3B8]">
                        {proj.clientName} · Owner: {getOwnerName(proj.ownerId)}
                      </p>
                    </div>
                    <ProjectHealthBadge health={proj.health} />
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-[#CBD5E1]">{proj.objective}</p>
                </div>

                <div className="mt-6 flex items-center justify-between gap-4 border-t border-white/[0.08] pt-4 text-xs">
                  <span className="text-[#94A3B8] tabular-nums">
                    {proj.milestones.length} milestones · {doneCount}/{proj.tasks.length} tasks done
                  </span>

                  <button
                    type="button"
                    onClick={() => onNavigate(`/app/projects/${encodeURIComponent(proj.id)}`)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#D4AF6A] px-4 font-semibold text-[#070B16] hover:bg-[#E0BF7E] cursor-pointer"
                  >
                    <span>Open Demo</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : loading ? (
        <section className="rounded-xl border border-white/[0.08] bg-[#0B1122] px-6 py-16 text-center">
          <Loader2 className="mx-auto h-6 w-6 animate-spin text-[#D4AF6A]" aria-hidden="true" />
          <p className="mt-4 font-editorial text-sm font-medium text-[#CBD5E1]">
            Loading converted projects…
          </p>
        </section>
      ) : error ? (
        <section className="rounded-xl border border-rose-400/30 bg-rose-500/10 p-7">
          <div className="flex items-start gap-4">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-200" aria-hidden="true" />
            <div>
              <h2 className="font-editorial text-base font-semibold text-[#F8F9FA]">
                Unable to load projects
              </h2>
              <p className="mt-1 text-xs text-rose-200">{error}</p>
              <button
                type="button"
                onClick={() => setReloadNonce((n) => n + 1)}
                className="mt-4 inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-[#D4AF6A] px-4 text-xs font-semibold text-[#070B16] hover:bg-[#E0BF7E] cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Retry</span>
              </button>
            </div>
          </div>
        </section>
      ) : liveProjects.length === 0 ? (
        <section className="rounded-xl border border-white/[0.08] bg-[#0B1122] px-6 py-14 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-[#D4AF6A]/30 bg-[#D4AF6A]/10 text-[#D4AF6A]">
            <FolderOpen className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="font-editorial mt-4 text-lg font-semibold text-[#F8F9FA]">
            No converted projects yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-[#94A3B8]">
            Approve a client request scope and AI analysis in the Request Inbox, then convert it to
            create a live project workspace here.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/app/requests')}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#D4AF6A] px-5 text-xs font-semibold text-[#070B16] hover:bg-[#E0BF7E] cursor-pointer"
            >
              <span>Open Request Inbox</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setShowDemo(true)}
              className="inline-flex min-h-[40px] items-center rounded-lg border border-white/[0.14] bg-[#0B1122] px-5 text-xs font-medium text-[#F8F9FA] hover:border-[#D4AF6A]/55 cursor-pointer"
            >
              View Sample Demo
            </button>
          </div>
        </section>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {liveProjects.map((proj) => (
            <article
              key={proj.id}
              className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#0B1122] p-6"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-xs font-semibold text-[#D4AF6A]">
                      {proj.projectCode}
                    </p>
                    <h2 className="font-editorial mt-1 text-lg font-semibold text-[#F8F9FA]">
                      {proj.name}
                    </h2>
                    <p className="mt-0.5 text-xs text-[#94A3B8]">
                      {proj.clientName} · Owner: {proj.ownerName}
                    </p>
                  </div>
                  <ProjectHealthBadge health={proj.health} />
                </div>

                <p className="mt-4 line-clamp-2 text-sm leading-relaxed text-[#CBD5E1]">
                  {proj.objective}
                </p>

                <div className="mt-4">
                  <div className="flex items-center justify-between text-[11px] text-[#94A3B8]">
                    <span className="tabular-nums">
                      Milestone avg ({proj.completedMilestoneCount}/{proj.milestoneCount})
                    </span>
                    <span className="font-mono font-semibold text-[#F8F9FA] tabular-nums">
                      {proj.averageMilestoneProgress}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.1]">
                    <div
                      className="h-full rounded-full bg-[#D4AF6A]"
                      style={{ width: `${proj.averageMilestoneProgress}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-4 text-xs">
                <div className="flex flex-wrap items-center gap-2 text-[#94A3B8]">
                  <span className="tabular-nums">
                    {proj.doneTaskCount}/{proj.taskCount} tasks done
                  </span>
                  {proj.overdueTaskCount > 0 && (
                    <span className="rounded-md border border-amber-400/35 bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-200">
                      {proj.overdueTaskCount} overdue
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate(`/app/projects/${encodeURIComponent(proj.id)}`)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#D4AF6A] px-4 font-semibold text-[#070B16] hover:bg-[#E0BF7E] cursor-pointer"
                >
                  <span>Open Workspace</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </AgencyLayout>
  );
};

/* ============================================================================
   CROSS-PROJECT TASKS VIEW (/app/tasks)
   ============================================================================ */
interface AgencyTasksPageProps {
  projects: AgencyProjectRecord[];
  teamMembers: TeamMember[];
  openRequestsCount: number;
  onNavigate: (path: string) => void;
  onUpdateTaskStatus: (
    projectId: string,
    taskId: string,
    nextStatus: TaskColumnStatus
  ) => void;
}

export const AgencyTasksPage: React.FC<AgencyTasksPageProps> = ({
  projects,
  teamMembers,
  openRequestsCount,
  onNavigate,
  onUpdateTaskStatus,
}) => {
  const { activeAgency, isSupabaseConfigured } = useAuth();
  const [showDemo, setShowDemo] = useState(false);
  const [liveTasks, setLiveTasks] = useState<PersistedTaskWithProject[]>([]);
  const [agencyMembers, setAgencyMembers] = useState<PersistedAgencyMemberOption[]>([]);
  const [callerRole, setCallerRole] = useState<
    'agency_admin' | 'project_manager' | 'team_member' | null
  >(null);
  const [callerUserId, setCallerUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyTaskId, setBusyTaskId] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  const [ownerFilter, setOwnerFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState<'All' | TaskPriority>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | TaskColumnStatus>('All');

  useEffect(() => {
    let cancelled = false;
    if (showDemo) return;

    if (!isSupabaseConfigured) {
      setLiveTasks([]);
      setError('Supabase is not configured. Switch to Sample Demo to preview tasks.');
      setLoading(false);
      return;
    }

    const load = async () => {
      setLoading(true);
      setError(null);
      const res = await fetchAgencyTasksList(activeAgency?.agency_id ?? null);
      if (cancelled) return;
      if (res.error) {
        setLiveTasks([]);
        setError(res.error);
      } else {
        setLiveTasks(res.tasks);
        setAgencyMembers(res.agencyMembers);
        setCallerRole(res.callerRole);
        setCallerUserId(res.callerUserId);
      }
      setLoading(false);
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [activeAgency?.agency_id, isSupabaseConfigured, showDemo, reloadNonce]);

  const isManager = callerRole === 'agency_admin' || callerRole === 'project_manager';

  const demoTasks = useMemo(() => {
    return projects.flatMap((proj) =>
      proj.tasks.map((task) => ({
        ...task,
        projectName: proj.name,
      }))
    );
  }, [projects]);

  const filteredDemoTasks = useMemo(() => {
    return demoTasks.filter((t) => {
      if (ownerFilter !== 'All' && t.assigneeId !== ownerFilter) return false;
      if (priorityFilter !== 'All' && t.priority !== priorityFilter) return false;
      if (statusFilter !== 'All' && t.status !== statusFilter) return false;
      return true;
    });
  }, [demoTasks, ownerFilter, priorityFilter, statusFilter]);

  const filteredLiveTasks = useMemo(() => {
    return liveTasks.filter((t) => {
      if (ownerFilter === 'UNASSIGNED' && t.assigneeId) return false;
      if (
        ownerFilter !== 'All' &&
        ownerFilter !== 'UNASSIGNED' &&
        t.assigneeId !== ownerFilter
      ) {
        return false;
      }
      if (priorityFilter !== 'All' && t.priority !== priorityFilter) return false;
      if (statusFilter !== 'All' && t.status !== statusFilter) return false;
      return true;
    });
  }, [liveTasks, ownerFilter, priorityFilter, statusFilter]);

  const getDemoMemberName = (id: string) =>
    teamMembers.find((m) => m.id === id)?.name ?? 'Unassigned';

  const handleLiveStatusChange = async (
    task: PersistedTaskWithProject,
    nextStatus: TaskColumnStatus
  ) => {
    if (nextStatus === task.status) return;
    setBusyTaskId(task.id);
    setActionError(null);
    const res = await updateProjectTask({
      taskId: task.id,
      projectId: task.projectId,
      agencyId: task.agencyId,
      status: nextStatus,
      callerRole,
    });
    setBusyTaskId(null);
    if (res.error) {
      setActionError(res.error);
      return;
    }
    setLiveTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, status: nextStatus } : t))
    );
  };

  return (
    <AgencyLayout
      activeSection="tasks"
      eyebrow={
        showDemo
          ? 'Cross-Project View · Sample Demo Mode'
          : 'Cross-Project View · Live Supabase Tasks'
      }
      title="Tasks"
      subtitle={
        showDemo
          ? 'All delivery tasks across sample demo projects.'
          : 'Accessible tasks across live Supabase projects. Team members can update only their assigned tasks.'
      }
      openRequestsCount={openRequestsCount}
      onNavigate={onNavigate}
      headerActions={
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setOwnerFilter('All');
              setShowDemo((v) => !v);
            }}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/[0.14] bg-[#0B1122] px-4 text-xs font-medium text-[#F8F9FA] hover:border-[#D4AF6A]/55 hover:bg-white/[0.06] cursor-pointer"
          >
            <span>{showDemo ? 'Back to Live Tasks' : 'View Sample Demo'}</span>
          </button>
          {!showDemo && (
            <button
              type="button"
              onClick={() => setReloadNonce((n) => n + 1)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/[0.14] bg-[#0B1122] px-3.5 text-xs font-medium text-[#CBD5E1] hover:border-[#D4AF6A]/55 hover:text-[#F8F9FA] cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Refresh</span>
            </button>
          )}
        </div>
      }
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-white/[0.08] bg-[#0B1122] p-4">
          <select
            aria-label="Filter by assignee"
            value={ownerFilter}
            onChange={(e) => setOwnerFilter(e.target.value)}
            className="min-h-[38px] rounded-lg border border-white/[0.14] bg-[#0B1122] px-3 text-xs text-[#F8F9FA] focus:border-[#D4AF6A]/55 focus:outline-none"
          >
            <option value="All">All Team Members</option>
            {!showDemo && <option value="UNASSIGNED">Unassigned</option>}
            {showDemo
              ? teamMembers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))
              : agencyMembers.map((m) => (
                  <option key={m.userId} value={m.userId}>
                    {m.fullName}
                  </option>
                ))}
          </select>

          <select
            aria-label="Filter by priority"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as 'All' | TaskPriority)}
            className="min-h-[38px] rounded-lg border border-white/[0.14] bg-[#0B1122] px-3 text-xs text-[#F8F9FA] focus:border-[#D4AF6A]/55 focus:outline-none"
          >
            <option value="All">All Priorities</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          <select
            aria-label="Filter by task column"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | TaskColumnStatus)}
            className="min-h-[38px] rounded-lg border border-white/[0.14] bg-[#0B1122] px-3 text-xs text-[#F8F9FA] focus:border-[#D4AF6A]/55 focus:outline-none"
          >
            <option value="All">All Columns</option>
            {TASK_COLUMNS.map((col) => (
              <option key={col} value={col}>
                {col}
              </option>
            ))}
          </select>
        </div>

        {actionError && (
          <div
            role="alert"
            className="rounded-lg border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200"
          >
            {actionError}
          </div>
        )}

        {showDemo ? (
          <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#0B1122]">
            {filteredDemoTasks.length === 0 ? (
              <p className="p-8 text-center text-sm text-[#94A3B8]">No tasks match these filters.</p>
            ) : (
              <ul className="divide-y divide-white/[0.08]">
                {filteredDemoTasks.map((task) => (
                  <li
                    key={task.id}
                    className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <TaskPriorityBadge priority={task.priority} />
                        <span className="font-mono text-xs text-[#94A3B8]">
                          {task.projectId} · Demo
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm font-semibold text-[#F8F9FA]">{task.title}</p>
                      <p className="mt-0.5 text-xs text-[#94A3B8]">
                        {task.projectName} · Assignee: {getDemoMemberName(task.assigneeId)} · Due{' '}
                        {task.dueDate}
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <select
                        aria-label={`Status for ${task.title}`}
                        value={task.status}
                        onChange={(e) =>
                          onUpdateTaskStatus(
                            task.projectId,
                            task.id,
                            e.target.value as TaskColumnStatus
                          )
                        }
                        className="min-h-[36px] rounded-lg border border-white/[0.14] bg-[#0B1122] px-3 text-xs text-[#F8F9FA]"
                      >
                        {TASK_COLUMNS.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() =>
                          onNavigate(`/app/projects/${encodeURIComponent(task.projectId)}`)
                        }
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-white/[0.14] bg-[#0B1122] px-3 text-xs font-medium text-[#F8F9FA] hover:border-[#D4AF6A]/55 cursor-pointer"
                      >
                        <span>Board</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : loading ? (
          <section className="rounded-xl border border-white/[0.08] bg-[#0B1122] px-6 py-16 text-center">
            <Loader2 className="mx-auto h-6 w-6 animate-spin text-[#D4AF6A]" aria-hidden="true" />
            <p className="mt-4 font-editorial text-sm font-medium text-[#CBD5E1]">
              Loading live tasks…
            </p>
          </section>
        ) : error ? (
          <section className="rounded-xl border border-rose-400/30 bg-rose-500/10 p-7">
            <p className="text-sm text-rose-200">{error}</p>
            <button
              type="button"
              onClick={() => setReloadNonce((n) => n + 1)}
              className="mt-4 inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-[#D4AF6A] px-4 text-xs font-semibold text-[#070B16] hover:bg-[#E0BF7E] cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Retry</span>
            </button>
          </section>
        ) : (
          <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#0B1122]">
            {filteredLiveTasks.length === 0 ? (
              <p className="p-8 text-center text-sm text-[#94A3B8]">
                No accessible live tasks match these filters.
              </p>
            ) : (
              <ul className="divide-y divide-white/[0.08]">
                {filteredLiveTasks.map((task) => {
                  const canEdit =
                    isManager || Boolean(callerUserId && task.assigneeId === callerUserId);
                  return (
                    <li
                      key={task.id}
                      className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <TaskPriorityBadge priority={task.priority} />
                          <span className="font-mono text-xs font-semibold text-[#D4AF6A]">
                            {task.projectCode}
                          </span>
                          {task.milestoneTitle && (
                            <span className="truncate text-[11px] text-[#94A3B8]">
                              · {task.milestoneTitle}
                            </span>
                          )}
                        </div>
                        <p className="mt-1.5 text-sm font-semibold text-[#F8F9FA]">{task.title}</p>
                        <p className="mt-0.5 text-xs text-[#94A3B8]">
                          {task.projectName} · Assignee: {task.assigneeName} · Due{' '}
                          {task.dueDate ?? '—'}
                        </p>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        <select
                          aria-label={`Status for ${task.title}`}
                          value={task.status}
                          disabled={!canEdit || busyTaskId === task.id}
                          onChange={(e) =>
                            void handleLiveStatusChange(
                              task,
                              e.target.value as TaskColumnStatus
                            )
                          }
                          className="min-h-[36px] rounded-lg border border-white/[0.14] bg-[#0B1122] px-3 text-xs text-[#F8F9FA] disabled:opacity-45"
                        >
                          {TASK_COLUMNS.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          onClick={() =>
                            onNavigate(`/app/projects/${encodeURIComponent(task.projectId)}`)
                          }
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-white/[0.14] bg-[#0B1122] px-3 text-xs font-medium text-[#F8F9FA] hover:border-[#D4AF6A]/55 cursor-pointer"
                        >
                          <span>Board</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
      </div>
    </AgencyLayout>
  );
};

/* ============================================================================
   TEAM PLACEHOLDER SCREEN (/app/team)
   ============================================================================ */
export const AgencyTeamPlaceholderPage: React.FC<{
  teamMembers: TeamMember[];
  openRequestsCount: number;
  onNavigate: (path: string) => void;
}> = ({ teamMembers, openRequestsCount, onNavigate }) => (
  <AgencyLayout
    activeSection="team"
    eyebrow="Workspace Directory · Preview"
    title="Team"
    subtitle="Sample agency team roster used for task assignments across the workspace."
    openRequestsCount={openRequestsCount}
    onNavigate={onNavigate}
  >
    <div className="space-y-6">
      <div className="flex items-center gap-3 rounded-lg border border-[#D4AF6A]/30 bg-[#D4AF6A]/10 px-4 py-3 text-xs text-[#D4AF6A]">
        <Users className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>
          Directory preview · Member management, roles, and invitations will connect in a later
          release.
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {teamMembers.map((member) => (
          <div
            key={member.id}
            className="flex items-center gap-4 rounded-xl border border-white/[0.08] bg-[#0B1122] p-5"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#D4AF6A]/30 bg-[#D4AF6A]/10 font-mono text-xs font-semibold text-[#D4AF6A]">
              {member.initials}
            </div>
            <div>
              <p className="text-sm font-semibold text-[#F8F9FA]">{member.name}</p>
              <p className="text-xs font-medium text-[#D4AF6A]">{member.role}</p>
              <p className="mt-0.5 font-mono text-[11px] text-[#8F99AA]">{member.email}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  </AgencyLayout>
);

/* ============================================================================
   SETTINGS PLACEHOLDER SCREEN (/app/settings)
   ============================================================================ */
export const AgencySettingsPlaceholderPage: React.FC<{
  openRequestsCount: number;
  onNavigate: (path: string) => void;
}> = ({ openRequestsCount, onNavigate }) => (
  <AgencyLayout
    activeSection="settings"
    eyebrow="Workspace Configuration · Preview"
    title="Settings"
    subtitle="Agency workspace defaults and integration controls."
    openRequestsCount={openRequestsCount}
    onNavigate={onNavigate}
  >
    <div className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-6 sm:p-8 space-y-6">
      <div className="flex items-center gap-3 rounded-lg border border-[#D4AF6A]/30 bg-[#D4AF6A]/10 px-4 py-3 text-xs text-[#D4AF6A]">
        <Settings className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>
          Configuration preview · Organization defaults, AI provider connections, and billing
          controls are read-only in this view.
        </span>
      </div>

      <dl className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="rounded-lg border border-white/[0.08] bg-[#070B16] p-4">
          <dt className="text-xs text-[#94A3B8]">Workspace Brand</dt>
          <dd className="mt-1 text-sm font-semibold text-[#F8F9FA]">BRIEFORA AI Studio</dd>
        </div>
        <div className="rounded-lg border border-white/[0.08] bg-[#070B16] p-4">
          <dt className="text-xs text-[#94A3B8]">Security Model</dt>
          <dd className="mt-1 flex items-center gap-2 text-sm font-medium text-[#F8F9FA]">
            <ShieldCheck className="h-4 w-4 text-[#D4AF6A]" aria-hidden="true" />
            <span>Supabase Auth · Row-level security</span>
          </dd>
        </div>
      </dl>
    </div>
  </AgencyLayout>
);
