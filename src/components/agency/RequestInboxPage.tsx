import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Clock,
  Eye,
  Loader2,
  RefreshCw,
  Search,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  fetchStaffClientRequestsList,
  type StaffRequestAnalysisSummary,
} from '../../services/aiAnalyses';
import {
  ALL_REQUEST_STATUSES,
  AgencyRequestRecord,
  RequestStatus,
} from '../../types/agencyWorkspace';
import { getProjectTypeLabel } from '../../utils/briefValidation';
import { AgencyLayout } from './AgencyLayout';
import { RequestStatusBadge } from './AgencyStatusBadges';

interface RequestInboxPageProps {
  requests: AgencyRequestRecord[];
  onNavigate: (path: string) => void;
}

export const RequestInboxPage: React.FC<RequestInboxPageProps> = ({
  requests: demoRequests,
  onNavigate,
}) => {
  const { activeAgency } = useAuth();
  const [viewMode, setViewMode] = useState<'live' | 'demo'>('live');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | RequestStatus>('All');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [liveItems, setLiveItems] = useState<StaffRequestAnalysisSummary[]>([]);
  const [reloadNonce, setReloadNonce] = useState(0);

  useEffect(() => {
    if (viewMode !== 'live') return;
    let cancelled = false;

    const loadRequests = async () => {
      setLoading(true);
      setError(null);
      const res = await fetchStaffClientRequestsList(activeAgency?.agency_id);
      if (cancelled) return;
      setLoading(false);
      if (res.error) {
        setError(res.error);
        setLiveItems([]);
        return;
      }
      setLiveItems(res.items);
    };

    void loadRequests();
    return () => {
      cancelled = true;
    };
  }, [viewMode, activeAgency?.agency_id, reloadNonce]);

  const openRequestsCount = useMemo(() => {
    if (viewMode === 'demo') {
      return demoRequests.filter((r) => r.status !== 'Rejected' && r.status !== 'Converted').length;
    }
    return liveItems.filter(
      (item) => item.request.status !== 'Rejected' && item.request.status !== 'Converted'
    ).length;
  }, [viewMode, demoRequests, liveItems]);

  const filteredLive = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return liveItems.filter(({ request }) => {
      const matchesStatus = statusFilter === 'All' || request.status === statusFilter;
      if (!matchesStatus) return false;
      if (!query) return true;
      return (
        request.referenceCode.toLowerCase().includes(query) ||
        request.businessName.toLowerCase().includes(query) ||
        request.whatToBuild.toLowerCase().includes(query) ||
        getProjectTypeLabel(request.projectType).toLowerCase().includes(query)
      );
    });
  }, [liveItems, searchQuery, statusFilter]);

  const filteredDemo = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return demoRequests.filter((req) => {
      const matchesStatus = statusFilter === 'All' || req.status === statusFilter;
      if (!matchesStatus) return false;
      if (!query) return true;
      return (
        req.reference.toLowerCase().includes(query) ||
        req.clientName.toLowerCase().includes(query) ||
        req.projectTitle.toLowerCase().includes(query) ||
        req.projectType.toLowerCase().includes(query)
      );
    });
  }, [demoRequests, searchQuery, statusFilter]);

  const totalCount = viewMode === 'live' ? liveItems.length : demoRequests.length;
  const hasResults = viewMode === 'live' ? filteredLive.length > 0 : filteredDemo.length > 0;

  return (
    <AgencyLayout
      activeSection="requests"
      eyebrow={
        viewMode === 'live'
          ? 'Intake Queue · Live Supabase Database'
          : 'Intake Queue · Sample Demo Preview'
      }
      title="Client Requests"
      subtitle="Search, filter, and review incoming client project briefs prior to scope approval and project conversion."
      openRequestsCount={openRequestsCount}
      onNavigate={onNavigate}
      headerActions={
        <div className="flex flex-wrap items-center gap-2.5">
          {viewMode === 'live' && (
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
            onClick={() => {
              setViewMode((prev) => (prev === 'live' ? 'demo' : 'live'));
              setStatusFilter('All');
              setSearchQuery('');
            }}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/[0.14] bg-[#0B1122] px-3.5 text-xs font-medium text-[#F8F9FA] transition-colors hover:border-[#D4AF6A]/55 hover:bg-white/[0.06] cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5 text-[#D4AF6A]" aria-hidden="true" />
            <span>{viewMode === 'live' ? 'View Sample Demo' : 'Back to Live Requests'}</span>
          </button>
        </div>
      }
    >
      <div className="space-y-6">
        {viewMode === 'demo' && (
          <div className="rounded-lg border border-[#D4AF6A]/30 bg-[#D4AF6A]/10 px-4 py-3 text-xs text-[#D4AF6A]">
            Showing static sample demo requests for walkthrough purposes only. Changes in demo
            records stay in browser memory and are never written to Supabase.
          </div>
        )}

        {/* Search & Status Filters */}
        <section
          aria-label="Filter client requests"
          className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-5"
        >
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8F99AA]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search requests by reference, client, project, or type"
                placeholder="Search by reference ID, client, project, or type..."
                className="min-h-[42px] w-full rounded-lg border border-white/[0.14] bg-[#0B1122] pr-4 pl-10 text-sm text-[#F8F9FA] placeholder:text-[#667085] transition-colors focus:border-[#D4AF6A]/55 focus:outline-none focus:ring-2 focus:ring-[#D4AF6A]/25"
              />
            </div>

            <div className="flex items-center gap-3">
              <label htmlFor="request-status-filter" className="text-xs font-medium text-[#94A3B8] shrink-0">
                Status:
              </label>
              <select
                id="request-status-filter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'All' | RequestStatus)}
                className="min-h-[42px] rounded-lg border border-white/[0.14] bg-[#0B1122] px-3.5 text-xs font-medium text-[#F8F9FA] focus:border-[#D4AF6A]/55 focus:outline-none focus:ring-2 focus:ring-[#D4AF6A]/25"
              >
                <option value="All">All Statuses ({totalCount})</option>
                {ALL_REQUEST_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setStatusFilter('All')}
              className={`min-h-[32px] rounded-lg border px-3 text-xs font-medium transition-colors cursor-pointer ${
                statusFilter === 'All'
                  ? 'border-[#D4AF6A]/55 bg-[#D4AF6A]/10 text-[#D4AF6A]'
                  : 'border-white/[0.08] bg-[#070B16] text-[#CBD5E1] hover:border-white/[0.14] hover:text-[#F8F9FA]'
              }`}
            >
              All
            </button>
            {ALL_REQUEST_STATUSES.map((status) => {
              const active = statusFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`min-h-[32px] rounded-lg border px-3 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'border-[#D4AF6A]/55 bg-[#D4AF6A]/10 text-[#D4AF6A]'
                      : 'border-white/[0.08] bg-[#070B16] text-[#CBD5E1] hover:border-white/[0.14] hover:text-[#F8F9FA]'
                  }`}
                >
                  {status}
                </button>
              );
            })}
          </div>
        </section>

        {/* Requests Table (Desktop) & Cards (Mobile) */}
        <section
          aria-label="Client requests list"
          className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#0B1122]"
        >
          {viewMode === 'live' && loading ? (
            <div className="px-6 py-14 text-center">
              <Loader2 className="mx-auto h-6 w-6 animate-spin text-[#D4AF6A]" aria-hidden="true" />
              <p className="mt-4 text-sm font-medium text-[#CBD5E1]">
                Loading saved client requests…
              </p>
            </div>
          ) : viewMode === 'live' && error ? (
            <div className="p-6">
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-200" aria-hidden="true" />
                <div>
                  <p className="font-editorial text-base font-semibold text-[#F8F9FA]">
                    Unable to load client requests
                  </p>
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
            </div>
          ) : !hasResults ? (
            <div className="px-6 py-12 text-center">
              <p className="text-sm font-semibold text-[#F8F9FA]">
                {totalCount === 0 && viewMode === 'live'
                  ? 'No saved client requests yet'
                  : 'No matching requests found'}
              </p>
              <p className="mt-1 text-xs text-[#94A3B8]">
                {totalCount === 0 && viewMode === 'live'
                  ? 'Submit a brief via Start Project, or view the sample demo walkthrough.'
                  : 'Try clearing the search term or choosing another status filter.'}
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                {totalCount > 0 ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setStatusFilter('All');
                    }}
                    className="inline-flex min-h-[38px] items-center rounded-lg border border-white/[0.14] bg-[#0B1122] px-4 text-xs font-medium text-[#F8F9FA] hover:border-[#D4AF6A]/55 cursor-pointer"
                  >
                    Reset Filters
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => onNavigate('/start-project')}
                      className="inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-[#D4AF6A] px-4 text-xs font-semibold text-[#070B16] hover:bg-[#E0BF7E] cursor-pointer"
                    >
                      <span>Start a Client Brief</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('demo')}
                      className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-white/[0.14] bg-[#0B1122] px-4 text-xs font-medium text-[#F8F9FA] hover:border-[#D4AF6A]/55 cursor-pointer"
                    >
                      <span>View Sample Demo</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          ) : viewMode === 'live' ? (
            <>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/[0.08] bg-[#0E1529] text-[11px] font-mono uppercase tracking-[0.12em] text-[#94A3B8]">
                      <th className="px-6 py-3 font-medium">Reference ID</th>
                      <th className="px-6 py-3 font-medium">Client / Project</th>
                      <th className="px-6 py-3 font-medium">Project Type</th>
                      <th className="px-6 py-3 font-medium">AI Analysis</th>
                      <th className="px-6 py-3 font-medium">Status</th>
                      <th className="px-6 py-3 text-right font-medium">Review</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.08] text-sm">
                    {filteredLive.map(({ request, latestAnalysisVersion, latestAnalysisStatus }) => (
                      <tr
                        key={request.id}
                        onClick={() =>
                          onNavigate(`/app/requests/${encodeURIComponent(request.id)}`)
                        }
                        className="cursor-pointer transition-colors hover:bg-[#070B16]"
                      >
                        <td className="px-6 py-4 font-mono text-xs font-semibold text-[#D4AF6A] whitespace-nowrap">
                          {request.referenceCode}
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-semibold text-[#F8F9FA]">{request.businessName}</p>
                          <p className="mt-0.5 line-clamp-1 text-xs text-[#94A3B8]">
                            {request.whatToBuild}
                          </p>
                        </td>
                        <td className="px-6 py-4 text-xs text-[#CBD5E1] whitespace-nowrap">
                          {getProjectTypeLabel(request.projectType)}
                        </td>
                        <td className="px-6 py-4 text-xs whitespace-nowrap">
                          {latestAnalysisVersion ? (
                            <span className="rounded-md border border-[#D4AF6A]/30 bg-[#D4AF6A]/10 px-2 py-0.5 text-[11px] font-medium text-[#D4AF6A] tabular-nums">
                              v{latestAnalysisVersion} · {latestAnalysisStatus}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[#8F99AA]">
                              <Clock className="h-3 w-3" aria-hidden="true" />
                              <span>Pending</span>
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <RequestStatusBadge status={request.status} />
                        </td>
                        <td className="px-6 py-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onNavigate(`/app/requests/${encodeURIComponent(request.id)}`);
                            }}
                            aria-label={`Open review for ${request.businessName}`}
                            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-white/[0.14] bg-[#0B1122] px-3 text-xs font-medium text-[#F8F9FA] transition-colors hover:border-[#D4AF6A]/55 hover:bg-white/[0.06] cursor-pointer"
                          >
                            <span>Review</span>
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <ul className="divide-y divide-white/[0.08] md:hidden">
                {filteredLive.map(({ request, latestAnalysisVersion, latestAnalysisStatus }) => (
                  <li key={request.id}>
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate(`/app/requests/${encodeURIComponent(request.id)}`)
                      }
                      className="flex w-full flex-col gap-2.5 p-5 text-left transition-colors hover:bg-[#070B16] cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-[#D4AF6A]">
                          {request.referenceCode}
                        </span>
                        <RequestStatusBadge status={request.status} />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[#F8F9FA]">{request.businessName}</p>
                        <p className="mt-0.5 line-clamp-1 text-xs text-[#94A3B8]">
                          {request.whatToBuild}
                        </p>
                      </div>
                      <div className="flex items-center justify-between text-xs text-[#8F99AA]">
                        <span>
                          {getProjectTypeLabel(request.projectType)}
                          {latestAnalysisVersion
                            ? ` · v${latestAnalysisVersion} ${latestAnalysisStatus}`
                            : ' · No analysis'}
                        </span>
                        <span className="inline-flex items-center gap-1 font-medium text-[#D4AF6A]">
                          Review <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/[0.08] bg-[#0E1529] text-[11px] font-mono uppercase tracking-[0.12em] text-[#94A3B8]">
                      <th className="px-6 py-3 font-medium">Reference ID</th>
                      <th className="px-6 py-3 font-medium">Client / Project</th>
                      <th className="px-6 py-3 font-medium">Project Type</th>
                      <th className="px-6 py-3 font-medium">Submitted</th>
                      <th className="px-6 py-3 font-medium">Status</th>
                      <th className="px-6 py-3 text-right font-medium">Review</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.08] text-sm">
                    {filteredDemo.map((req) => (
                      <tr
                        key={req.id}
                        onClick={() =>
                          onNavigate(`/app/requests/${encodeURIComponent(req.id)}`)
                        }
                        className="cursor-pointer transition-colors hover:bg-[#070B16]"
                      >
                        <td className="px-6 py-4 font-mono text-xs font-semibold text-[#D4AF6A] whitespace-nowrap">
                          {req.reference}
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-semibold text-[#F8F9FA]">{req.clientName}</p>
                          <p className="mt-0.5 text-xs text-[#94A3B8]">{req.projectTitle}</p>
                        </td>
                        <td className="px-6 py-4 text-xs text-[#CBD5E1] whitespace-nowrap">
                          {req.projectType}
                        </td>
                        <td className="px-6 py-4 font-mono text-xs text-[#94A3B8] whitespace-nowrap tabular-nums">
                          {req.submittedDate}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <RequestStatusBadge status={req.status} />
                        </td>
                        <td className="px-6 py-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onNavigate(`/app/requests/${encodeURIComponent(req.id)}`);
                            }}
                            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-white/[0.14] bg-[#0B1122] px-3 text-xs font-medium text-[#F8F9FA] hover:border-[#D4AF6A]/55 hover:bg-white/[0.06] cursor-pointer"
                          >
                            <span>Open Demo</span>
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <ul className="divide-y divide-white/[0.08] md:hidden">
                {filteredDemo.map((req) => (
                  <li key={req.id}>
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate(`/app/requests/${encodeURIComponent(req.id)}`)
                      }
                      className="flex w-full flex-col gap-2.5 p-5 text-left hover:bg-[#070B16] cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-[#D4AF6A]">{req.reference}</span>
                        <RequestStatusBadge status={req.status} />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[#F8F9FA]">{req.clientName}</p>
                        <p className="mt-0.5 text-xs text-[#94A3B8]">{req.projectTitle}</p>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      </div>
    </AgencyLayout>
  );
};
