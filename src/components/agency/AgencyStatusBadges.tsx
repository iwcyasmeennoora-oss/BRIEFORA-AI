import React from 'react';
import {
  MilestoneStatus,
  ProjectHealth,
  RequestStatus,
  TaskPriority,
} from '../../types/agencyWorkspace';

const REQUEST_STATUS_CLASSES: Record<RequestStatus, string> = {
  New: 'border-[#D4AF6A]/30 bg-[#D4AF6A]/10 text-[#F3D9A4]',
  Analysing: 'border-sky-400/30 bg-sky-500/10 text-sky-200',
  'Needs Clarification': 'border-amber-400/35 bg-amber-500/10 text-amber-200',
  'In Review': 'border-[#D4AF6A]/35 bg-[#D4AF6A]/10 text-[#F3D9A4]',
  Approved: 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200',
  Rejected: 'border-rose-400/30 bg-rose-500/10 text-rose-200',
  Converted: 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200',
};

const HEALTH_CLASSES: Record<ProjectHealth, string> = {
  'On Track': 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200',
  'At Risk': 'border-amber-400/35 bg-amber-500/10 text-amber-200',
  'Needs Attention': 'border-rose-400/30 bg-rose-500/10 text-rose-200',
  Completed: 'border-[#D4AF6A]/30 bg-[#D4AF6A]/10 text-[#F3D9A4]',
};

const MILESTONE_CLASSES: Record<MilestoneStatus, string> = {
  Planned: 'border-white/[0.12] bg-white/[0.04] text-[#CBD5E1]',
  'In Progress': 'border-[#D4AF6A]/35 bg-[#D4AF6A]/10 text-[#F3D9A4]',
  Completed: 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200',
  Delayed: 'border-rose-400/30 bg-rose-500/10 text-rose-200',
};

const PRIORITY_CLASSES: Record<TaskPriority, string> = {
  Low: 'border-white/[0.12] bg-white/[0.04] text-[#CBD5E1]',
  Medium: 'border-amber-400/35 bg-amber-500/10 text-amber-200',
  High: 'border-rose-400/30 bg-rose-500/10 text-rose-200',
};

export const RequestStatusBadge: React.FC<{ status: RequestStatus }> = ({ status }) => (
  <span
    className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${REQUEST_STATUS_CLASSES[status]}`}
  >
    {status}
  </span>
);

export const ProjectHealthBadge: React.FC<{ health: ProjectHealth }> = ({ health }) => (
  <span
    className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${HEALTH_CLASSES[health]}`}
  >
    {health}
  </span>
);

export const MilestoneStatusBadge: React.FC<{ status: MilestoneStatus }> = ({ status }) => (
  <span
    className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${MILESTONE_CLASSES[status]}`}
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
