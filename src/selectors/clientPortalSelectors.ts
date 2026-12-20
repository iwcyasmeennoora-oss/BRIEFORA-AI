import {
  AgencyProjectRecord,
  MilestoneStatus,
  ProjectHealth,
} from '../types/agencyWorkspace';

export type ClientPortalProjectStatus = 'On Track' | 'In Progress' | 'Completed';

export interface ClientPortalMilestone {
  id: string;
  name: string;
  description: string;
  targetDate: string;
  status: MilestoneStatus;
  completionProgress: number;
}

export interface ClientPortalUpdate {
  id: string;
  title: string;
  message: string;
  managerName: string;
  publishedAt: string;
}

export interface ClientPortalClarification {
  id: string;
  question: string;
  askedAt: string;
  status: 'Pending' | 'Answered';
  answer?: string;
  answeredAt?: string;
}

export interface ClientPortalComment {
  id: string;
  authorName: string;
  authorRole: 'Client' | 'Project Team';
  createdAt: string;
  text: string;
}

export interface ClientPortalFile {
  id: string;
  name: string;
  size: number;
  extension: string;
  uploadedAt: string;
  accessLabel: string;
  storagePath?: string;
  uploadedBy?: string;
  canDelete?: boolean;
}

export interface ClientPortalProjectSummary {
  id: string;
  name: string;
  clientName: string;
  projectType: string;
  status: ClientPortalProjectStatus;
  progressPercent: number;
  latestPublishedUpdate: ClientPortalUpdate | null;
  pendingClarificationsCount: number;
}

export interface ClientPortalProjectDetail {
  id: string;
  name: string;
  clientName: string;
  projectType: string;
  objective: string;
  status: ClientPortalProjectStatus;
  overallProgress: number;
  currentPhase: string;
  targetCompletionDate: string;
  latestPublishedUpdate: ClientPortalUpdate | null;
  milestones: ClientPortalMilestone[];
  publishedUpdates: ClientPortalUpdate[];
  clarifications: ClientPortalClarification[];
  comments: ClientPortalComment[];
  files: ClientPortalFile[];
}

function mapClientStatus(health: ProjectHealth): ClientPortalProjectStatus {
  if (health === 'Completed') return 'Completed';
  if (health === 'On Track') return 'On Track';
  return 'In Progress';
}

function resolveMilestoneProgress(
  status: MilestoneStatus,
  explicitProgress?: number
): number {
  if (typeof explicitProgress === 'number') {
    return Math.min(100, Math.max(0, explicitProgress));
  }
  switch (status) {
    case 'Completed':
      return 100;
    case 'In Progress':
      return 55;
    case 'Delayed':
      return 35;
    default:
      return 0;
  }
}

function selectClientMilestones(project: AgencyProjectRecord): ClientPortalMilestone[] {
  return project.milestones
    .filter((ms) => ms.clientVisible === true)
    .map((ms) => ({
      id: ms.id,
      name: ms.title,
      description: ms.description?.trim() || 'Scheduled project delivery checkpoint.',
      targetDate: ms.targetDate,
      status: ms.status,
      completionProgress: resolveMilestoneProgress(ms.status, ms.completionProgress),
    }));
}

function selectPublishedUpdates(project: AgencyProjectRecord): ClientPortalUpdate[] {
  return project.updates
    .filter((upd) => upd.isPublished === true)
    .map((upd) => ({
      id: upd.id,
      title: upd.title,
      message: upd.message,
      managerName: upd.authorName,
      publishedAt: upd.publishedAt,
    }));
}

function computeOverallProgress(milestones: ClientPortalMilestone[]): number {
  if (milestones.length === 0) return 0;
  const total = milestones.reduce((sum, ms) => sum + ms.completionProgress, 0);
  return Math.round(total / milestones.length);
}

/**
 * Projects raw internal agency projects into strict client-safe summaries.
 * Strips internal notes, staff-only comments, internal milestones, private estimates,
 * internal risk discussions, raw agency task data, and unpublished updates.
 * Note: Frontend projection is for demo clarity only; backend authorization enforces real security.
 */
export function selectClientPortalProjects(
  projects: AgencyProjectRecord[]
): ClientPortalProjectSummary[] {
  return projects.map((project) => {
    const visibleMilestones = selectClientMilestones(project);
    const publishedUpdates = selectPublishedUpdates(project);
    const pendingClarificationsCount = project.clarifications.filter(
      (c) => c.status === 'Pending'
    ).length;

    return {
      id: project.id,
      name: project.name,
      clientName: project.clientName,
      projectType: project.projectType,
      status: mapClientStatus(project.health),
      progressPercent: computeOverallProgress(visibleMilestones),
      latestPublishedUpdate: publishedUpdates[0] ?? null,
      pendingClarificationsCount,
    };
  });
}

/**
 * Projects a single agency project into a strict client-safe detail view model.
 * Client components receive only client-visible fields defined in ClientPortalProjectDetail.
 */
export function selectClientPortalProjectDetail(
  projectId: string,
  projects: AgencyProjectRecord[]
): ClientPortalProjectDetail | null {
  const project = projects.find((item) => item.id === projectId);
  if (!project) return null;

  const milestones = selectClientMilestones(project);
  const publishedUpdates = selectPublishedUpdates(project);

  const clarifications: ClientPortalClarification[] = project.clarifications.map((clr) => ({
    id: clr.id,
    question: clr.question,
    askedAt: clr.askedAt,
    status: clr.status,
    answer: clr.answer,
    answeredAt: clr.answeredAt,
  }));

  const comments: ClientPortalComment[] = project.portalComments
    .filter((comment) => comment.isClientVisible === true)
    .map((comment) => ({
      id: comment.id,
      authorName: comment.authorName,
      authorRole: comment.authorRole,
      createdAt: comment.createdAt,
      text: comment.text,
    }));

  const files: ClientPortalFile[] = project.sharedFiles.map((file) => ({
    id: file.id,
    name: file.name,
    size: file.size,
    extension: file.extension,
    uploadedAt: file.uploadedAt,
    accessLabel: file.accessLabel,
  }));

  return {
    id: project.id,
    name: project.name,
    clientName: project.clientName,
    projectType: project.projectType,
    objective: project.objective,
    status: mapClientStatus(project.health),
    overallProgress: computeOverallProgress(milestones),
    currentPhase: project.currentPhase,
    targetCompletionDate: project.targetDate,
    latestPublishedUpdate: publishedUpdates[0] ?? null,
    milestones,
    publishedUpdates,
    clarifications,
    comments,
    files,
  };
}
