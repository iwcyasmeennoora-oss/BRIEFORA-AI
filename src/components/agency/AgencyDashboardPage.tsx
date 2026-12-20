import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  Clock,
  FolderKanban,
  Inbox,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { fetchAgencyDashboardData } from '../../services/projects';
import {
  AgencyActivityEvent,
  AgencyProjectRecord,
  AgencyRequestRecord,
  PersistedDashboardData,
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

function formatReadableTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return iso;
  }
}

export const AgencyDashboardPage: React.FC<AgencyDashboardPageProps> = ({
  requests,
  projects,
  activities,
  teamMembers,
  onNavigate,
}) => {
  const { activeAgency, isSupabaseConfigured } = useAuth();
  const [showDemo, setShowDemo] = useState(false);
  const [liveData, setLiveData] = useState<PersistedDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  useEffect(() => {
    let cancelled = false;
    if (showDemo) return;

    if (!isSupabaseConfigured) {
      setLiveData(null);
      setError('Supabase is not configured. Switch to Sample Demo to preview the dashboard.');
      setLoading(false);
      return;
    }

    const load = async () => {
      setLoading(true);
      setError(null);
      const res = await fetchAgencyDashboardData(activeAgency?.agency_id ?? null);
      if (cancelled) return;
      if (res.error || !res.data) {
        setLiveData(null);
        setError(res.error ?? 'Unable to load live dashboard data.');
      } else {
        setLiveData(res.data);
      }
      setLoading(false);
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [activeAgency?.agency_id, isSupabaseConfigured, showDemo, reloadNonce]);

  const todayIso = new Date().toISOString().slice(0, 10);

  // Demo calculations (strictly separated from live mode)
  const demoOpenRequestsCount = useMemo(
    () => requests.filter((req) => req.status !== 'Rejected' && req.status !== 'Converted').length,
    [requests]
  );
  const demoPendingReviewsCount = useMemo(
    () =>
      requests.filter(
        (req) =>
          req.status === 'In Review' ||
          req.status === 'Needs Clarification' ||
          req.status === 'Analysing'
      ).length,
    [requests]
  );
  const demoActiveProjectsCount = useMemo(
    () => projects.filter((proj) => proj.health !== 'Completed').length,
    [projects]
  );
  const demoOverdueTasksCount = useMemo(() => {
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
  const demoUpcomingMilestones = useMemo(() => {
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

  const badgeOpenRequests = showDemo
    ? demoOpenRequestsCount
    : liveData?.openRequestsCount;

  return (
    <AgencyLayout
      activeSection="dashboard"
      eyebrow={
        showDemo
          ? 'Agency Operations · Sample Demo Mode'
          : 'Agency Operations · Live Workspace Data'
      }
      title="Agency Dashboard"
      subtitle="Monitor incoming client briefs, scope reviews, active delivery milestones, and task pacing."
      openRequestsCount={badgeOpenRequests}
      onNavigate={onNavigate}
      headerActions={
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowDemo((v) => !v)}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/[0.14] bg-[#0B1122] px-4 text-xs font-medium text-[#F8F9FA] transition-colors hover:border-[#D4AF6A]/55 hover:bg-white/[0.06] cursor-pointer"
          >
            <span>{showDemo ? 'Back to Live Dashboard' : 'View Sample Demo'}</span>
          </button>

          {!showDemo && (
            <button
              type="button"
              onClick={() => setReloadNonce((n) => n + 1)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/[0.14] bg-[#0B1122] px-3.5 text-xs font-medium text-[#CBD5E1] transition-colors hover:border-[#D4AF6A]/55 hover:text-[#F8F9FA] cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Refresh</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onNavigate('/app/requests')}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#D4AF6A] px-4 text-xs font-semibold text-[#070B16] transition-colors hover:bg-[#E0BF7E] cursor-pointer"
          >
            <span>Review Client Requests</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      }
    >
      {!showDemo && loading ? (
        <section className="rounded-xl border border-white/[0.08] bg-[#0B1122] px-6 py-16 text-center">
          <Loader2 className="mx-auto h-6 w-6 animate-spin text-[#D4AF6A]" aria-hidden="true" />
          <p className="mt-4 font-editorial text-sm font-medium text-[#CBD5E1]">
            Loading live agency dashboard…
          </p>
        </section>
      ) : !showDemo && error ? (
        <section className="rounded-xl border border-rose-400/30 bg-rose-500/10 p-7">
          <div className="flex items-start gap-4">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-200" aria-hidden="true" />
            <div>
              <h2 className="font-editorial text-base font-semibold text-[#F8F9FA]">
                Unable to load live dashboard
              </h2>
              <p className="mt-1 text-xs text-rose-200">{error}</p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => setReloadNonce((n) => n + 1)}
                  className="inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-[#D4AF6A] px-4 text-xs font-semibold text-[#070B16] hover:bg-[#E0BF7E] cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Retry</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowDemo(true)}
                  className="inline-flex min-h-[38px] items-center rounded-lg border border-white/[0.14] bg-[#0B1122] px-4 text-xs font-medium text-[#F8F9FA] hover:border-[#D4AF6A]/55 cursor-pointer"
                >
                  View Sample Demo
                </button>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <div className="space-y-8">
          {/* Summary Metrics Row */}
          <section aria-label="Workspace summary metrics">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <button
                type="button"
                onClick={() => onNavigate('/app/requests')}
                className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-5 text-left transition-colors hover:border-[#D4AF6A]/45 cursor-pointer"
              >
                <div className="flex items-center justify-between text-xs font-medium text-[#94A3B8]">
                  <span>Open Requests</span>
                  <Inbox className="h-4 w-4 text-[#D4AF6A]" aria-hidden="true" />
                </div>
                <p className="font-editorial mt-3 text-3xl font-semibold text-[#F8F9FA] tabular-nums">
                  {showDemo ? demoOpenRequestsCount : liveData?.openRequestsCount ?? 0}
                </p>
                <p className="mt-1.5 text-xs text-[#8F99AA]">In intake &amp; scoping queue</p>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('/app/projects')}
                className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-5 text-left transition-colors hover:border-[#D4AF6A]/45 cursor-pointer"
              >
                <div className="flex items-center justify-between text-xs font-medium text-[#94A3B8]">
                  <span>Active Projects</span>
                  <FolderKanban className="h-4 w-4 text-[#D4AF6A]" aria-hidden="true" />
                </div>
                <p className="font-editorial mt-3 text-3xl font-semibold text-[#F8F9FA] tabular-nums">
                  {showDemo ? demoActiveProjectsCount : liveData?.activeProjectsCount ?? 0}
                </p>
                <p className="mt-1.5 text-xs text-[#8F99AA]">In delivery execution</p>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('/app/requests')}
                className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-5 text-left transition-colors hover:border-[#D4AF6A]/45 cursor-pointer"
              >
                <div className="flex items-center justify-between text-xs font-medium text-[#94A3B8]">
                  <span>Pending Reviews</span>
                  <Clock className="h-4 w-4 text-[#D4AF6A]" aria-hidden="true" />
                </div>
                <p className="font-editorial mt-3 text-3xl font-semibold text-[#F8F9FA] tabular-nums">
                  {showDemo ? demoPendingReviewsCount : liveData?.pendingReviewsCount ?? 0}
                </p>
                <p className="mt-1.5 text-xs text-[#8F99AA]">Awaiting scope decision</p>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('/app/tasks')}
                className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-5 text-left transition-colors hover:border-[#D4AF6A]/45 cursor-pointer"
              >
                <div className="flex items-center justify-between text-xs font-medium text-[#94A3B8]">
                  <span>Overdue Tasks</span>
                  <AlertTriangle
                    className={`h-4 w-4 ${
                      (showDemo ? demoOverdueTasksCount : liveData?.overdueTasksCount ?? 0) > 0
                        ? 'text-amber-200'
                        : 'text-[#D4AF6A]'
                    }`}
                    aria-hidden="true"
                  />
                </div>
                <p className="font-editorial mt-3 text-3xl font-semibold text-[#F8F9FA] tabular-nums">
                  {showDemo ? demoOverdueTasksCount : liveData?.overdueTasksCount ?? 0}
                </p>
                <p className="mt-1.5 text-xs text-[#8F99AA]">Past due date across boards</p>
              </button>
            </div>
          </section>

          {/* Main 2-Column Content */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            {/* Left 7 Cols */}
            <div className="space-y-6 xl:col-span-7">
              {/* Recent Client Requests */}
              <section
                aria-labelledby="recent-requests-heading"
                className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-6"
              >
                <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
                  <div>
                    <h2
                      id="recent-requests-heading"
                      className="font-editorial text-base font-semibold text-[#F8F9FA]"
                    >
                      Recent Client Requests
                    </h2>
                    <p className="mt-0.5 text-xs text-[#94A3B8]">
                      {showDemo
                        ? 'Sample brief intake queue · Click any row to review'
                        : 'Live Supabase intake queue · Click any row to review'}
                    </p>
                  </div>

                  <a
                    href="/app/requests"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/app/requests');
                    }}
                    className="text-xs font-semibold text-[#D4AF6A] transition-colors hover:text-[#E0BF7E]"
                  >
                    View all
                  </a>
                </div>

                {showDemo ? (
                  <ul className="divide-y divide-white/[0.08]">
                    {requests.slice(0, 5).map((req) => (
                      <li key={req.id}>
                        <button
                          type="button"
                          onClick={() => onNavigate(`/app/requests/${encodeURIComponent(req.id)}`)}
                          className="flex w-full flex-col gap-2 py-4 text-left transition-colors hover:bg-[#070B16] sm:flex-row sm:items-center sm:justify-between rounded-lg px-2 -mx-2 cursor-pointer"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
                              <span className="font-mono font-medium text-[#D4AF6A]">
                                {req.reference}
                              </span>
                              <span aria-hidden="true" className="text-[#667085]">·</span>
                              <span>{req.projectType}</span>
                            </div>
                            <p className="mt-1 truncate text-sm font-semibold text-[#F8F9FA]">
                              {req.clientName}
                            </p>
                            <p className="mt-0.5 truncate text-xs text-[#94A3B8]">
                              {req.projectTitle}
                            </p>
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            <RequestStatusBadge status={req.status} />
                            <ArrowRight className="h-4 w-4 text-[#667085]" aria-hidden="true" />
                          </div>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (liveData?.recentRequests.length ?? 0) === 0 ? (
                  <p className="mt-5 text-xs text-[#94A3B8]">
                    No client requests submitted to this agency yet.
                  </p>
                ) : (
                  <ul className="divide-y divide-white/[0.08]">
                    {liveData?.recentRequests.map((req) => (
                      <li key={req.id}>
                        <button
                          type="button"
                          onClick={() => onNavigate(`/app/requests/${encodeURIComponent(req.id)}`)}
                          className="flex w-full flex-col gap-2 py-4 text-left transition-colors hover:bg-[#070B16] sm:flex-row sm:items-center sm:justify-between rounded-lg px-2 -mx-2 cursor-pointer"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
                              <span className="font-mono font-medium text-[#D4AF6A]">
                                {req.referenceCode}
                              </span>
                              <span aria-hidden="true" className="text-[#667085]">·</span>
                              <span>{req.projectType}</span>
                            </div>
                            <p className="mt-1 truncate text-sm font-semibold text-[#F8F9FA]">
                              {req.businessName}
                            </p>
                            <p className="mt-0.5 truncate text-xs text-[#94A3B8]">
                              {req.whatToBuild}
                            </p>
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            <RequestStatusBadge status={req.status} />
                            <ArrowRight className="h-4 w-4 text-[#667085]" aria-hidden="true" />
                          </div>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              {/* Active Project Overview */}
              <section
                aria-labelledby="active-projects-heading"
                className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-6"
              >
                <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
                  <div>
                    <h2
                      id="active-projects-heading"
                      className="font-editorial text-base font-semibold text-[#F8F9FA]"
                    >
                      Active Project Overview
                    </h2>
                    <p className="mt-0.5 text-xs text-[#94A3B8]">
                      {showDemo
                        ? 'Sample active engagements · Open workspace to manage tasks'
                        : 'Live Supabase projects · Shows manual milestone progress & task totals'}
                    </p>
                  </div>

                  <a
                    href="/app/projects"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/app/projects');
                    }}
                    className="text-xs font-semibold text-[#D4AF6A] transition-colors hover:text-[#E0BF7E]"
                  >
                    All projects
                  </a>
                </div>

                <div className="mt-4 space-y-3">
                  {showDemo ? (
                    projects.map((proj) => {
                      const doneCount = proj.tasks.filter((t) => t.status === 'Done').length;
                      const totalTasks = proj.tasks.length;
                      const progressPct =
                        totalTasks > 0 ? Math.round((doneCount / totalTasks) * 100) : 0;

                      return (
                        <button
                          key={proj.id}
                          type="button"
                          onClick={() => onNavigate(`/app/projects/${encodeURIComponent(proj.id)}`)}
                          className="block w-full rounded-lg border border-white/[0.08] bg-[#070B16] p-4 text-left transition-colors hover:border-[#D4AF6A]/45 cursor-pointer"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <p className="font-mono text-[11px] font-medium text-[#94A3B8]">
                                {proj.id} · Demo
                              </p>
                              <h3 className="font-editorial mt-0.5 text-sm font-semibold text-[#F8F9FA]">
                                {proj.name}
                              </h3>
                              <p className="mt-0.5 text-xs text-[#94A3B8]">
                                {proj.clientName} · Owner: {getOwnerName(proj.ownerId)}
                              </p>
                            </div>
                            <ProjectHealthBadge health={proj.health} />
                          </div>

                          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#94A3B8]">
                            <span>{proj.currentPhase}</span>
                            <span className="tabular-nums">
                              {doneCount}/{totalTasks} tasks done · Target {proj.targetDate}
                            </span>
                          </div>

                          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.1]">
                            <div
                              className="h-full rounded-full bg-[#D4AF6A]"
                              style={{ width: `${progressPct}%` }}
                            />
                          </div>
                        </button>
                      );
                    })
                  ) : (liveData?.projects.length ?? 0) === 0 ? (
                    <p className="text-xs text-[#94A3B8]">
                      No live projects yet. Approve a client brief and convert it from the Request
                      Inbox.
                    </p>
                  ) : (
                    liveData?.projects.map((proj) => (
                      <button
                        key={proj.id}
                        type="button"
                        onClick={() => onNavigate(`/app/projects/${encodeURIComponent(proj.id)}`)}
                        className="block w-full rounded-lg border border-white/[0.08] bg-[#070B16] p-4 text-left transition-colors hover:border-[#D4AF6A]/45 cursor-pointer"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="font-mono text-[11px] font-medium text-[#D4AF6A]">
                              {proj.projectCode}
                            </p>
                            <h3 className="font-editorial mt-0.5 text-sm font-semibold text-[#F8F9FA]">
                              {proj.name}
                            </h3>
                            <p className="mt-0.5 text-xs text-[#94A3B8]">
                              {proj.clientName} · Owner: {proj.ownerName}
                            </p>
                          </div>
                          <ProjectHealthBadge health={proj.health} />
                        </div>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#94A3B8]">
                          <span className="tabular-nums">
                            Milestone avg:{' '}
                            <strong className="font-semibold text-[#F8F9FA]">
                              {proj.averageMilestoneProgress}%
                            </strong>{' '}
                            ({proj.completedMilestoneCount}/{proj.milestoneCount})
                          </span>
                          <span className="tabular-nums">
                            {proj.doneTaskCount}/{proj.taskCount} tasks done
                            {proj.overdueTaskCount > 0 ? ` · ${proj.overdueTaskCount} overdue` : ''}
                          </span>
                        </div>

                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.1]">
                          <div
                            className="h-full rounded-full bg-[#D4AF6A]"
                            style={{ width: `${proj.averageMilestoneProgress}%` }}
                          />
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </section>
            </div>

            {/* Right 5 Cols */}
            <div className="space-y-6 xl:col-span-5">
              {/* Upcoming Milestones */}
              <section
                aria-labelledby="upcoming-milestones-heading"
                className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-6"
              >
                <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
                  <div>
                    <h2
                      id="upcoming-milestones-heading"
                      className="font-editorial text-base font-semibold text-[#F8F9FA]"
                    >
                      Upcoming Milestones
                    </h2>
                    <p className="mt-0.5 text-xs text-[#94A3B8]">
                      Next scheduled delivery checkpoints
                    </p>
                  </div>
                  <CalendarClock className="h-4 w-4 text-[#D4AF6A]" aria-hidden="true" />
                </div>

                {showDemo ? (
                  demoUpcomingMilestones.length === 0 ? (
                    <p className="mt-4 text-xs text-[#94A3B8]">No upcoming milestones scheduled.</p>
                  ) : (
                    <ul className="divide-y divide-white/[0.08]">
                      {demoUpcomingMilestones.map((ms) => (
                        <li key={ms.id} className="py-3.5">
                          <button
                            type="button"
                            onClick={() =>
                              onNavigate(`/app/projects/${encodeURIComponent(ms.projectId)}`)
                            }
                            className="flex w-full items-start justify-between gap-3 text-left transition-opacity hover:opacity-85 cursor-pointer"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-[#F8F9FA]">
                                {ms.title}
                              </p>
                              <p className="mt-0.5 text-xs text-[#94A3B8]">
                                {ms.projectName} · Due {ms.targetDate}
                              </p>
                            </div>
                            <MilestoneStatusBadge status={ms.status} />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )
                ) : (liveData?.upcomingMilestones.length ?? 0) === 0 ? (
                  <p className="mt-4 text-xs text-[#94A3B8]">No upcoming milestones scheduled.</p>
                ) : (
                  <ul className="divide-y divide-white/[0.08]">
                    {liveData?.upcomingMilestones.map((ms) => (
                      <li key={ms.id} className="py-3.5">
                        <button
                          type="button"
                          onClick={() =>
                            onNavigate(`/app/projects/${encodeURIComponent(ms.projectId)}`)
                          }
                          className="flex w-full items-start justify-between gap-3 text-left transition-opacity hover:opacity-85 cursor-pointer"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-[#F8F9FA]">
                              {ms.title}
                            </p>
                            <p className="mt-0.5 text-xs text-[#94A3B8] tabular-nums">
                              {ms.projectName} · Due {ms.targetDate} · {ms.completionProgress}%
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
                className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-6"
              >
                <div className="border-b border-white/[0.08] pb-4">
                  <h2
                    id="recent-activity-heading"
                    className="font-editorial text-base font-semibold text-[#F8F9FA]"
                  >
                    Recent Activity
                  </h2>
                  <p className="mt-0.5 text-xs text-[#94A3B8]">
                    {showDemo ? 'Sample & in-session activity feed' : 'Live Supabase activity log'}
                  </p>
                </div>

                {showDemo ? (
                  <ol className="mt-5 space-y-4">
                    {activities.slice(0, 6).map((event) => (
                      <li key={event.id} className="flex items-start gap-3">
                        <span
                          aria-hidden="true"
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D4AF6A]"
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-semibold text-[#F8F9FA]">{event.type}</span>
                            <span className="font-mono text-[11px] text-[#8F99AA]">
                              {event.timestamp}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs leading-relaxed text-[#CBD5E1]">
                            {event.summary}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#8F99AA]">
                            {event.actor}
                            {event.isSample ? ' · Sample data' : ' · Session'}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                ) : (liveData?.recentActivities.length ?? 0) === 0 ? (
                  <p className="mt-4 text-xs text-[#94A3B8]">No live activity logged yet.</p>
                ) : (
                  <ol className="mt-5 space-y-4">
                    {liveData?.recentActivities.slice(0, 8).map((event) => (
                      <li key={event.id} className="flex items-start gap-3">
                        <span
                          aria-hidden="true"
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D4AF6A]"
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-semibold text-[#F8F9FA]">
                              {event.eventType}
                            </span>
                            <span className="font-mono text-[11px] text-[#8F99AA]">
                              {formatReadableTime(event.createdAt)}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs leading-relaxed text-[#CBD5E1]">
                            {event.summary}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#8F99AA]">
                            {event.actorName} ·{' '}
                            {event.isClientVisible ? 'Client visible' : 'Internal'}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                )}
              </section>
            </div>
          </div>
        </div>
      )}
    </AgencyLayout>
  );
};
