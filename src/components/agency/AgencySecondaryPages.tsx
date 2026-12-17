import React, { useMemo, useState } from 'react';
import { ArrowRight, Settings, ShieldCheck, Users } from 'lucide-react';
import {
  AgencyProjectRecord,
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
  const getOwnerName = (id: string) =>
    teamMembers.find((m) => m.id === id)?.name ?? 'Unassigned';

  return (
    <AgencyLayout
      activeSection="projects"
      eyebrow="Delivery Workspaces · Sample & Session Data"
      title="Projects"
      subtitle="Select an active engagement to manage milestones, tasks, and delivery activity."
      openRequestsCount={openRequestsCount}
      onNavigate={onNavigate}
      headerActions={
        <button
          type="button"
          onClick={() => onNavigate('/app/requests')}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#D4AF6A]/45 bg-[#0F172D] px-4 text-xs font-medium text-[#EADBC2] hover:border-[#D4AF6A]"
        >
          <span>Convert Request to Project</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      }
    >
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {projects.map((proj) => {
          const doneCount = proj.tasks.filter((t) => t.status === 'Done').length;
          return (
            <article
              key={proj.id}
              className="flex flex-col justify-between rounded-2xl border border-[#E8D5B5]/16 bg-[#0B1122] p-6"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-xs text-[#D4AF6A]">{proj.id}</p>
                    <h2 className="font-display mt-1 text-lg font-medium text-[#F8F3EA]">
                      {proj.name}
                    </h2>
                    <p className="mt-0.5 text-xs text-[#94A3BD]">
                      {proj.clientName} · Owner: {getOwnerName(proj.ownerId)}
                    </p>
                  </div>
                  <ProjectHealthBadge health={proj.health} />
                </div>

                <p className="mt-4 text-sm leading-relaxed text-[#C6D1E4]">{proj.objective}</p>
              </div>

              <div className="mt-6 flex items-center justify-between gap-4 border-t border-white/[0.07] pt-4 text-xs">
                <span className="text-[#8E9BB3]">
                  {proj.milestones.length} milestones · {doneCount}/{proj.tasks.length} tasks done
                </span>

                <button
                  type="button"
                  onClick={() => onNavigate(`/app/projects/${encodeURIComponent(proj.id)}`)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#D4AF6A] px-4 font-semibold text-[#070B16] hover:bg-[#DFC79F]"
                >
                  <span>Open Workspace</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </article>
          );
        })}
      </div>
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
  const [ownerFilter, setOwnerFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState<'All' | TaskPriority>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | TaskColumnStatus>('All');

  const allTasks = useMemo(() => {
    return projects.flatMap((proj) =>
      proj.tasks.map((task) => ({
        ...task,
        projectName: proj.name,
      }))
    );
  }, [projects]);

  const filteredTasks = useMemo(() => {
    return allTasks.filter((t) => {
      if (ownerFilter !== 'All' && t.assigneeId !== ownerFilter) return false;
      if (priorityFilter !== 'All' && t.priority !== priorityFilter) return false;
      if (statusFilter !== 'All' && t.status !== statusFilter) return false;
      return true;
    });
  }, [allTasks, ownerFilter, priorityFilter, statusFilter]);

  const getMemberName = (id: string) =>
    teamMembers.find((m) => m.id === id)?.name ?? 'Unassigned';

  return (
    <AgencyLayout
      activeSection="tasks"
      eyebrow="Cross-Project View · Sample & Session Data"
      title="Tasks"
      subtitle="All delivery tasks across active projects in the current session."
      openRequestsCount={openRequestsCount}
      onNavigate={onNavigate}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#E8D5B5]/16 bg-[#0B1122] p-5">
          <select
            aria-label="Filter by assignee"
            value={ownerFilter}
            onChange={(e) => setOwnerFilter(e.target.value)}
            className="min-h-[40px] rounded-xl border border-white/12 bg-[#070B16]/85 px-3.5 text-xs text-[#F8F3EA]"
          >
            <option value="All">All Team Members</option>
            {teamMembers.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by priority"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as 'All' | TaskPriority)}
            className="min-h-[40px] rounded-xl border border-white/12 bg-[#070B16]/85 px-3.5 text-xs text-[#F8F3EA]"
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
            className="min-h-[40px] rounded-xl border border-white/12 bg-[#070B16]/85 px-3.5 text-xs text-[#F8F3EA]"
          >
            <option value="All">All Columns</option>
            {TASK_COLUMNS.map((col) => (
              <option key={col} value={col}>
                {col}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#E8D5B5]/16 bg-[#0B1122]">
          {filteredTasks.length === 0 ? (
            <p className="p-8 text-center text-sm text-[#8E9BB3]">No tasks match these filters.</p>
          ) : (
            <ul className="divide-y divide-white/[0.06]">
              {filteredTasks.map((task) => (
                <li
                  key={task.id}
                  className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <TaskPriorityBadge priority={task.priority} />
                      <span className="font-mono text-xs text-[#8E9BB3]">{task.projectId}</span>
                    </div>
                    <p className="mt-1.5 text-sm font-medium text-[#F8F3EA]">{task.title}</p>
                    <p className="mt-0.5 text-xs text-[#94A3BD]">
                      {task.projectName} · Assignee: {getMemberName(task.assigneeId)} · Due{' '}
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
                      className="min-h-[38px] rounded-lg border border-white/12 bg-[#070B16]/85 px-3 text-xs text-[#F8F3EA]"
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
                      className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-white/12 px-3 text-xs text-[#EADBC2] hover:border-[#D4AF6A]/45"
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
    eyebrow="Workspace Directory · Placeholder"
    title="Team"
    subtitle="Sample agency team roster used for task assignments across the workspace."
    openRequestsCount={openRequestsCount}
    onNavigate={onNavigate}
  >
    <div className="space-y-6">
      <div className="flex items-center gap-3 rounded-xl border border-[#D4AF6A]/30 bg-[#0B1122] px-4 py-3 text-xs text-[#EADBC2]">
        <Users className="h-4 w-4 shrink-0 text-[#D4AF6A]" aria-hidden="true" />
        <span>
          Phase 5 placeholder view · Member management, roles, and invitations will connect in a
          later phase.
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {teamMembers.map((member) => (
          <div
            key={member.id}
            className="flex items-center gap-4 rounded-2xl border border-[#E8D5B5]/16 bg-[#0B1122] p-5"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#D4AF6A]/45 bg-[#D4AF6A]/12 font-mono text-xs font-semibold text-[#D4AF6A]">
              {member.initials}
            </div>
            <div>
              <p className="text-sm font-medium text-[#F8F3EA]">{member.name}</p>
              <p className="text-xs text-[#D4AF6A]">{member.role}</p>
              <p className="mt-0.5 font-mono text-[11px] text-[#7F8CA6]">{member.email}</p>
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
    eyebrow="Workspace Configuration · Placeholder"
    title="Settings"
    subtitle="Agency workspace defaults and integration placeholders."
    openRequestsCount={openRequestsCount}
    onNavigate={onNavigate}
  >
    <div className="rounded-2xl border border-[#E8D5B5]/16 bg-[#0B1122] p-6 sm:p-8 space-y-6">
      <div className="flex items-center gap-3 rounded-xl border border-[#D4AF6A]/30 bg-[#070B16]/75 px-4 py-3 text-xs text-[#EADBC2]">
        <Settings className="h-4 w-4 shrink-0 text-[#D4AF6A]" aria-hidden="true" />
        <span>
          Phase 5 placeholder view · Persistent settings, AI provider connections, and billing
          controls are not active in this frontend demonstration.
        </span>
      </div>

      <dl className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="rounded-xl border border-white/[0.08] bg-[#070B16]/60 p-4">
          <dt className="text-xs text-[#7F8CA6]">Workspace Brand</dt>
          <dd className="mt-1 text-sm font-medium text-[#F8F3EA]">BRIEFORA AI Studio (Demo)</dd>
        </div>
        <div className="rounded-xl border border-white/[0.08] bg-[#070B16]/60 p-4">
          <dt className="text-xs text-[#7F8CA6]">Persistence Mode</dt>
          <dd className="mt-1 flex items-center gap-2 text-sm text-[#EADBC2]">
            <ShieldCheck className="h-4 w-4 text-[#D4AF6A]" aria-hidden="true" />
            <span>In-session React state only</span>
          </dd>
        </div>
      </dl>
    </div>
  </AgencyLayout>
);
