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

/* ============================================================================
   PHASE 7C-3 PERSISTED SUPABASE TYPES
   ============================================================================ */

export type ScopeDecisionType =
  | 'internal_note'
  | 'approved'
  | 'rejected'
  | 'clarification_requested';

export interface PersistedScopeApproval {
  id: string;
  requestId: string;
  analysisId: string | null;
  agencyId: string;
  reviewerId: string;
  reviewerName: string;
  decision: ScopeDecisionType;
  notes: string;
  createdAt: string;
}

export interface PersistedClarification {
  id: string;
  projectId: string | null;
  requestId: string | null;
  askedBy: string | null;
  question: string;
  status: 'Pending' | 'Answered';
  answer: string | null;
  answeredBy: string | null;
  askedAt: string;
  answeredAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PersistedProjectSummary {
  id: string;
  agencyId: string;
  sourceRequestId: string | null;
  clientUserId: string | null;
  ownerId: string | null;
  projectCode: string;
  name: string;
  clientName: string;
  projectType: string;
  objective: string;
  currentPhase: string;
  health: ProjectHealth;
  startDate: string;
  targetDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PersistedProjectMilestone {
  id: string;
  projectId: string;
  title: string;
  description: string;
  targetDate: string;
  status: MilestoneStatus;
  completionProgress: number;
  clientVisible: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface PersistedProjectTask {
  id: string;
  projectId: string;
  milestoneId: string | null;
  assigneeId: string | null;
  createdBy: string | null;
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskColumnStatus;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PersistedProjectUpdate {
  id: string;
  projectId: string;
  authorId: string;
  authorName: string;
  title: string;
  message: string;
  isPublished: boolean;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PersistedActivityLog {
  id: string;
  agencyId: string;
  projectId: string | null;
  requestId: string | null;
  actorId: string | null;
  eventType: string;
  summary: string;
  isClientVisible: boolean;
  createdAt: string;
}

export interface PersistedTaskComment {
  id: string;
  taskId: string;
  authorId: string;
  authorName: string;
  body: string;
  createdAt: string;
  updatedAt: string;
}

export interface PersistedProjectComment {
  id: string;
  projectId: string;
  authorId: string;
  authorName: string;
  authorRole: 'Client' | 'Project Team';
  body: string;
  isClientVisible: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PersistedProjectFile {
  id: string;
  projectId: string;
  uploadedBy: string;
  uploaderName: string;
  fileName: string;
  fileSizeBytes: number;
  mimeType: string;
  fileExtension: string;
  storageBucket: string;
  storagePath: string;
  clientVisible: boolean;
  accessLabel: string;
  createdAt: string;
}

export interface PersistedProjectDetail extends PersistedProjectSummary {
  ownerName: string;
  sourceRequestReference: string | null;
  approvedAnalysisId: string | null;
  approvedAnalysisVersion: number | null;
  milestones: PersistedProjectMilestone[];
  tasks: PersistedProjectTask[];
  updates: PersistedProjectUpdate[];
  clarifications: PersistedClarification[];
  comments: PersistedProjectComment[];
  files: PersistedProjectFile[];
  activities: PersistedActivityLog[];
  taskCommentCounts: Record<string, number>;
  agencyMembers: PersistedAgencyMemberOption[];
  callerRole: 'agency_admin' | 'project_manager' | 'team_member' | null;
  callerUserId: string | null;
}

export interface PersistedProjectSummaryEnriched extends PersistedProjectSummary {
  ownerName: string;
  milestoneCount: number;
  completedMilestoneCount: number;
  averageMilestoneProgress: number;
  taskCount: number;
  doneTaskCount: number;
  overdueTaskCount: number;
}

export interface PersistedTaskWithProject extends PersistedProjectTask {
  projectCode: string;
  projectName: string;
  agencyId: string;
  assigneeName: string;
  milestoneTitle: string | null;
}

export interface PersistedDashboardRequestItem {
  id: string;
  referenceCode: string;
  businessName: string;
  projectType: string;
  whatToBuild: string;
  status: RequestStatus;
  submittedAt: string;
}

export interface PersistedDashboardMilestoneItem {
  id: string;
  projectId: string;
  projectName: string;
  title: string;
  targetDate: string;
  status: MilestoneStatus;
  completionProgress: number;
}

export interface PersistedDashboardData {
  openRequestsCount: number;
  pendingReviewsCount: number;
  activeProjectsCount: number;
  overdueTasksCount: number;
  recentRequests: PersistedDashboardRequestItem[];
  projects: PersistedProjectSummaryEnriched[];
  upcomingMilestones: PersistedDashboardMilestoneItem[];
  recentActivities: Array<PersistedActivityLog & { actorName: string }>;
}

export interface PersistedAgencyMemberOption {
  userId: string;
  fullName: string;
  email: string;
  role: 'agency_admin' | 'project_manager' | 'team_member';
  title: string;
}


