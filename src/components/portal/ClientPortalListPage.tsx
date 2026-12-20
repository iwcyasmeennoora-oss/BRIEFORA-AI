import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  FolderOpen,
  Loader2,
  MessageCircleQuestion,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  ClientPortalProjectStatus,
  ClientPortalProjectSummary,
} from '../../selectors/clientPortalSelectors';
import { fetchClientPortalProjectsFromDb } from '../../services/projects';
import { ClientPortalLayout } from './ClientPortalLayout';

interface ClientPortalListPageProps {
  demoProjects: ClientPortalProjectSummary[];
  onNavigate: (path: string) => void;
}

const PORTAL_STATUS_STYLES: Record<ClientPortalProjectStatus, string> = {
  'On Track': 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200',
  'In Progress': 'border-[#D4AF6A]/30 bg-[#D4AF6A]/10 text-[#D4AF6A]',
  Completed: 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200',
};

export const ClientPortalListPage: React.FC<ClientPortalListPageProps> = ({
  demoProjects,
  onNavigate,
}) => {
  const { isSupabaseConfigured } = useAuth();
  const [showDemo, setShowDemo] = useState(false);
  const [liveProjects, setLiveProjects] = useState<ClientPortalProjectSummary[]>([]);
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
      setError('Database configuration is missing. You can preview the Sample Demo instead.');
      setLoading(false);
      return;
    }

    const load = async () => {
      setLoading(true);
      setError(null);

      const res = await fetchClientPortalProjectsFromDb();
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
  }, [isSupabaseConfigured, showDemo, reloadNonce]);

  const displayedProjects = showDemo ? demoProjects : liveProjects;

  return (
    <ClientPortalLayout isDemoMode={showDemo} onNavigate={onNavigate}>
      <div className="space-y-9">
        {/* Welcome Header */}
        <section className="flex flex-col gap-5 border-b border-white/[0.08] pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 text-xs text-[#D4AF6A]">
              {showDemo ? (
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span className="font-mono uppercase tracking-[0.14em]">
                {showDemo
                  ? 'Client Workspace · Sample Demo Preview'
                  : 'Client Workspace · Your Saved Projects'}
              </span>
            </div>
            <h1 className="font-editorial mt-2.5 text-3xl font-semibold tracking-[-0.02em] text-[#F8F9FA] sm:text-4xl">
              Welcome to your project portal
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#CBD5E1] sm:text-[15px]">
              Review milestone progress, read published updates from your delivery team, answer open
              clarifications, and share project feedback in one calm view.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowDemo((v) => !v)}
            className="inline-flex min-h-[40px] w-fit shrink-0 items-center gap-2 rounded-lg border border-white/[0.14] bg-[#0B1122] px-4 text-xs font-medium text-[#F8F9FA] transition-colors hover:bg-white/[0.06] cursor-pointer"
          >
            <span>{showDemo ? 'Back to My Projects' : 'View Sample Demo'}</span>
          </button>
        </section>

        {!showDemo && loading ? (
          <section className="rounded-xl border border-white/[0.08] bg-[#0B1122] px-6 py-16 text-center">
            <Loader2 className="mx-auto h-7 w-7 animate-spin text-[#D4AF6A]" aria-hidden="true" />
            <p className="mt-4 font-editorial text-sm font-medium text-[#F8F9FA]">
              Loading your client projects…
            </p>
          </section>
        ) : !showDemo && error ? (
          <section className="rounded-xl border border-rose-400/30 bg-rose-500/10 p-7">
            <div className="flex items-start gap-4">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-200" aria-hidden="true" />
              <div>
                <h2 className="font-editorial text-base font-semibold text-[#F8F9FA]">
                  Unable to load your projects
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-rose-200">{error}</p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setReloadNonce((n) => n + 1)}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#D4AF6A] px-4 text-xs font-medium text-[#070B16] hover:bg-[#E0BF7E] cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Retry</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowDemo(true)}
                    className="inline-flex min-h-[40px] items-center rounded-lg border border-white/[0.14] bg-[#0B1122] px-4 text-xs font-medium text-[#F8F9FA] hover:bg-white/[0.06] cursor-pointer"
                  >
                    View Sample Demo
                  </button>
                </div>
              </div>
            </div>
          </section>
        ) : displayedProjects.length === 0 ? (
          <section
            aria-label="No client projects"
            className="rounded-xl border border-white/[0.08] bg-[#0B1122] px-6 py-14 text-center"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#D4AF6A]/30 bg-[#D4AF6A]/10 text-[#D4AF6A]">
              <FolderOpen className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="font-editorial mt-4 text-lg font-semibold text-[#F8F9FA]">
              No active client projects yet
            </h2>
            <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-[#94A3B8]">
              Once a project brief you submitted is approved and converted by your agency team, it
              will appear here for milestone tracking and collaboration.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('/start-project')}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#D4AF6A] px-5 text-xs font-medium text-[#070B16] hover:bg-[#E0BF7E] cursor-pointer"
              >
                <span>Submit a Project Brief</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setShowDemo(true)}
                className="inline-flex min-h-[42px] items-center rounded-lg border border-white/[0.14] bg-[#0B1122] px-5 text-xs font-medium text-[#F8F9FA] hover:bg-white/[0.06] cursor-pointer"
              >
                Preview Sample Demo
              </button>
            </div>
          </section>
        ) : (
          <section aria-label="Your projects" className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {displayedProjects.map((project) => (
              <article
                key={project.id}
                className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#0B1122] p-6 transition-colors hover:border-[#D4AF6A]/30 sm:p-7"
              >
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#D4AF6A]">
                        {project.projectType}
                        {showDemo ? ' · Sample Demo' : ''}
                      </p>
                      <h2 className="font-editorial mt-1 text-xl font-semibold text-[#F8F9FA]">
                        {project.name}
                      </h2>
                      <p className="mt-0.5 text-xs text-[#94A3B8]">{project.clientName}</p>
                    </div>

                    <span
                      className={`inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-medium ${
                        PORTAL_STATUS_STYLES[project.status]
                      }`}
                    >
                      {project.status}
                    </span>
                  </div>

                  {/* Progress Indicator */}
                  <div className="mt-6">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#94A3B8]">Overall progress</span>
                      <span className="font-mono font-semibold text-[#F8F9FA] tabular-nums">
                        {project.progressPercent}%
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.1]">
                      <div
                        className="h-full rounded-full bg-[#D4AF6A] transition-all duration-300"
                        style={{ width: `${project.progressPercent}%` }}
                      />
                    </div>
                  </div>

                  {/* Latest Published Update */}
                  <div className="mt-6 rounded-lg border border-white/[0.08] bg-[#070B16] p-4">
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#94A3B8]">
                      Latest Published Update
                    </p>
                    {project.latestPublishedUpdate ? (
                      <>
                        <p className="mt-1.5 text-xs font-semibold text-[#F8F9FA]">
                          {project.latestPublishedUpdate.title}
                        </p>
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#CBD5E1]">
                          {project.latestPublishedUpdate.message}
                        </p>
                        <p className="mt-2 font-mono text-[11px] text-[#8F99AA] tabular-nums">
                          {project.latestPublishedUpdate.publishedAt}
                        </p>
                      </>
                    ) : (
                      <p className="mt-1.5 text-xs text-[#8F99AA]">
                        No progress updates have been published yet.
                      </p>
                    )}
                  </div>
                </div>

                {/* Footer Row */}
                <div className="mt-6 flex items-center justify-between gap-4 border-t border-white/[0.08] pt-5">
                  {project.pendingClarificationsCount > 0 ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-200">
                      <MessageCircleQuestion className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className="tabular-nums">
                        {project.pendingClarificationsCount} clarification
                        {project.pendingClarificationsCount > 1 ? 's' : ''} pending
                      </span>
                    </span>
                  ) : (
                    <span className="text-xs text-[#8F99AA]">No pending questions</span>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      onNavigate(`/portal/projects/${encodeURIComponent(project.id)}`)
                    }
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#D4AF6A] px-4 text-xs font-medium text-[#070B16] transition-colors hover:bg-[#E0BF7E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF6A] cursor-pointer"
                  >
                    <span>Open Project</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </section>
        )}
      </div>
    </ClientPortalLayout>
  );
};
