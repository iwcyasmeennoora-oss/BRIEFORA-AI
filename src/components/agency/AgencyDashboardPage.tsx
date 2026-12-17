import React, { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  Clock,
  FolderKanban,
  Inbox,
} from 'lucide-react';
import {
  AgencyActivityEvent,
  AgencyProjectRecord,
  AgencyRequestRecord,
  TeamMember,
} from '../../types/agencyWorkspace';
import { AgencyLayout } from './AgencyLayout';
import {
  MilestoneStatusBadge,
  ProjectHealthBadge,
  RequestStatusBadge,
} from './AgencyStatusBadges';

interface AgencyDashboardPageProps {
  requests: AgencyRequestRecord[];
  projects: AgencyProjectRecord[];
  activities: AgencyActivityEvent[];
  teamMembers: TeamMember[];
  onNavigate: (path: string) => void;
}

export const AgencyDashboardPage: React.FC<AgencyDashboardPageProps> = ({
  requests,
  projects,
  activities,
  teamMembers,
  onNavigate,
}) => {
  const todayIso = new Date().toISOString().slice(0, 10);

  const openRequestsCount = useMemo(
    () =>
      requests.filter(
        (req) => req.status !== 'Rejected' && req.status !== 'Converted'
      ).length,
    [requests]
  );

  const pendingReviewsCount = useMemo(
    () =>
      requests.filter(
        (req) =>
          req.status === 'In Review' ||
          req.status === 'Needs Clarification' ||
          req.status === 'Analysing'
      ).length,
    [requests]
  );

  const activeProjectsCount = useMemo(
    () => projects.filter((proj) => proj.health !== 'Completed').length,
    [projects]
  );

  const overdueTasksCount = useMemo(() => {
    let count = 0;
    projects.forEach((proj) => {
      proj.tasks.forEach((task) => {
        if (task.status !== 'Done' && task.dueDate && task.dueDate < todayIso) {
          count += 1;
        }
      });
    });
    return count;
  }, [projects, todayIso]);

  const recentRequests = useMemo(() => requests.slice(0, 5), [requests]);

  const upcomingMilestones = useMemo(() => {
    const all = projects.flatMap((proj) =>
      proj.milestones
        .filter((ms) => ms.status !== 'Completed')
        .map((ms) => ({
          ...ms,
          projectId: proj.id,
          projectName: proj.name,
        }))
    );
    return all.sort((a, b) => a.targetDate.localeCompare(b.targetDate)).slice(0, 5);
  }, [projects]);

  const getOwnerName = (ownerId: string) =>
    teamMembers.find((m) => m.id === ownerId)?.name ?? 'Unassigned';

  return (
    <AgencyLayout
      activeSection="dashboard"
      eyebrow="Agency Operations · Sample Data"
      title="Agency Dashboard"
      subtitle="Monitor incoming client briefs, scope reviews, active delivery milestones, and task pacing."
      openRequestsCount={openRequestsCount}
      onNavigate={onNavigate}
      headerActions={
        <button
          type="button"
          onClick={() => onNavigate('/app/requests')}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#D4AF6A] px-5 text-xs font-semibold text-[#070B16] transition-colors hover:bg-[#DFC79F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF6A]"
        >
          <span>Review Client Requests</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      }
    >
      <div className="space-y-8">
        {/* Summary Metrics Row */}
        <section aria-label="Workspace summary metrics">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <button
              type="button"
              onClick={() => onNavigate('/app/requests')}
              className="rounded-2xl border border-[#E8D5B5]/16 bg-[#0B1122] p-5 text-left transition-colors hover:border-[#D4AF6A]/45 focus-visible:outline-2 focus-visible:outline-[#D4AF6A]"
            >
              <div className="flex items-center justify-between text-xs text-[#8E9BB3]">
                <span>Open Requests</span>
                <Inbox className="h-4 w-4 text-[#D4AF6A]" aria-hidden="true" />
              </div>
              <p className="font-display mt-3 text-3xl font-semibold text-[#F8F3EA]">
                {openRequestsCount}
              </p>
              <p className="mt-1.5 text-xs text-[#7F8CA6]">In intake &amp; scoping queue</p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('/app/projects')}
              className="rounded-2xl border border-[#E8D5B5]/16 bg-[#0B1122] p-5 text-left transition-colors hover:border-[#D4AF6A]/45 focus-visible:outline-2 focus-visible:outline-[#D4AF6A]"
            >
              <div className="flex items-center justify-between text-xs text-[#8E9BB3]">
                <span>Active Projects</span>
                <FolderKanban className="h-4 w-4 text-[#D4AF6A]" aria-hidden="true" />
              </div>
              <p className="font-display mt-3 text-3xl font-semibold text-[#F8F3EA]">
                {activeProjectsCount}
              </p>
              <p className="mt-1.5 text-xs text-[#7F8CA6]">In delivery execution</p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('/app/requests')}
              className="rounded-2xl border border-[#E8D5B5]/16 bg-[#0B1122] p-5 text-left transition-colors hover:border-[#D4AF6A]/45 focus-visible:outline-2 focus-visible:outline-[#D4AF6A]"
            >
              <div className="flex items-center justify-between text-xs text-[#8E9BB3]">
                <span>Pending Reviews</span>
                <Clock className="h-4 w-4 text-[#D4AF6A]" aria-hidden="true" />
              </div>
              <p className="font-display mt-3 text-3xl font-semibold text-[#F8F3EA]">
                {pendingReviewsCount}
              </p>
              <p className="mt-1.5 text-xs text-[#7F8CA6]">Awaiting scope decision</p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('/app/tasks')}
              className="rounded-2xl border border-[#E8D5B5]/16 bg-[#0B1122] p-5 text-left transition-colors hover:border-[#D4AF6A]/45 focus-visible:outline-2 focus-visible:outline-[#D4AF6A]"
            >
              <div className="flex items-center justify-between text-xs text-[#8E9BB3]">
                <span>Overdue Tasks</span>
                <AlertTriangle
                  className={`h-4 w-4 ${
                    overdueTasksCount > 0 ? 'text-amber-300' : 'text-[#D4AF6A]'
                  }`}
                  aria-hidden="true"
                />
              </div>
              <p className="font-display mt-3 text-3xl font-semibold text-[#F8F3EA]">
                {overdueTasksCount}
              </p>
              <p className="mt-1.5 text-xs text-[#7F8CA6]">Past due date across boards</p>
            </button>
          </div>
        </section>

        {/* Main 2-Column Content */}
        <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
          {/* Left 7 Cols: Recent Client Requests + Active Projects */}
          <div className="space-y-8 xl:col-span-7">
            {/* Recent Client Requests */}
            <section
              aria-labelledby="recent-requests-heading"
              className="rounded-2xl border border-[#E8D5B5]/16 bg-[#0B1122] p-6"
            >
              <div className="flex items-center justify-between gap-4 border-b border-white/[0.07] pb-4">
                <div>
                  <h2
                    id="recent-requests-heading"
                    className="font-display text-lg font-medium text-[#F8F3EA]"
                  >
                    Recent Client Requests
                  </h2>
                  <p className="mt-0.5 text-xs text-[#7F8CA6]">
                    Sample brief intake queue · Click any row to review
                  </p>
                </div>

                <a
                  href="/app/requests"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/app/requests');
                  }}
                  className="text-xs font-medium text-[#D4AF6A] transition-colors hover:text-[#EADBC2]"
                >
                  View all
                </a>
              </div>

              <ul className="divide-y divide-white/[0.06]">
                {recentRequests.map((req) => (
                  <li key={req.id}>
                    <button
                      type="button"
                      onClick={() => onNavigate(`/app/requests/${encodeURIComponent(req.id)}`)}
                      className="flex w-full flex-col gap-2 py-4 text-left transition-colors hover:bg-white/[0.02] sm:flex-row sm:items-center sm:justify-between focus-visible:outline-2 focus-visible:outline-[#D4AF6A] rounded-lg px-2 -mx-2"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono text-xs text-[#D4AF6A]">{req.reference}</span>
                          <span className="text-xs text-[#7F8CA6]">· {req.projectType}</span>
                        </div>
                        <p className="mt-1 truncate text-sm font-medium text-[#F8F3EA]">
                          {req.clientName}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-[#94A3BD]">
                          {req.projectTitle}
                        </p>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <RequestStatusBadge status={req.status} />
                        <ArrowRight className="h-4 w-4 text-[#7F8CA6]" aria-hidden="true" />
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            </section>

            {/* Active Project Overview */}
            <section
              aria-labelledby="active-projects-heading"
              className="rounded-2xl border border-[#E8D5B5]/16 bg-[#0B1122] p-6"
            >
              <div className="flex items-center justify-between gap-4 border-b border-white/[0.07] pb-4">
                <div>
                  <h2
                    id="active-projects-heading"
                    className="font-display text-lg font-medium text-[#F8F3EA]"
                  >
                    Active Project Overview
                  </h2>
                  <p className="mt-0.5 text-xs text-[#7F8CA6]">
                    Sample active engagements · Open workspace to manage tasks
                  </p>
                </div>

                <a
                  href="/app/projects"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/app/projects');
                  }}
                  className="text-xs font-medium text-[#D4AF6A] transition-colors hover:text-[#EADBC2]"
                >
                  All projects
                </a>
              </div>

              <div className="mt-4 space-y-4">
                {projects.map((proj) => {
                  const doneCount = proj.tasks.filter((t) => t.status === 'Done').length;
                  const totalTasks = proj.tasks.length;
                  const progressPct =
                    totalTasks > 0 ? Math.round((doneCount / totalTasks) * 100) : 0;

                  return (
                    <button
                      key={proj.id}
                      type="button"
                      onClick={() => onNavigate(`/app/projects/${encodeURIComponent(proj.id)}`)}
                      className="block w-full rounded-xl border border-white/[0.08] bg-[#070B16]/65 p-4 text-left transition-colors hover:border-[#D4AF6A]/45 focus-visible:outline-2 focus-visible:outline-[#D4AF6A]"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="font-mono text-[11px] text-[#8E9BB3]">{proj.id}</p>
                          <h3 className="font-display mt-0.5 text-base font-medium text-[#F8F3EA]">
                            {proj.name}
                          </h3>
                          <p className="mt-0.5 text-xs text-[#A8B4CA]">
                            {proj.clientName} · Owner: {getOwnerName(proj.ownerId)}
                          </p>
                        </div>

                        <ProjectHealthBadge health={proj.health} />
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#94A3BD]">
                        <span>{proj.currentPhase}</span>
                        <span>
                          {doneCount}/{totalTasks} tasks done · Target {proj.targetDate}
                        </span>
                      </div>

                      <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                        <div
                          className="h-full rounded-full bg-[#D4AF6A]"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Right 5 Cols: Upcoming Milestones + Recent Activity */}
          <div className="space-y-8 xl:col-span-5">
            {/* Upcoming Milestones */}
            <section
              aria-labelledby="upcoming-milestones-heading"
              className="rounded-2xl border border-[#E8D5B5]/16 bg-[#0B1122] p-6"
            >
              <div className="flex items-center justify-between gap-4 border-b border-white/[0.07] pb-4">
                <div>
                  <h2
                    id="upcoming-milestones-heading"
                    className="font-display text-lg font-medium text-[#F8F3EA]"
                  >
                    Upcoming Milestones
                  </h2>
                  <p className="mt-0.5 text-xs text-[#7F8CA6]">
                    Next scheduled delivery checkpoints
                  </p>
                </div>
                <CalendarClock className="h-4 w-4 text-[#D4AF6A]" aria-hidden="true" />
              </div>

              {upcomingMilestones.length === 0 ? (
                <p className="mt-4 text-xs text-[#7F8CA6]">No upcoming milestones scheduled.</p>
              ) : (
                <ul className="divide-y divide-white/[0.06]">
                  {upcomingMilestones.map((ms) => (
                    <li key={ms.id} className="py-3.5">
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate(`/app/projects/${encodeURIComponent(ms.projectId)}`)
                        }
                        className="flex w-full items-start justify-between gap-3 text-left transition-colors hover:opacity-90"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-[#F8F3EA]">{ms.title}</p>
                          <p className="mt-0.5 text-xs text-[#8E9BB3]">
                            {ms.projectName} · Due {ms.targetDate}
                          </p>
                        </div>
                        <MilestoneStatusBadge status={ms.status} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Recent Activity */}
            <section
              aria-labelledby="recent-activity-heading"
              className="rounded-2xl border border-[#E8D5B5]/16 bg-[#0B1122] p-6"
            >
              <div className="border-b border-white/[0.07] pb-4">
                <h2
                  id="recent-activity-heading"
                  className="font-display text-lg font-medium text-[#F8F3EA]"
                >
                  Recent Activity
                </h2>
                <p className="mt-0.5 text-xs text-[#7F8CA6]">
                  Sample &amp; in-session activity feed
                </p>
              </div>

              <ol className="mt-5 space-y-5">
                {activities.slice(0, 6).map((event) => (
                  <li key={event.id} className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#D4AF6A]"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-medium text-[#EADBC2]">{event.type}</span>
                        <span className="font-mono text-[11px] text-[#7F8CA6]">
                          {event.timestamp}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#C6D1E4]">
                        {event.summary}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#7F8CA6]">
                        {event.actor}
                        {event.isSample ? ' · Sample data' : ' · Session'}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        </div>
      </div>
    </AgencyLayout>
  );
};
