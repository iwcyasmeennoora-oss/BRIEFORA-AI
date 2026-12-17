import React, { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import {
  ALL_REQUEST_STATUSES,
  AgencyRequestRecord,
  RequestStatus,
} from '../../types/agencyWorkspace';
import { AgencyLayout } from './AgencyLayout';
import { RequestStatusBadge } from './AgencyStatusBadges';

interface RequestInboxPageProps {
  requests: AgencyRequestRecord[];
  onNavigate: (path: string) => void;
}

export const RequestInboxPage: React.FC<RequestInboxPageProps> = ({
  requests,
  onNavigate,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | RequestStatus>('All');

  const openRequestsCount = useMemo(
    () =>
      requests.filter((r) => r.status !== 'Rejected' && r.status !== 'Converted').length,
    [requests]
  );

  const filteredRequests = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return requests.filter((req) => {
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
  }, [requests, searchQuery, statusFilter]);

  return (
    <AgencyLayout
      activeSection="requests"
      eyebrow="Intake Queue · Sample & Session Data"
      title="Client Requests"
      subtitle="Search, filter, and review incoming client project briefs prior to scope sign-off."
      openRequestsCount={openRequestsCount}
      onNavigate={onNavigate}
    >
      <div className="space-y-6">
        {/* Search & Status Filters */}
        <section
          aria-label="Filter client requests"
          className="rounded-2xl border border-[#E8D5B5]/16 bg-[#0B1122] p-5"
        >
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#7F8CA6]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search requests by reference, client, project, or type"
                placeholder="Search by reference ID, client, project, or type..."
                className="min-h-[44px] w-full rounded-xl border border-white/12 bg-[#070B16]/85 pr-4 pl-10 text-sm text-[#F8F3EA] placeholder:text-[#66748F] transition-colors focus:border-[#D4AF6A]/65 focus:outline-none focus:ring-1 focus:ring-[#D4AF6A]/30"
              />
            </div>

            <div className="flex items-center gap-3">
              <label htmlFor="request-status-filter" className="text-xs text-[#94A3BD] shrink-0">
                Status:
              </label>
              <select
                id="request-status-filter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'All' | RequestStatus)}
                className="min-h-[44px] rounded-xl border border-white/12 bg-[#070B16]/85 px-3.5 text-xs font-medium text-[#F8F3EA] focus:border-[#D4AF6A]/65 focus:outline-none focus:ring-1 focus:ring-[#D4AF6A]/30"
              >
                <option value="All">All Statuses ({requests.length})</option>
                {ALL_REQUEST_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Quick Status Chips */}
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setStatusFilter('All')}
              className={`min-h-[34px] rounded-lg border px-3 text-xs transition-colors ${
                statusFilter === 'All'
                  ? 'border-[#D4AF6A] bg-[#D4AF6A]/15 text-[#F8F3EA]'
                  : 'border-white/10 bg-[#070B16]/55 text-[#94A3BD] hover:border-white/25 hover:text-[#F8F3EA]'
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
                  className={`min-h-[34px] rounded-lg border px-3 text-xs transition-colors ${
                    active
                      ? 'border-[#D4AF6A] bg-[#D4AF6A]/15 text-[#F8F3EA]'
                      : 'border-white/10 bg-[#070B16]/55 text-[#94A3BD] hover:border-white/25 hover:text-[#F8F3EA]'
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
          className="overflow-hidden rounded-2xl border border-[#E8D5B5]/16 bg-[#0B1122]"
        >
          {filteredRequests.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <p className="text-sm font-medium text-[#F8F3EA]">No matching requests found</p>
              <p className="mt-1 text-xs text-[#8E9BB3]">
                Try clearing the search term or choosing another status filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('All');
                }}
                className="mt-4 inline-flex min-h-[40px] items-center rounded-xl border border-white/12 px-4 text-xs font-medium text-[#D6DFEE] hover:border-[#D4AF6A]/50"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/[0.08] bg-[#070B16]/60 text-[11px] font-mono uppercase tracking-[0.14em] text-[#8E9BB3]">
                      <th className="px-6 py-3.5 font-medium">Reference ID</th>
                      <th className="px-6 py-3.5 font-medium">Client / Project</th>
                      <th className="px-6 py-3.5 font-medium">Project Type</th>
                      <th className="px-6 py-3.5 font-medium">Submitted</th>
                      <th className="px-6 py-3.5 font-medium">Status</th>
                      <th className="px-6 py-3.5 text-right font-medium">Review</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06] text-sm">
                    {filteredRequests.map((req) => (
                      <tr
                        key={req.id}
                        onClick={() =>
                          onNavigate(`/app/requests/${encodeURIComponent(req.id)}`)
                        }
                        className="cursor-pointer transition-colors hover:bg-white/[0.03]"
                      >
                        <td className="px-6 py-4 font-mono text-xs font-medium text-[#D4AF6A] whitespace-nowrap">
                          {req.reference}
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-medium text-[#F8F3EA]">{req.clientName}</p>
                          <p className="mt-0.5 text-xs text-[#94A3BD]">{req.projectTitle}</p>
                        </td>
                        <td className="px-6 py-4 text-xs text-[#D6DFEE] whitespace-nowrap">
                          {req.projectType}
                        </td>
                        <td className="px-6 py-4 font-mono text-xs text-[#94A3BD] whitespace-nowrap">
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
                            aria-label={`Open review for ${req.clientName}`}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/10 px-3 text-xs font-medium text-[#EADBC2] transition-colors hover:border-[#D4AF6A]/50 hover:bg-[#141F3A]"
                          >
                            <span>Open</span>
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Stacked Cards */}
              <ul className="divide-y divide-white/[0.07] md:hidden">
                {filteredRequests.map((req) => (
                  <li key={req.id}>
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate(`/app/requests/${encodeURIComponent(req.id)}`)
                      }
                      className="flex w-full flex-col gap-3 p-5 text-left transition-colors hover:bg-white/[0.02]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs text-[#D4AF6A]">{req.reference}</span>
                        <RequestStatusBadge status={req.status} />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-[#F8F3EA]">{req.clientName}</p>
                        <p className="mt-0.5 text-xs text-[#94A3BD]">{req.projectTitle}</p>
                      </div>
                      <div className="flex items-center justify-between text-xs text-[#7F8CA6]">
                        <span>
                          {req.projectType} · {req.submittedDate}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[#EADBC2]">
                          Review <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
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
