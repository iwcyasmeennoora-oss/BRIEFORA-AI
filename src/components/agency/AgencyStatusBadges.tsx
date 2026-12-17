import React from 'react';
import {
  MilestoneStatus,
  ProjectHealth,
  RequestStatus,
  TaskPriority,
} from '../../types/agencyWorkspace';

const REQUEST_STATUS_CLASSES: Record<RequestStatus, string> = {
  New: 'border-sky-400/35 bg-sky-500/10 text-sky-200',
  Analysing: 'border-indigo-400/35 bg-indigo-500/10 text-indigo-200',
  'Needs Clarification': 'border-amber-400/40 bg-amber-500/10 text-amber-200',
  'In Review': 'border-[#D4AF6A]/45 bg-[#D4AF6A]/12 text-[#EADBC2]',
  Approved: 'border-emerald-400/40 bg-emerald-500/10 text-emerald-200',
  Rejected: 'border-rose-400/40 bg-rose-500/10 text-rose-200',
  Converted: 'border-teal-400/40 bg-teal-500/10 text-teal-200',
};

const HEALTH_CLASSES: Record<ProjectHealth, string> = {
  'On Track': 'border-emerald-400/35 bg-emerald-500/10 text-emerald-200',
  'At Risk': 'border-amber-400/40 bg-amber-500/12 text-amber-200',
  'Needs Attention': 'border-rose-400/40 bg-rose-500/10 text-rose-200',
  Completed: 'border-[#D4AF6A]/45 bg-[#D4AF6A]/12 text-[#EADBC2]',
};

const MILESTONE_CLASSES: Record<MilestoneStatus, string> = {
  Planned: 'border-white/15 bg-white/[0.04] text-[#C6D1E4]',
  'In Progress': 'border-[#D4AF6A]/40 bg-[#D4AF6A]/12 text-[#EADBC2]',
  Completed: 'border-emerald-400/35 bg-emerald-500/10 text-emerald-200',
  Delayed: 'border-rose-400/40 bg-rose-500/10 text-rose-200',
};

const PRIORITY_CLASSES: Record<TaskPriority, string> = {
  Low: 'border-white/14 bg-white/[0.04] text-[#A8B4CA]',
  Medium: 'border-[#D4AF6A]/35 bg-[#D4AF6A]/10 text-[#EADBC2]',
  High: 'border-rose-400/40 bg-rose-500/12 text-rose-200',
};

export const RequestStatusBadge: React.FC<{ status: RequestStatus }> = ({ status }) => (
  <span
    className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${REQUEST_STATUS_CLASSES[status]}`}
  >
    {status}
  </span>
);

export const ProjectHealthBadge: React.FC<{ health: ProjectHealth }> = ({ health }) => (
  <span
    className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${HEALTH_CLASSES[health]}`}
  >
    {health}
  </span>
);

export const MilestoneStatusBadge: React.FC<{ status: MilestoneStatus }> = ({ status }) => (
  <span
    className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${MILESTONE_CLASSES[status]}`}
  >
    {status}
  </span>
);

export const TaskPriorityBadge: React.FC<{ priority: TaskPriority }> = ({ priority }) => (
  <span
    className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${PRIORITY_CLASSES[priority]}`}
  >
    {priority}
  </span>
);
