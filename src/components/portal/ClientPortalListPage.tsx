import React from 'react';
import { ArrowRight, FolderOpen, MessageCircleQuestion, Sparkles } from 'lucide-react';
import {
  ClientPortalProjectStatus,
  ClientPortalProjectSummary,
} from '../../selectors/clientPortalSelectors';
import { ClientPortalLayout } from './ClientPortalLayout';

interface ClientPortalListPageProps {
  projects: ClientPortalProjectSummary[];
  onNavigate: (path: string) => void;
}

const PORTAL_STATUS_STYLES: Record<ClientPortalProjectStatus, string> = {
  'On Track': 'border-emerald-400/35 bg-emerald-500/10 text-emerald-200',
  'In Progress': 'border-[#D4AF6A]/45 bg-[#D4AF6A]/12 text-[#EADBC2]',
  Completed: 'border-teal-400/35 bg-teal-500/10 text-teal-200',
};

export const ClientPortalListPage: React.FC<ClientPortalListPageProps> = ({
  projects,
  onNavigate,
}) => {
  return (
    <ClientPortalLayout onNavigate={onNavigate}>
      <div className="space-y-9">
        {/* Welcome Header */}
        <section className="border-b border-white/[0.08] pb-8">
          <div className="inline-flex items-center gap-2 text-xs text-[#D4AF6A]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="font-mono uppercase tracking-[0.16em]">
              Client Workspace · Demo Data
            </span>
          </div>
          <h1 className="font-editorial mt-2.5 text-3xl font-normal tracking-[-0.02em] text-[#F8F3EA] sm:text-4xl">
            Welcome to your project portal
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#A8B4CA] sm:text-[15px]">
            Review milestone progress, read published updates from your delivery team, answer open
            clarifications, and share reference files in one calm view.
          </p>
        </section>

        {/* Project List or Empty State */}
        {projects.length === 0 ? (
          <section
            aria-label="No client projects"
            className="rounded-2xl border border-[#E8D5B5]/16 bg-[#0B1122] px-6 py-14 text-center"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#D4AF6A]/35 bg-[#D4AF6A]/10 text-[#D4AF6A]">
              <FolderOpen className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="font-display mt-4 text-lg font-medium text-[#F8F3EA]">
              No active client projects yet
            </h2>
            <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-[#8E9BB3]">
              Once a submitted project brief is approved and converted by your agency team, it will
              appear here for tracking and collaboration.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('/start-project')}
              className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#D4AF6A] px-5 text-xs font-semibold text-[#070B16] hover:bg-[#DFC79F]"
            >
              <span>Submit a Project Brief</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </section>
        ) : (
          <section aria-label="Your projects" className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {projects.map((project) => (
              <article
                key={project.id}
                className="flex flex-col justify-between rounded-2xl border border-[#E8D5B5]/16 bg-[#0B1122] p-6 transition-colors hover:border-[#D4AF6A]/40 sm:p-7"
              >
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-[#D4AF6A]">{project.projectType}</p>
                      <h2 className="font-display mt-1 text-xl font-medium text-[#F8F3EA]">
                        {project.name}
                      </h2>
                      <p className="mt-0.5 text-xs text-[#8E9BB3]">{project.clientName}</p>
                    </div>

                    <span
                      className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-xs font-medium ${
                        PORTAL_STATUS_STYLES[project.status]
                      }`}
                    >
                      {project.status}
                    </span>
                  </div>

                  {/* Progress Indicator */}
                  <div className="mt-6">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#94A3BD]">Overall progress</span>
                      <span className="font-mono font-medium text-[#F8F3EA]">
                        {project.progressPercent}%
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                      <div
                        className="h-full rounded-full bg-[#D4AF6A] transition-all duration-300"
                        style={{ width: `${project.progressPercent}%` }}
                      />
                    </div>
                  </div>

                  {/* Latest Published Update */}
                  <div className="mt-6 rounded-xl border border-white/[0.07] bg-[#070B16]/65 p-4">
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8E9BB3]">
                      Latest Published Update
                    </p>
                    {project.latestPublishedUpdate ? (
                      <>
                        <p className="mt-1.5 text-xs font-medium text-[#EADBC2]">
                          {project.latestPublishedUpdate.title}
                        </p>
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#C6D1E4]">
                          {project.latestPublishedUpdate.message}
                        </p>
                        <p className="mt-2 font-mono text-[11px] text-[#7F8CA6]">
                          {project.latestPublishedUpdate.publishedAt}
                        </p>
                      </>
                    ) : (
                      <p className="mt-1.5 text-xs text-[#7F8CA6]">
                        No progress updates have been published yet.
                      </p>
                    )}
                  </div>
                </div>

                {/* Footer Row */}
                <div className="mt-6 flex items-center justify-between gap-4 border-t border-white/[0.07] pt-5">
                  {project.pendingClarificationsCount > 0 ? (
                    <span className="inline-flex items-center gap-1.5 text-xs text-amber-200">
                      <MessageCircleQuestion className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {project.pendingClarificationsCount} clarification
                        {project.pendingClarificationsCount > 1 ? 's' : ''} pending
                      </span>
                    </span>
                  ) : (
                    <span className="text-xs text-[#7F8CA6]">No pending questions</span>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      onNavigate(`/portal/projects/${encodeURIComponent(project.id)}`)
                    }
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#D4AF6A] px-4 text-xs font-semibold text-[#070B16] transition-colors hover:bg-[#DFC79F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF6A]"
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
