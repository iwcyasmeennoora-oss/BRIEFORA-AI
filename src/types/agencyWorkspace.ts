import { BriefAnalysisData, OriginalBriefOverviewData } from './briefAnalysis';

export type RequestStatus =
  | 'New'
  | 'Analysing'
  | 'Needs Clarification'
  | 'In Review'
  | 'Approved'
  | 'Rejected'
  | 'Converted';

export const ALL_REQUEST_STATUSES: RequestStatus[] = [
  'New',
  'Analysing',
  'Needs Clarification',
  'In Review',
  'Approved',
  'Rejected',
  'Converted',
];

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  initials: string;
  email: string;
}

export interface InternalNote {
  id: string;
  author: string;
  createdAt: string;
  content: string;
}

export interface AgencyRequestRecord {
  id: string;
  reference: string;
  clientName: string;
  projectTitle: string;
  projectType: string;
  submittedDate: string;
  status: RequestStatus;
  assignedReviewer: string;
  brief: OriginalBriefOverviewData;
  analysis: BriefAnalysisData;
  internalNotes: InternalNote[];
  rejectionReason?: string;
  convertedProjectId?: string;
}

export type ProjectHealth = 'On Track' | 'At Risk' | 'Needs Attention' | 'Completed';

export type MilestoneStatus = 'Planned' | 'In Progress' | 'Completed' | 'Delayed';

export interface ProjectMilestone {
  id: string;
  title: string;
  description?: string;
  targetDate: string;
  status: MilestoneStatus;
  completionProgress?: number;
  clientVisible: boolean;
}

export interface ProjectUpdate {
  id: string;
  title: string;
  message: string;
  authorName: string;
  publishedAt: string;
  isPublished: boolean;
}

export interface ProjectClarification {
  id: string;
  question: string;
  askedBy: string;
  askedAt: string;
  status: 'Pending' | 'Answered';
  answer?: string;
  answeredAt?: string;
}

export interface ProjectComment {
  id: string;
  authorName: string;
  authorRole: 'Client' | 'Project Team';
  createdAt: string;
  text: string;
  isClientVisible: boolean;
}

export interface SharedPortalFile {
  id: string;
  name: string;
  size: number;
  extension: string;
  uploadedAt: string;
  accessLabel: string;
}

export type TaskColumnStatus =
  | 'Backlog'
  | 'To Do'
  | 'In Progress'
  | 'In Review'
  | 'Done';

export const TASK_COLUMNS: TaskColumnStatus[] = [
  'Backlog',
  'To Do',
  'In Progress',
  'In Review',
  'Done',
];

export type TaskPriority = 'Low' | 'Medium' | 'High';

export interface TaskComment {
  id: string;
  author: string;
  createdAt: string;
  text: string;
}

export interface ProjectTask {
  id: string;
  projectId: string;
  title: string;
  description: string;
  assigneeId: string;
  priority: TaskPriority;
  dueDate: string;
  status: TaskColumnStatus;
  milestoneId?: string;
  comments: TaskComment[];
}

export type ActivityEventType =
  | 'Request submitted'
  | 'AI plan generated'
  | 'Clarification requested'
  | 'Clarification answered'
  | 'Internal note added'
  | 'Scope approved'
  | 'Request rejected'
  | 'Project created'
  | 'Milestone updated'
  | 'Update published'
  | 'Task status changed'
  | 'Task created';

export interface AgencyActivityEvent {
  id: string;
  projectId?: string;
  requestId?: string;
  type: ActivityEventType;
  summary: string;
  actor: string;
  timestamp: string;
  isSample?: boolean;
}

export interface AgencyProjectRecord {
  id: string;
  name: string;
  clientName: string;
  projectType: string;
  objective: string;
  ownerId: string;
  currentPhase: string;
  health: ProjectHealth;
  startDate: string;
  targetDate: string;
  latestUpdate: string;
  sourceRequestId?: string;
  sourceReference?: string;
  milestones: ProjectMilestone[];
  tasks: ProjectTask[];
  updates: ProjectUpdate[];
  clarifications: ProjectClarification[];
  portalComments: ProjectComment[];
  sharedFiles: SharedPortalFile[];
}
