import { supabase, supabaseConfigError } from '../lib/supabase';
import type {
  ClientPortalClarification,
  ClientPortalComment,
  ClientPortalFile,
  ClientPortalMilestone,
  ClientPortalProjectDetail,
  ClientPortalProjectStatus,
  ClientPortalProjectSummary,
  ClientPortalUpdate,
} from '../selectors/clientPortalSelectors';
import type {
  MilestoneStatus,
  PersistedActivityLog,
  PersistedAgencyMemberOption,
  PersistedClarification,
  PersistedDashboardData,
  PersistedDashboardMilestoneItem,
  PersistedDashboardRequestItem,
  PersistedProjectComment,
  PersistedProjectDetail,
  PersistedProjectFile,
  PersistedProjectMilestone,
  PersistedProjectSummary,
  PersistedProjectSummaryEnriched,
  PersistedProjectTask,
  PersistedProjectUpdate,
  PersistedTaskComment,
  PersistedTaskWithProject,
  ProjectHealth,
  RequestStatus,
  TaskColumnStatus,
  TaskPriority,
} from '../types/agencyWorkspace';
import type { AnalysisPhase } from '../types/briefAnalysis';
import { getProjectTypeLabel } from '../utils/briefValidation';
import { isValidUuid } from './clientRequests';

// Explicit column list — intentionally excludes internal_status_note so client-safe
// queries never fetch internal notes even though RLS is row-level.
const CLIENT_SAFE_PROJECT_COLUMNS = [
  'id',
  'agency_id',
  'source_request_id',
  'client_user_id',
  'owner_id',
  'project_code',
  'name',
  'client_name',
  'project_type',
  'objective',
  'current_phase',
  'health',
  'start_date',
  'target_date',
  'created_at',
  'updated_at',
].join(', ');

const MILESTONE_COLUMNS = [
  'id',
  'project_id',
  'title',
  'description',
  'target_date',
  'status',
  'completion_progress',
  'client_visible',
  'sort_order',
  'created_at',
  'updated_at',
].join(', ');

const TASK_COLUMNS = [
  'id',
  'project_id',
  'milestone_id',
  'assignee_id',
  'created_by',
  'title',
  'description',
  'priority',
  'status',
  'due_date',
  'created_at',
  'updated_at',
].join(', ');

const UPDATE_COLUMNS = [
  'id',
  'project_id',
  'author_id',
  'title',
  'message',
  'is_published',
  'published_at',
  'created_at',
  'updated_at',
].join(', ');

const CLARIFICATION_COLUMNS = [
  'id',
  'project_id',
  'request_id',
  'asked_by',
  'question',
  'status',
  'answer',
  'answered_by',
  'asked_at',
  'answered_at',
  'created_at',
  'updated_at',
].join(', ');

const ACTIVITY_COLUMNS = [
  'id',
  'agency_id',
  'project_id',
  'request_id',
  'actor_id',
  'event_type',
  'summary',
  'is_client_visible',
  'created_at',
].join(', ');

const TASK_COMMENT_COLUMNS = [
  'id',
  'task_id',
  'author_id',
  'body',
  'created_at',
  'updated_at',
].join(', ');

const PROJECT_COMMENT_COLUMNS = [
  'id',
  'project_id',
  'author_id',
  'author_role',
  'body',
  'is_client_visible',
  'created_at',
  'updated_at',
].join(', ');

const PROJECT_FILE_COLUMNS = [
  'id',
  'project_id',
  'uploaded_by',
  'file_name',
  'file_size_bytes',
  'mime_type',
  'file_extension',
  'storage_bucket',
  'storage_path',
  'client_visible',
  'access_label',
  'created_at',
].join(', ');

interface ProjectRow {
  id: string;
  agency_id: string;
  source_request_id: string | null;
  client_user_id: string | null;
  owner_id: string | null;
  project_code: string;
  name: string;
  client_name: string;
  project_type: string;
  objective: string;
  current_phase: string;
  health: ProjectHealth;
  start_date: string;
  target_date: string | null;
  created_at: string;
  updated_at: string;
}

interface MilestoneRow {
  id: string;
  project_id: string;
  title: string;
  description: string;
  target_date: string;
  status: MilestoneStatus;
  completion_progress: number;
  client_visible: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

interface TaskRow {
  id: string;
  project_id: string;
  milestone_id: string | null;
  assignee_id: string | null;
  created_by: string | null;
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskColumnStatus;
  due_date: string | null;
  created_at: string;
  updated_at: string;
}

interface UpdateRow {
  id: string;
  project_id: string;
  author_id: string;
  title: string;
  message: string;
  is_published: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

interface ClarificationRow {
  id: string;
  project_id: string | null;
  request_id: string | null;
  asked_by: string | null;
  question: string;
  status: 'Pending' | 'Answered';
  answer: string | null;
  answered_by: string | null;
  asked_at: string;
  answered_at: string | null;
  created_at: string;
  updated_at: string;
}

interface ActivityRow {
  id: string;
  agency_id: string;
  project_id: string | null;
  request_id: string | null;
  actor_id: string | null;
  event_type: string;
  summary: string;
  is_client_visible: boolean;
  created_at: string;
}

interface CommentRow {
  id: string;
  project_id: string;
  author_id: string;
  author_role: 'Client' | 'Project Team';
  body: string;
  is_client_visible: boolean;
  created_at: string;
  updated_at?: string;
}

interface TaskCommentRow {
  id: string;
  task_id: string;
  author_id: string;
  body: string;
  created_at: string;
  updated_at: string;
}

interface ProjectFileRow {
  id: string;
  project_id: string;
  uploaded_by?: string;
  file_name: string;
  file_size_bytes: number;
  mime_type?: string;
  file_extension: string;
  storage_bucket?: string;
  storage_path?: string;
  client_visible?: boolean;
  access_label: string;
  created_at: string;
}

interface AgencyMemberRow {
  user_id: string;
  role: 'agency_admin' | 'project_manager' | 'team_member';
  title: string;
  is_active: boolean;
}

interface ProfileLookupRow {
  id: string;
  full_name: string | null;
  email: string | null;
}

function generateProjectCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(6);
    crypto.getRandomValues(bytes);
    for (let i = 0; i < bytes.length; i += 1) {
      suffix += alphabet.charAt(bytes[i] % alphabet.length);
    }
  } else {
    for (let i = 0; i < 6; i += 1) {
      suffix += alphabet.charAt(Math.floor(Math.random() * alphabet.length));
    }
  }
  return `PRJ-${suffix}`;
}

function formatProjectError(
  error: { code?: string; message?: string } | null | undefined,
  fallback: string
): string {
  const code = error?.code ?? '';
  const message = error?.message?.trim() ?? '';

  if (code === '42501' || /row-level security/i.test(message)) {
    return 'Permission denied under row-level security for this action.';
  }
  if (code === '23505') {
    return 'A conflicting record already exists.';
  }
  if (code === '23503') {
    return 'A referenced request, milestone, task, or agency member could not be validated.';
  }
  if (/failed to fetch|networkerror|load failed/i.test(message)) {
    return 'Unable to reach Supabase. Please check your connection and try again.';
  }
  return message || fallback;
}

function addDaysIso(baseDate: Date, days: number): string {
  const next = new Date(baseDate.getTime());
  next.setDate(next.getDate() + days);
  return next.toISOString().slice(0, 10);
}

function mapProjectRow(row: ProjectRow): PersistedProjectSummary {
  return {
    id: row.id,
    agencyId: row.agency_id,
    sourceRequestId: row.source_request_id,
    clientUserId: row.client_user_id,
    ownerId: row.owner_id,
    projectCode: row.project_code,
    name: row.name,
    clientName: row.client_name,
    projectType: row.project_type,
    objective: row.objective,
    currentPhase: row.current_phase,
    health: row.health,
    startDate: row.start_date,
    targetDate: row.target_date,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapMilestoneRow(row: MilestoneRow): PersistedProjectMilestone {
  return {
    id: row.id,
    projectId: row.project_id,
    title: row.title,
    description: row.description ?? '',
    targetDate: row.target_date,
    status: row.status,
    completionProgress: row.completion_progress,
    clientVisible: row.client_visible,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapTaskRow(row: TaskRow): PersistedProjectTask {
  return {
    id: row.id,
    projectId: row.project_id,
    milestoneId: row.milestone_id,
    assigneeId: row.assignee_id,
    createdBy: row.created_by,
    title: row.title,
    description: row.description ?? '',
    priority: row.priority,
    status: row.status,
    dueDate: row.due_date,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapUpdateRow(row: UpdateRow, authorName = 'Project Manager'): PersistedProjectUpdate {
  return {
    id: row.id,
    projectId: row.project_id,
    authorId: row.author_id,
    authorName,
    title: row.title,
    message: row.message,
    isPublished: row.is_published,
    publishedAt: row.published_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapClarificationRow(row: ClarificationRow): PersistedClarification {
  return {
    id: row.id,
    projectId: row.project_id,
    requestId: row.request_id,
    askedBy: row.asked_by,
    question: row.question,
    status: row.status,
    answer: row.answer,
    answeredBy: row.answered_by,
    askedAt: row.asked_at,
    answeredAt: row.answered_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapActivityRow(row: ActivityRow): PersistedActivityLog {
  return {
    id: row.id,
    agencyId: row.agency_id,
    projectId: row.project_id,
    requestId: row.request_id,
    actorId: row.actor_id,
    eventType: row.event_type,
    summary: row.summary,
    isClientVisible: row.is_client_visible,
    createdAt: row.created_at,
  };
}

function mapHealthToPortalStatus(health: ProjectHealth): ClientPortalProjectStatus {
  if (health === 'Completed') return 'Completed';
  if (health === 'On Track') return 'On Track';
  return 'In Progress';
}

function computeProgressPercent(milestones: Array<{ completionProgress: number }>): number {
  if (milestones.length === 0) return 0;
  const total = milestones.reduce(
    (sum, ms) => sum + Math.min(100, Math.max(0, ms.completionProgress)),
    0
  );
  return Math.round(total / milestones.length);
}

function formatReadableTimestamp(iso: string | null): string {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return iso;
  }
}

export interface ConvertRequestResult {
  project: PersistedProjectSummary | null;
  milestonesCreated: number;
  tasksCreated: number;
  alreadyExisted?: boolean;
  warning?: string | null;
  error: string | null;
}

/**
 * Idempotently converts an Approved client request into a real public.projects row
 * with seeded milestones, tasks, an initial published kickoff update, and activity log.
 * Never invents columns (no approved_analysis_id on projects) and never writes private
 * notes into internal_status_note.
 */
export async function convertApprovedRequestToProject(input: {
  requestId: string;
  ownerId?: string | null;
}): Promise<ConvertRequestResult> {
  if (!supabase) {
    return {
      project: null,
      milestonesCreated: 0,
      tasksCreated: 0,
      error: supabaseConfigError ?? 'Database service is unavailable.',
    };
  }

  if (!isValidUuid(input.requestId)) {
    return {
      project: null,
      milestonesCreated: 0,
      tasksCreated: 0,
      error: 'A valid client request UUID is required to convert to a project.',
    };
  }

  try {
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return {
        project: null,
        milestonesCreated: 0,
        tasksCreated: 0,
        error: 'Please sign in again before converting a request to a project.',
      };
    }

    // 1. Load live client request under RLS
    const { data: reqData, error: reqError } = await supabase
      .from('client_requests')
      .select(
        'id, agency_id, client_user_id, reference_code, project_type, business_name, what_to_build, objectives, status'
      )
      .eq('id', input.requestId)
      .maybeSingle();

    if (reqError || !reqData) {
      return {
        project: null,
        milestonesCreated: 0,
        tasksCreated: 0,
        error: formatProjectError(reqError, 'Client request not found or inaccessible.'),
      };
    }

    // Verify caller is an active agency_admin or project_manager for this request's agency
    const { data: membership, error: membershipError } = await supabase
      .from('agency_members')
      .select('role, is_active')
      .eq('agency_id', reqData.agency_id)
      .eq('user_id', user.id)
      .eq('is_active', true)
      .maybeSingle();

    if (
      membershipError ||
      !membership ||
      (membership.role !== 'agency_admin' && membership.role !== 'project_manager')
    ) {
      return {
        project: null,
        milestonesCreated: 0,
        tasksCreated: 0,
        error:
          'Only active Agency Admins and Project Managers can convert an approved request into a project.',
      };
    }

    // 2. Duplicate conversion guard — check if project already exists for source_request_id
    const { data: existingProjData } = await supabase
      .from('projects')
      .select(CLIENT_SAFE_PROJECT_COLUMNS)
      .eq('source_request_id', reqData.id)
      .maybeSingle();

    let projectRow: ProjectRow | null = existingProjData
      ? (existingProjData as unknown as ProjectRow)
      : null;
    const alreadyExisted = Boolean(projectRow);

    if (!projectRow && reqData.status !== 'Approved') {
      return {
        project: null,
        milestonesCreated: 0,
        tasksCreated: 0,
        error:
          reqData.status === 'Converted'
            ? 'This request is already marked Converted, though no linked project is visible.'
            : `Cannot convert a request with status "${reqData.status}". Approve the scope and AI analysis first.`,
      };
    }

    // 3. Resolve the approved AI analysis strictly via scope_approvals / ai_analyses
    const { data: approvalRow } = await supabase
      .from('scope_approvals')
      .select('analysis_id')
      .eq('request_id', reqData.id)
      .eq('decision', 'approved')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    interface ApprovedAnalysisSnapshot {
      id: string;
      business_goal: string;
      suggested_phases: AnalysisPhase[] | null;
      version: number;
    }

    const fetchApprovedAnalysis = async (): Promise<ApprovedAnalysisSnapshot | null> => {
      if (approvalRow?.analysis_id) {
        const { data } = await supabase!
          .from('ai_analyses')
          .select('id, business_goal, suggested_phases, version')
          .eq('id', approvalRow.analysis_id)
          .eq('request_id', reqData.id)
          .eq('agency_id', reqData.agency_id)
          .maybeSingle();
        if (data) {
          return data as unknown as ApprovedAnalysisSnapshot;
        }
      }

      const { data } = await supabase!
        .from('ai_analyses')
        .select('id, business_goal, suggested_phases, version')
        .eq('request_id', reqData.id)
        .eq('agency_id', reqData.agency_id)
        .eq('analysis_status', 'Approved')
        .order('version', { ascending: false })
        .limit(1)
        .maybeSingle();

      return data ? (data as unknown as ApprovedAnalysisSnapshot) : null;
    };

    const approvedAnalysis = await fetchApprovedAnalysis();

    if (!approvedAnalysis && !alreadyExisted) {
      return {
        project: null,
        milestonesCreated: 0,
        tasksCreated: 0,
        error:
          'An approved AI brief analysis is required before converting this request into a project.',
      };
    }

    // Validate requested owner_id belongs to this agency, otherwise default to caller
    let resolvedOwnerId: string = user.id;
    if (input.ownerId && isValidUuid(input.ownerId) && input.ownerId !== user.id) {
      const { data: ownerMembership } = await supabase
        .from('agency_members')
        .select('user_id')
        .eq('agency_id', reqData.agency_id)
        .eq('user_id', input.ownerId)
        .eq('is_active', true)
        .maybeSingle();
      if (ownerMembership?.user_id) {
        resolvedOwnerId = ownerMembership.user_id;
      }
    }

    const phases: AnalysisPhase[] = Array.isArray(approvedAnalysis?.suggested_phases)
      ? approvedAnalysis.suggested_phases
      : [];
    const firstPhase = phases[0];
    const now = new Date();
    const startDate = now.toISOString().slice(0, 10);
    const totalDays = Math.max(28, phases.length * 14);
    const targetDate = addDaysIso(now, totalDays);
    const projectTypeLabel = getProjectTypeLabel(
      reqData.project_type as Parameters<typeof getProjectTypeLabel>[0]
    );

    // 4. Insert public.projects row (retry only on project_code collision; return winner on source_request_id 23505)
    if (!projectRow) {
      for (let attempt = 0; attempt < 3; attempt += 1) {
        const { data: inserted, error: insertError } = await supabase
          .from('projects')
          .insert({
            agency_id: reqData.agency_id,
            source_request_id: reqData.id,
            client_user_id: reqData.client_user_id,
            owner_id: resolvedOwnerId,
            project_code: generateProjectCode(),
            name: `${reqData.business_name} — ${projectTypeLabel}`,
            client_name: reqData.business_name,
            project_type: projectTypeLabel,
            objective:
              approvedAnalysis?.business_goal?.trim() ||
              reqData.objectives?.trim() ||
              reqData.what_to_build?.trim() ||
              'Approved client project engagement.',
            current_phase: firstPhase
              ? `${firstPhase.phaseNumber} · ${firstPhase.name}`
              : 'Phase 01 · Discovery',
            health: 'On Track',
            start_date: startDate,
            target_date: targetDate,
            internal_status_note: '',
          })
          .select(CLIENT_SAFE_PROJECT_COLUMNS)
          .single();

        if (!insertError && inserted) {
          projectRow = inserted as unknown as ProjectRow;
          break;
        }

        if (insertError?.code === '23505') {
          if (/source_request_id/i.test(insertError.message ?? '')) {
            const { data: winner } = await supabase
              .from('projects')
              .select(CLIENT_SAFE_PROJECT_COLUMNS)
              .eq('source_request_id', reqData.id)
              .maybeSingle();
            if (winner) {
              projectRow = winner as unknown as ProjectRow;
              break;
            }
          }
          if (/project_code/i.test(insertError.message ?? '')) {
            continue;
          }
        }

        return {
          project: null,
          milestonesCreated: 0,
          tasksCreated: 0,
          error: formatProjectError(insertError, 'Failed to create project workspace.'),
        };
      }
    }

    if (!projectRow) {
      return {
        project: null,
        milestonesCreated: 0,
        tasksCreated: 0,
        error: 'Unable to generate a unique project code. Please try again.',
      };
    }

    const warnings: string[] = [];
    let milestonesCreated = 0;
    let tasksCreated = 0;

    // 5. Idempotent milestone seeding (only if 0 milestones currently exist for this project)
    const { data: existingMilestones } = await supabase
      .from('milestones')
      .select('id, sort_order, title')
      .eq('project_id', projectRow.id)
      .order('sort_order', { ascending: true });

    let milestoneRows: Array<{ id: string; sort_order: number }> = (existingMilestones ??
      []) as Array<{ id: string; sort_order: number }>;

    if (milestoneRows.length === 0 && phases.length > 0) {
      const milestonePayload = phases.map((phase, idx) => ({
        project_id: projectRow!.id,
        title: `${phase.phaseNumber}: ${phase.name}`.slice(0, 180),
        description: phase.objective || '',
        target_date: addDaysIso(now, (idx + 1) * 14),
        status: idx === 0 ? ('In Progress' as const) : ('Planned' as const),
        completion_progress: 0,
        client_visible: true,
        sort_order: idx,
      }));

      const { data: insertedMs, error: msErr } = await supabase
        .from('milestones')
        .insert(milestonePayload)
        .select('id, sort_order');

      if (msErr) {
        warnings.push('Project created, but milestones could not be seeded automatically.');
      } else {
        milestoneRows = (insertedMs ?? []) as Array<{ id: string; sort_order: number }>;
        milestonesCreated = milestoneRows.length;
      }
    }

    // 6. Idempotent task seeding (only if 0 tasks currently exist for this project)
    const { count: existingTaskCount } = await supabase
      .from('tasks')
      .select('id', { count: 'exact', head: true })
      .eq('project_id', projectRow.id);

    if ((existingTaskCount ?? 0) === 0 && phases.length > 0) {
      const milestoneByOrder = new Map(milestoneRows.map((m) => [m.sort_order, m.id]));
      const taskPayload: Array<Record<string, unknown>> = [];

      phases.forEach((phase, phaseIdx) => {
        const milestoneId = milestoneByOrder.get(phaseIdx) ?? null;
        const draftTasks = Array.isArray(phase.draftTasks) ? phase.draftTasks : [];
        draftTasks.forEach((taskTitle, taskIdx) => {
          const cleanTitle = typeof taskTitle === 'string' ? taskTitle.trim() : '';
          if (!cleanTitle) return;
          taskPayload.push({
            project_id: projectRow!.id,
            milestone_id: milestoneId,
            assignee_id: null,
            created_by: user.id,
            title: cleanTitle.slice(0, 200),
            description: `Generated from ${phase.phaseNumber} (${phase.name}): ${phase.objective}`,
            priority: taskIdx === 0 ? 'High' : 'Medium',
            status: phaseIdx === 0 && taskIdx === 0 ? 'To Do' : 'Backlog',
            due_date: addDaysIso(now, phaseIdx * 14 + (taskIdx + 1) * 4),
          });
        });
      });

      if (taskPayload.length > 0) {
        const { data: insertedTasks, error: taskErr } = await supabase
          .from('tasks')
          .insert(taskPayload)
          .select('id');

        if (taskErr) {
          warnings.push('Project created, but initial draft tasks could not be seeded.');
        } else {
          tasksCreated = insertedTasks?.length ?? taskPayload.length;
        }
      }
    }

    // 7. Seed one published kickoff update if none exist yet
    const { count: existingUpdatesCount } = await supabase
      .from('project_updates')
      .select('id', { count: 'exact', head: true })
      .eq('project_id', projectRow.id);

    if ((existingUpdatesCount ?? 0) === 0) {
      const { error: updErr } = await supabase.from('project_updates').insert({
        project_id: projectRow.id,
        author_id: user.id,
        title: 'Project Kickoff & Approved Scope',
        message: `Welcome to your ${reqData.business_name} delivery workspace. Your approved scope from brief ${reqData.reference_code} is organised into ${milestoneRows.length} milestone${milestoneRows.length === 1 ? '' : 's'}.`,
        is_published: true,
        published_at: now.toISOString(),
      });
      if (updErr) {
        warnings.push('Initial client kickoff update could not be published automatically.');
      }
    }

    // 8. Transition client_requests.status to 'Converted'
    if (reqData.status !== 'Converted') {
      const { error: statusErr } = await supabase
        .from('client_requests')
        .update({ status: 'Converted', rejection_reason: null })
        .eq('id', reqData.id);

      if (statusErr) {
        warnings.push('Project created, but client request status could not be updated to Converted.');
      }
    }

    // 9. Log client-visible project creation activity (only once when newly created)
    if (!alreadyExisted) {
      await supabase.from('activity_logs').insert({
        agency_id: reqData.agency_id,
        project_id: projectRow.id,
        request_id: reqData.id,
        actor_id: user.id,
        event_type: 'Project created',
        summary: `Converted approved brief ${reqData.reference_code} into project ${projectRow.project_code}.`,
        is_client_visible: true,
      });
    }

    return {
      project: mapProjectRow(projectRow),
      milestonesCreated,
      tasksCreated,
      alreadyExisted,
      warning: warnings.length > 0 ? warnings.join(' ') : null,
      error: null,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : undefined;
    return {
      project: null,
      milestonesCreated: 0,
      tasksCreated: 0,
      error: formatProjectError({ message }, 'Failed to convert request to project.'),
    };
  }
}

async function resolveProfileNames(userIds: Array<string | null | undefined>): Promise<Map<string, ProfileLookupRow>> {
  const map = new Map<string, ProfileLookupRow>();
  if (!supabase) return map;

  const unique = Array.from(
    new Set(userIds.filter((id): id is string => typeof id === 'string' && isValidUuid(id)))
  );
  if (unique.length === 0) return map;

  const { data } = await supabase
    .from('profiles')
    .select('id, full_name, email')
    .in('id', unique);

  for (const row of (data ?? []) as unknown as ProfileLookupRow[]) {
    map.set(row.id, row);
  }
  return map;
}

function displayNameFromProfile(profile?: ProfileLookupRow, fallback = 'Workspace Member'): string {
  if (!profile) return fallback;
  return profile.full_name?.trim() || profile.email?.trim() || fallback;
}

async function fetchActiveAgencyMembers(
  agencyId: string
): Promise<PersistedAgencyMemberOption[]> {
  if (!supabase || !isValidUuid(agencyId)) return [];

  const { data: membersData } = await supabase
    .from('agency_members')
    .select('user_id, role, title, is_active')
    .eq('agency_id', agencyId)
    .eq('is_active', true);

  const memberRows = (membersData ?? []) as unknown as AgencyMemberRow[];
  if (memberRows.length === 0) return [];

  const profileMap = await resolveProfileNames(memberRows.map((m) => m.user_id));

  return memberRows
    .map((m) => {
      const profile = profileMap.get(m.user_id);
      const email = profile?.email?.trim() ?? '';
      const fullName = profile?.full_name?.trim() || email || 'Agency Member';
      return {
        userId: m.user_id,
        fullName,
        email,
        role: m.role,
        title: m.title?.trim() ?? '',
      };
    })
    .sort((a, b) => a.fullName.localeCompare(b.fullName));
}

function enrichProjects(
  projects: PersistedProjectSummary[],
  milestones: Array<{ project_id: string; status: MilestoneStatus; completion_progress: number }>,
  tasks: Array<{ project_id: string; status: TaskColumnStatus; due_date: string | null }>,
  nameByUserId: Map<string, string>
): PersistedProjectSummaryEnriched[] {
  const todayIso = new Date().toISOString().slice(0, 10);

  const msByProject = new Map<string, Array<{ status: MilestoneStatus; completion_progress: number }>>();
  for (const ms of milestones) {
    const list = msByProject.get(ms.project_id) ?? [];
    list.push(ms);
    msByProject.set(ms.project_id, list);
  }

  const tasksByProject = new Map<string, Array<{ status: TaskColumnStatus; due_date: string | null }>>();
  for (const t of tasks) {
    const list = tasksByProject.get(t.project_id) ?? [];
    list.push(t);
    tasksByProject.set(t.project_id, list);
  }

  return projects.map((proj) => {
    const pMs = msByProject.get(proj.id) ?? [];
    const pTasks = tasksByProject.get(proj.id) ?? [];
    const completedMilestoneCount = pMs.filter((m) => m.status === 'Completed').length;
    const averageMilestoneProgress =
      pMs.length === 0
        ? 0
        : Math.round(
            pMs.reduce((acc, m) => acc + Math.min(100, Math.max(0, m.completion_progress)), 0) /
              pMs.length
          );
    const doneTaskCount = pTasks.filter((t) => t.status === 'Done').length;
    const overdueTaskCount = pTasks.filter(
      (t) => t.status !== 'Done' && Boolean(t.due_date) && (t.due_date as string) < todayIso
    ).length;

    return {
      ...proj,
      ownerName: proj.ownerId ? nameByUserId.get(proj.ownerId) ?? 'Agency Lead' : 'Unassigned',
      milestoneCount: pMs.length,
      completedMilestoneCount,
      averageMilestoneProgress,
      taskCount: pTasks.length,
      doneTaskCount,
      overdueTaskCount,
    };
  });
}

export async function fetchAgencyProjectsList(agencyId?: string | null): Promise<{
  projects: PersistedProjectSummaryEnriched[];
  error: string | null;
}> {
  if (!supabase) {
    return {
      projects: [],
      error: supabaseConfigError ?? 'Database service is unavailable.',
    };
  }

  try {
    let query = supabase
      .from('projects')
      .select(CLIENT_SAFE_PROJECT_COLUMNS)
      .order('created_at', { ascending: false })
      .limit(50);

    if (agencyId && isValidUuid(agencyId)) {
      query = query.eq('agency_id', agencyId);
    }

    const { data, error } = await query;
    if (error) {
      return {
        projects: [],
        error: formatProjectError(error, 'Unable to load agency projects.'),
      };
    }

    const projects = ((data ?? []) as unknown as ProjectRow[]).map(mapProjectRow);
    if (projects.length === 0) {
      return { projects: [], error: null };
    }

    const projectIds = projects.map((p) => p.id);
    const ownerIds = projects.map((p) => p.ownerId);

    const [msResp, tasksResp, profileMap] = await Promise.all([
      supabase
        .from('milestones')
        .select('project_id, status, completion_progress')
        .in('project_id', projectIds),
      supabase
        .from('tasks')
        .select('project_id, status, due_date')
        .in('project_id', projectIds),
      resolveProfileNames(ownerIds),
    ]);

    const nameByUserId = new Map<string, string>();
    profileMap.forEach((p, id) => {
      nameByUserId.set(id, displayNameFromProfile(p, 'Agency Lead'));
    });

    return {
      projects: enrichProjects(
        projects,
        (msResp.data ?? []) as Array<{
          project_id: string;
          status: MilestoneStatus;
          completion_progress: number;
        }>,
        (tasksResp.data ?? []) as Array<{
          project_id: string;
          status: TaskColumnStatus;
          due_date: string | null;
        }>,
        nameByUserId
      ),
      error: null,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : undefined;
    return {
      projects: [],
      error: formatProjectError({ message }, 'Unable to load agency projects.'),
    };
  }
}

/**
 * Full loader for live Supabase projects on /app/projects/:id (Phase 7C-4 execution workspace).
 */
export async function fetchAgencyProjectDetail(projectId: string): Promise<{
  project: PersistedProjectDetail | null;
  notFound?: boolean;
  error: string | null;
}> {
  if (!supabase) {
    return {
      project: null,
      error: supabaseConfigError ?? 'Database service is unavailable.',
    };
  }

  if (!isValidUuid(projectId)) {
    return { project: null, notFound: true, error: null };
  }

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { data: projData, error: projError } = await supabase
      .from('projects')
      .select(CLIENT_SAFE_PROJECT_COLUMNS)
      .eq('id', projectId)
      .maybeSingle();

    if (projError) {
      return {
        project: null,
        error: formatProjectError(projError, 'Unable to load project workspace.'),
      };
    }

    if (!projData) {
      return { project: null, notFound: true, error: null };
    }

    const proj = mapProjectRow(projData as unknown as ProjectRow);

    const [
      milestonesResp,
      tasksResp,
      updatesResp,
      activitiesResp,
      projectClarResp,
      reqClarResp,
      commentsResp,
      filesResp,
      srcReqResp,
      approvalResp,
      agencyMembers,
    ] = await Promise.all([
      supabase
        .from('milestones')
        .select(MILESTONE_COLUMNS)
        .eq('project_id', proj.id)
        .order('sort_order', { ascending: true }),
      supabase
        .from('tasks')
        .select(TASK_COLUMNS)
        .eq('project_id', proj.id)
        .order('created_at', { ascending: true }),
      supabase
        .from('project_updates')
        .select(UPDATE_COLUMNS)
        .eq('project_id', proj.id)
        .order('created_at', { ascending: false }),
      supabase
        .from('activity_logs')
        .select(ACTIVITY_COLUMNS)
        .eq('project_id', proj.id)
        .order('created_at', { ascending: false })
        .limit(40),
      supabase
        .from('clarifications')
        .select(CLARIFICATION_COLUMNS)
        .eq('project_id', proj.id)
        .order('asked_at', { ascending: false }),
      proj.sourceRequestId
        ? supabase
            .from('clarifications')
            .select(CLARIFICATION_COLUMNS)
            .eq('request_id', proj.sourceRequestId)
            .order('asked_at', { ascending: false })
        : Promise.resolve({ data: [], error: null }),
      supabase
        .from('project_comments')
        .select(PROJECT_COMMENT_COLUMNS)
        .eq('project_id', proj.id)
        .order('created_at', { ascending: true }),
      supabase
        .from('project_files')
        .select(PROJECT_FILE_COLUMNS)
        .eq('project_id', proj.id)
        .order('created_at', { ascending: false }),
      proj.sourceRequestId
        ? supabase
            .from('client_requests')
            .select('reference_code')
            .eq('id', proj.sourceRequestId)
            .maybeSingle()
        : Promise.resolve({ data: null, error: null }),
      proj.sourceRequestId
        ? supabase
            .from('scope_approvals')
            .select('analysis_id')
            .eq('request_id', proj.sourceRequestId)
            .eq('decision', 'approved')
            .order('created_at', { ascending: false })
            .limit(1)
            .maybeSingle()
        : Promise.resolve({ data: null, error: null }),
      fetchActiveAgencyMembers(proj.agencyId),
    ]);

    const taskRows = (tasksResp.data ?? []) as unknown as TaskRow[];
    const taskIds = taskRows.map((t) => t.id);

    let taskCommentCounts: Record<string, number> = {};
    if (taskIds.length > 0) {
      const { data: tcData } = await supabase
        .from('task_comments')
        .select('task_id')
        .in('task_id', taskIds);
      const counts: Record<string, number> = {};
      for (const row of (tcData ?? []) as Array<{ task_id: string }>) {
        counts[row.task_id] = (counts[row.task_id] ?? 0) + 1;
      }
      taskCommentCounts = counts;
    }

    let approvedAnalysisVersion: number | null = null;
    const approvedAnalysisId = approvalResp.data?.analysis_id ?? null;
    if (approvedAnalysisId) {
      const { data: verData } = await supabase
        .from('ai_analyses')
        .select('version')
        .eq('id', approvedAnalysisId)
        .maybeSingle();
      if (verData?.version) {
        approvedAnalysisVersion = Number(verData.version);
      }
    }

    const memberNameById = new Map<string, string>();
    for (const m of agencyMembers) {
      memberNameById.set(m.userId, m.fullName);
    }

    const updateRows = (updatesResp.data ?? []) as unknown as UpdateRow[];
    const commentRows = (commentsResp.data ?? []) as unknown as CommentRow[];
    const fileRows = (filesResp.data ?? []) as unknown as ProjectFileRow[];

    const unresolvedUserIds = [
      proj.ownerId,
      ...updateRows.map((u) => u.author_id),
      ...commentRows.map((c) => c.author_id),
      ...fileRows.map((f) => f.uploaded_by),
    ].filter((id): id is string => typeof id === 'string' && id.length > 0 && !memberNameById.has(id));

    if (unresolvedUserIds.length > 0) {
      const extraProfiles = await resolveProfileNames(unresolvedUserIds);
      extraProfiles.forEach((p, id) => {
        memberNameById.set(id, displayNameFromProfile(p, 'Workspace User'));
      });
    }

    const callerMember = user
      ? agencyMembers.find((m) => m.userId === user.id) ?? null
      : null;

    const clarificationMap = new Map<string, PersistedClarification>();
    for (const row of [
      ...((projectClarResp.data ?? []) as unknown as ClarificationRow[]),
      ...((reqClarResp.data ?? []) as unknown as ClarificationRow[]),
    ]) {
      clarificationMap.set(row.id, mapClarificationRow(row));
    }

    const ownerName = proj.ownerId
      ? memberNameById.get(proj.ownerId) ?? 'Agency Lead'
      : 'Unassigned';

    const comments: PersistedProjectComment[] = commentRows.map((c) => ({
      id: c.id,
      projectId: c.project_id,
      authorId: c.author_id,
      authorName:
        c.author_role === 'Client'
          ? memberNameById.get(c.author_id) ?? proj.clientName
          : memberNameById.get(c.author_id) ?? 'Project Team',
      authorRole: c.author_role,
      body: c.body,
      isClientVisible: c.is_client_visible,
      createdAt: c.created_at,
      updatedAt: c.updated_at ?? c.created_at,
    }));

    const files: PersistedProjectFile[] = fileRows.map((f) => ({
      id: f.id,
      projectId: f.project_id,
      uploadedBy: f.uploaded_by ?? '',
      uploaderName: f.uploaded_by
        ? memberNameById.get(f.uploaded_by) ?? (f.uploaded_by === proj.clientUserId ? proj.clientName : 'Workspace User')
        : 'Workspace User',
      fileName: f.file_name,
      fileSizeBytes: Number(f.file_size_bytes),
      mimeType: f.mime_type ?? '',
      fileExtension: f.file_extension,
      storageBucket: f.storage_bucket ?? 'project-files',
      storagePath: f.storage_path ?? '',
      clientVisible: Boolean(f.client_visible),
      accessLabel: f.access_label,
      createdAt: f.created_at,
    }));

    return {
      project: {
        ...proj,
        ownerName,
        sourceRequestReference: srcReqResp.data?.reference_code ?? null,
        approvedAnalysisId,
        approvedAnalysisVersion,
        milestones: ((milestonesResp.data ?? []) as unknown as MilestoneRow[]).map(
          mapMilestoneRow
        ),
        tasks: taskRows.map(mapTaskRow),
        updates: updateRows.map((r) =>
          mapUpdateRow(r, memberNameById.get(r.author_id) ?? 'Project Manager')
        ),
        clarifications: Array.from(clarificationMap.values()),
        comments,
        files,
        activities: ((activitiesResp.data ?? []) as unknown as ActivityRow[]).map(
          mapActivityRow
        ),
        taskCommentCounts,
        agencyMembers,
        callerRole: callerMember?.role ?? null,
        callerUserId: user?.id ?? null,
      },
      error: null,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : undefined;
    return {
      project: null,
      error: formatProjectError({ message }, 'Unable to load project details.'),
    };
  }
}

/* ============================================================================
   CLIENT PORTAL REAL DATABASE LOADERS & ACTIONS (Strict RLS + client-safe cols)
   ============================================================================ */

export async function fetchClientPortalProjectsFromDb(): Promise<{
  projects: ClientPortalProjectSummary[];
  error: string | null;
  requiresAuth?: boolean;
}> {
  if (!supabase) {
    return {
      projects: [],
      error: supabaseConfigError ?? 'Database service is unavailable.',
    };
  }

  try {
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return {
        projects: [],
        requiresAuth: true,
        error: 'Please sign in to access your client portal.',
      };
    }

    const { data: projectRowsData, error: projError } = await supabase
      .from('projects')
      .select(CLIENT_SAFE_PROJECT_COLUMNS)
      .eq('client_user_id', user.id)
      .order('created_at', { ascending: false });

    if (projError) {
      return {
        projects: [],
        error: formatProjectError(projError, 'Unable to load your projects.'),
      };
    }

    const rows = (projectRowsData ?? []) as unknown as ProjectRow[];
    if (rows.length === 0) {
      return { projects: [], error: null };
    }

    const projectIds = rows.map((r) => r.id);
    const requestIds = rows
      .map((r) => r.source_request_id)
      .filter((id): id is string => Boolean(id));

    const [milestonesResp, updatesResp, projectClarResp, reqClarResp] = await Promise.all([
      supabase
        .from('milestones')
        .select('project_id, completion_progress')
        .in('project_id', projectIds)
        .eq('client_visible', true),
      supabase
        .from('project_updates')
        .select('id, project_id, title, message, published_at, created_at')
        .in('project_id', projectIds)
        .eq('is_published', true)
        .order('published_at', { ascending: false }),
      supabase
        .from('clarifications')
        .select('id, project_id, request_id, status')
        .in('project_id', projectIds)
        .eq('status', 'Pending'),
      requestIds.length > 0
        ? supabase
            .from('clarifications')
            .select('id, project_id, request_id, status')
            .in('request_id', requestIds)
            .eq('status', 'Pending')
        : Promise.resolve({ data: [], error: null }),
    ]);

    const msByProject = new Map<string, Array<{ completionProgress: number }>>();
    for (const ms of (milestonesResp.data ?? []) as Array<{
      project_id: string;
      completion_progress: number;
    }>) {
      const list = msByProject.get(ms.project_id) ?? [];
      list.push({ completionProgress: ms.completion_progress });
      msByProject.set(ms.project_id, list);
    }

    const latestUpdateByProject = new Map<string, ClientPortalUpdate>();
    for (const upd of (updatesResp.data ?? []) as Array<{
      id: string;
      project_id: string;
      title: string;
      message: string;
      published_at: string | null;
      created_at: string;
    }>) {
      if (!latestUpdateByProject.has(upd.project_id)) {
        latestUpdateByProject.set(upd.project_id, {
          id: upd.id,
          title: upd.title,
          message: upd.message,
          managerName: 'Project Team',
          publishedAt: formatReadableTimestamp(upd.published_at ?? upd.created_at),
        });
      }
    }

    const seenClarByProject = new Map<string, Set<string>>();
    const projectByRequest = new Map(
      rows
        .filter((r) => Boolean(r.source_request_id))
        .map((r) => [r.source_request_id as string, r.id])
    );

    for (const clr of [
      ...((projectClarResp.data ?? []) as Array<{
        id: string;
        project_id: string | null;
        request_id: string | null;
      }>),
      ...((reqClarResp.data ?? []) as Array<{
        id: string;
        project_id: string | null;
        request_id: string | null;
      }>),
    ]) {
      const pid = clr.project_id ?? (clr.request_id ? projectByRequest.get(clr.request_id) : null);
      if (!pid) continue;
      const set = seenClarByProject.get(pid) ?? new Set<string>();
      set.add(clr.id);
      seenClarByProject.set(pid, set);
    }

    return {
      projects: rows.map((row) => ({
        id: row.id,
        name: row.name,
        clientName: row.client_name,
        projectType: row.project_type,
        status: mapHealthToPortalStatus(row.health),
        progressPercent: computeProgressPercent(msByProject.get(row.id) ?? []),
        latestPublishedUpdate: latestUpdateByProject.get(row.id) ?? null,
        pendingClarificationsCount: seenClarByProject.get(row.id)?.size ?? 0,
      })),
      error: null,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : undefined;
    return {
      projects: [],
      error: formatProjectError({ message }, 'Unable to load your projects.'),
    };
  }
}

export async function fetchClientPortalProjectDetailFromDb(projectId: string): Promise<{
  project: ClientPortalProjectDetail | null;
  notFound?: boolean;
  error: string | null;
}> {
  if (!supabase) {
    return {
      project: null,
      error: supabaseConfigError ?? 'Database service is unavailable.',
    };
  }

  if (!isValidUuid(projectId)) {
    return { project: null, notFound: true, error: null };
  }

  try {
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { project: null, error: 'Please sign in to view this project.' };
    }

    const { data: projData, error: projError } = await supabase
      .from('projects')
      .select(CLIENT_SAFE_PROJECT_COLUMNS)
      .eq('id', projectId)
      .eq('client_user_id', user.id)
      .maybeSingle();

    if (projError) {
      return {
        project: null,
        error: formatProjectError(projError, 'Unable to load this project.'),
      };
    }

    if (!projData) {
      return { project: null, notFound: true, error: null };
    }

    const proj = projData as unknown as ProjectRow;

    const [
      milestonesResp,
      updatesResp,
      projectClarResp,
      reqClarResp,
      commentsResp,
      filesResp,
    ] = await Promise.all([
      supabase
        .from('milestones')
        .select('id, title, description, target_date, status, completion_progress')
        .eq('project_id', proj.id)
        .eq('client_visible', true)
        .order('sort_order', { ascending: true }),
      supabase
        .from('project_updates')
        .select('id, title, message, published_at, created_at')
        .eq('project_id', proj.id)
        .eq('is_published', true)
        .order('published_at', { ascending: false }),
      supabase
        .from('clarifications')
        .select(CLARIFICATION_COLUMNS)
        .eq('project_id', proj.id)
        .order('asked_at', { ascending: false }),
      proj.source_request_id
        ? supabase
            .from('clarifications')
            .select(CLARIFICATION_COLUMNS)
            .eq('request_id', proj.source_request_id)
            .order('asked_at', { ascending: false })
        : Promise.resolve({ data: [], error: null }),
      supabase
        .from('project_comments')
        .select('id, project_id, author_id, author_role, body, is_client_visible, created_at')
        .eq('project_id', proj.id)
        .eq('is_client_visible', true)
        .order('created_at', { ascending: true }),
      supabase
        .from('project_files')
        .select('id, project_id, uploaded_by, file_name, file_size_bytes, file_extension, storage_path, access_label, created_at')
        .eq('project_id', proj.id)
        .eq('client_visible', true)
        .order('created_at', { ascending: false }),
    ]);

    const milestones: ClientPortalMilestone[] = (
      (milestonesResp.data ?? []) as Array<{
        id: string;
        title: string;
        description: string;
        target_date: string;
        status: MilestoneStatus;
        completion_progress: number;
      }>
    ).map((ms) => ({
      id: ms.id,
      name: ms.title,
      description: ms.description?.trim() || 'Scheduled project delivery checkpoint.',
      targetDate: ms.target_date,
      status: ms.status,
      completionProgress: ms.completion_progress,
    }));

    const publishedUpdates: ClientPortalUpdate[] = (
      (updatesResp.data ?? []) as Array<{
        id: string;
        title: string;
        message: string;
        published_at: string | null;
        created_at: string;
      }>
    ).map((upd) => ({
      id: upd.id,
      title: upd.title,
      message: upd.message,
      managerName: 'Project Team',
      publishedAt: formatReadableTimestamp(upd.published_at ?? upd.created_at),
    }));

    const clarMap = new Map<string, ClientPortalClarification>();
    for (const row of [
      ...((projectClarResp.data ?? []) as unknown as ClarificationRow[]),
      ...((reqClarResp.data ?? []) as unknown as ClarificationRow[]),
    ]) {
      clarMap.set(row.id, {
        id: row.id,
        question: row.question,
        askedAt: formatReadableTimestamp(row.asked_at),
        status: row.status,
        answer: row.answer ?? undefined,
        answeredAt: row.answered_at ? formatReadableTimestamp(row.answered_at) : undefined,
      });
    }

    const comments: ClientPortalComment[] = (
      (commentsResp.data ?? []) as unknown as CommentRow[]
    ).map((c) => ({
      id: c.id,
      authorName: c.author_role === 'Client' ? 'You' : 'Project Team',
      authorRole: c.author_role,
      createdAt: formatReadableTimestamp(c.created_at),
      text: c.body,
    }));

    const files: ClientPortalFile[] = (
      (filesResp.data ?? []) as unknown as ProjectFileRow[]
    ).map((f) => ({
      id: f.id,
      name: f.file_name,
      size: Number(f.file_size_bytes),
      extension: f.file_extension,
      uploadedAt: f.created_at.slice(0, 10),
      accessLabel: f.access_label,
      storagePath: f.storage_path,
      uploadedBy: f.uploaded_by,
      canDelete: Boolean(f.uploaded_by && f.uploaded_by === user.id),
    }));

    return {
      project: {
        id: proj.id,
        name: proj.name,
        clientName: proj.client_name,
        projectType: proj.project_type,
        objective: proj.objective,
        status: mapHealthToPortalStatus(proj.health),
        overallProgress: computeProgressPercent(milestones),
        currentPhase: proj.current_phase,
        targetCompletionDate: proj.target_date ?? 'To be scheduled',
        latestPublishedUpdate: publishedUpdates[0] ?? null,
        milestones,
        publishedUpdates,
        clarifications: Array.from(clarMap.values()),
        comments,
        files,
      },
      error: null,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : undefined;
    return {
      project: null,
      error: formatProjectError({ message }, 'Unable to load project details.'),
    };
  }
}

export async function postClientPortalCommentToDb(input: {
  projectId: string;
  body: string;
}): Promise<{ comment: ClientPortalComment | null; error: string | null }> {
  if (!supabase) {
    return {
      comment: null,
      error: supabaseConfigError ?? 'Database service is unavailable.',
    };
  }

  const trimmed = input.body.trim();
  if (!trimmed) {
    return { comment: null, error: 'Please write a message before posting.' };
  }

  if (!isValidUuid(input.projectId)) {
    return { comment: null, error: 'Invalid project reference.' };
  }

  try {
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { comment: null, error: 'Please sign in again to post a comment.' };
    }

    const { data, error } = await supabase
      .from('project_comments')
      .insert({
        project_id: input.projectId,
        author_id: user.id,
        author_role: 'Client',
        body: trimmed,
        is_client_visible: true,
      })
      .select('id, author_role, body, created_at')
      .single();

    if (error || !data) {
      return {
        comment: null,
        error: formatProjectError(error, 'Unable to post comment.'),
      };
    }

    return {
      comment: {
        id: data.id,
        authorName: 'You',
        authorRole: 'Client',
        createdAt: formatReadableTimestamp(data.created_at),
        text: data.body,
      },
      error: null,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : undefined;
    return { comment: null, error: formatProjectError({ message }, 'Unable to post comment.') };
  }
}

/* ============================================================================
   PHASE 7C-4 PROJECT EXECUTION & COLLABORATION CRUD (Strict RLS Enforcement)
   ============================================================================ */

async function logProjectActivity(input: {
  agencyId: string;
  projectId: string;
  eventType: string;
  summary: string;
  isClientVisible?: boolean;
  callerRole?: 'agency_admin' | 'project_manager' | 'team_member' | null;
}): Promise<void> {
  if (!supabase || !isValidUuid(input.agencyId) || !isValidUuid(input.projectId)) return;
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    const isManager =
      input.callerRole === 'agency_admin' || input.callerRole === 'project_manager';
    await supabase.from('activity_logs').insert({
      agency_id: input.agencyId,
      project_id: input.projectId,
      actor_id: user.id,
      event_type: input.eventType,
      summary: input.summary,
      is_client_visible: Boolean(isManager && input.isClientVisible),
    });
  } catch {
    // Non-blocking best-effort activity logging
  }
}

/**
 * Manager-only project metadata update. Intentionally never modifies internal_status_note
 * (keep private notes in project_comments with is_client_visible = false).
 */
export async function updateAgencyProject(input: {
  projectId: string;
  agencyId: string;
  name?: string;
  objective?: string;
  currentPhase?: string;
  health?: ProjectHealth;
  ownerId?: string | null;
  startDate?: string;
  targetDate?: string | null;
}): Promise<{ project: PersistedProjectSummary | null; error: string | null }> {
  if (!supabase) {
    return { project: null, error: supabaseConfigError ?? 'Database service is unavailable.' };
  }
  if (!isValidUuid(input.projectId)) {
    return { project: null, error: 'Invalid project identifier.' };
  }

  const patch: Record<string, unknown> = {};
  if (input.name !== undefined) {
    const trimmed = input.name.trim();
    if (!trimmed) return { project: null, error: 'Project name is required.' };
    patch.name = trimmed.slice(0, 200);
  }
  if (input.objective !== undefined) patch.objective = input.objective.trim();
  if (input.currentPhase !== undefined) patch.current_phase = input.currentPhase.trim();
  if (input.health !== undefined) patch.health = input.health;
  if (input.ownerId !== undefined) {
    patch.owner_id = input.ownerId && isValidUuid(input.ownerId) ? input.ownerId : null;
  }
  if (input.startDate !== undefined && input.startDate) patch.start_date = input.startDate;
  if (input.targetDate !== undefined) patch.target_date = input.targetDate || null;

  if (Object.keys(patch).length === 0) {
    return { project: null, error: 'No project changes provided.' };
  }

  try {
    const { data, error } = await supabase
      .from('projects')
      .update(patch)
      .eq('id', input.projectId)
      .select(CLIENT_SAFE_PROJECT_COLUMNS)
      .single();

    if (error || !data) {
      return { project: null, error: formatProjectError(error, 'Unable to update project.') };
    }

    const mapped = mapProjectRow(data as unknown as ProjectRow);
    await logProjectActivity({
      agencyId: input.agencyId || mapped.agencyId,
      projectId: mapped.id,
      eventType: 'Project updated',
      summary: input.health
        ? `Updated project settings (health: ${mapped.health}).`
        : `Updated project details for "${mapped.name}".`,
      isClientVisible: false,
      callerRole: 'project_manager',
    });

    return { project: mapped, error: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : undefined;
    return { project: null, error: formatProjectError({ message }, 'Unable to update project.') };
  }
}

export async function createProjectMilestone(input: {
  projectId: string;
  agencyId: string;
  title: string;
  description?: string;
  targetDate: string;
  status: MilestoneStatus;
  completionProgress: number;
  clientVisible: boolean;
  sortOrder?: number;
}): Promise<{ milestone: PersistedProjectMilestone | null; error: string | null }> {
  if (!supabase) {
    return { milestone: null, error: supabaseConfigError ?? 'Database service is unavailable.' };
  }
  if (!isValidUuid(input.projectId)) {
    return { milestone: null, error: 'Invalid project identifier.' };
  }
  const title = input.title.trim();
  if (!title) return { milestone: null, error: 'Milestone title is required.' };
  if (!input.targetDate) return { milestone: null, error: 'Target date is required.' };

  const progress = Math.min(100, Math.max(0, Math.round(input.completionProgress)));

  try {
    const { data, error } = await supabase
      .from('milestones')
      .insert({
        project_id: input.projectId,
        title: title.slice(0, 180),
        description: (input.description ?? '').trim(),
        target_date: input.targetDate,
        status: input.status,
        completion_progress: progress,
        client_visible: input.clientVisible,
        sort_order: typeof input.sortOrder === 'number' ? input.sortOrder : 0,
      })
      .select(MILESTONE_COLUMNS)
      .single();

    if (error || !data) {
      return { milestone: null, error: formatProjectError(error, 'Unable to create milestone.') };
    }

    const mapped = mapMilestoneRow(data as unknown as MilestoneRow);
    await logProjectActivity({
      agencyId: input.agencyId,
      projectId: input.projectId,
      eventType: 'Milestone created',
      summary: `Created milestone "${mapped.title}" (${mapped.status}, ${mapped.completionProgress}%).`,
      isClientVisible: mapped.clientVisible,
      callerRole: 'project_manager',
    });

    return { milestone: mapped, error: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : undefined;
    return { milestone: null, error: formatProjectError({ message }, 'Unable to create milestone.') };
  }
}

export async function updateProjectMilestone(input: {
  milestoneId: string;
  projectId: string;
  agencyId: string;
  title?: string;
  description?: string;
  targetDate?: string;
  status?: MilestoneStatus;
  completionProgress?: number;
  clientVisible?: boolean;
}): Promise<{ milestone: PersistedProjectMilestone | null; error: string | null }> {
  if (!supabase) {
    return { milestone: null, error: supabaseConfigError ?? 'Database service is unavailable.' };
  }
  if (!isValidUuid(input.milestoneId)) {
    return { milestone: null, error: 'Invalid milestone identifier.' };
  }

  const patch: Record<string, unknown> = {};
  if (input.title !== undefined) {
    const trimmed = input.title.trim();
    if (!trimmed) return { milestone: null, error: 'Milestone title is required.' };
    patch.title = trimmed.slice(0, 180);
  }
  if (input.description !== undefined) patch.description = input.description.trim();
  if (input.targetDate !== undefined && input.targetDate) patch.target_date = input.targetDate;
  if (input.status !== undefined) patch.status = input.status;
  if (input.completionProgress !== undefined) {
    patch.completion_progress = Math.min(100, Math.max(0, Math.round(input.completionProgress)));
  }
  if (input.clientVisible !== undefined) patch.client_visible = input.clientVisible;

  if (Object.keys(patch).length === 0) {
    return { milestone: null, error: 'No milestone changes provided.' };
  }

  try {
    const { data, error } = await supabase
      .from('milestones')
      .update(patch)
      .eq('id', input.milestoneId)
      .select(MILESTONE_COLUMNS)
      .single();

    if (error || !data) {
      return { milestone: null, error: formatProjectError(error, 'Unable to update milestone.') };
    }

    const mapped = mapMilestoneRow(data as unknown as MilestoneRow);
    await logProjectActivity({
      agencyId: input.agencyId,
      projectId: input.projectId,
      eventType: 'Milestone updated',
      summary: `Updated milestone "${mapped.title}" (${mapped.status}, ${mapped.completionProgress}%).`,
      isClientVisible: mapped.clientVisible,
      callerRole: 'project_manager',
    });

    return { milestone: mapped, error: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : undefined;
    return { milestone: null, error: formatProjectError({ message }, 'Unable to update milestone.') };
  }
}

export async function deleteProjectMilestone(input: {
  milestoneId: string;
  projectId: string;
  agencyId: string;
  title: string;
}): Promise<{ error: string | null }> {
  if (!supabase) {
    return { error: supabaseConfigError ?? 'Database service is unavailable.' };
  }
  if (!isValidUuid(input.milestoneId)) {
    return { error: 'Invalid milestone identifier.' };
  }

  try {
    const { error } = await supabase.from('milestones').delete().eq('id', input.milestoneId);
    if (error) {
      return { error: formatProjectError(error, 'Unable to delete milestone.') };
    }

    await logProjectActivity({
      agencyId: input.agencyId,
      projectId: input.projectId,
      eventType: 'Milestone deleted',
      summary: `Deleted milestone "${input.title}". Linked tasks were unlinked.`,
      isClientVisible: false,
      callerRole: 'project_manager',
    });

    return { error: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : undefined;
    return { error: formatProjectError({ message }, 'Unable to delete milestone.') };
  }
}

export async function createProjectTask(input: {
  projectId: string;
  agencyId: string;
  title: string;
  description?: string;
  assigneeId?: string | null;
  priority: TaskPriority;
  status: TaskColumnStatus;
  dueDate?: string | null;
  milestoneId?: string | null;
  callerRole?: 'agency_admin' | 'project_manager' | 'team_member' | null;
}): Promise<{ task: PersistedProjectTask | null; error: string | null }> {
  if (!supabase) {
    return { task: null, error: supabaseConfigError ?? 'Database service is unavailable.' };
  }
  if (!isValidUuid(input.projectId)) {
    return { task: null, error: 'Invalid project identifier.' };
  }
  const title = input.title.trim();
  if (!title) return { task: null, error: 'Task title is required.' };

  try {
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    if (authError || !user) {
      return { task: null, error: 'Please sign in again to create tasks.' };
    }

    // Team members default to self-assignment so they can immediately update their own tasks
    // under guard_task_integrity() and tasks_update_assigned_team_member.
    const isTeamMember = input.callerRole === 'team_member';
    const resolvedAssigneeId = isTeamMember
      ? user.id
      : input.assigneeId && isValidUuid(input.assigneeId)
        ? input.assigneeId
        : null;

    const resolvedMilestoneId =
      input.milestoneId && isValidUuid(input.milestoneId) ? input.milestoneId : null;

    const { data, error } = await supabase
      .from('tasks')
      .insert({
        project_id: input.projectId,
        milestone_id: resolvedMilestoneId,
        assignee_id: resolvedAssigneeId,
        created_by: user.id,
        title: title.slice(0, 200),
        description: (input.description ?? '').trim(),
        priority: input.priority,
        status: input.status,
        due_date: input.dueDate || null,
      })
      .select(TASK_COLUMNS)
      .single();

    if (error || !data) {
      return { task: null, error: formatProjectError(error, 'Unable to create task.') };
    }

    const mapped = mapTaskRow(data as unknown as TaskRow);
    await logProjectActivity({
      agencyId: input.agencyId,
      projectId: input.projectId,
      eventType: 'Task created',
      summary: `Created task "${mapped.title}" in ${mapped.status}.`,
      isClientVisible: false,
      callerRole: input.callerRole,
    });

    return { task: mapped, error: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : undefined;
    return { task: null, error: formatProjectError({ message }, 'Unable to create task.') };
  }
}

export async function updateProjectTask(input: {
  taskId: string;
  projectId: string;
  agencyId: string;
  title?: string;
  description?: string;
  assigneeId?: string | null;
  priority?: TaskPriority;
  status?: TaskColumnStatus;
  dueDate?: string | null;
  milestoneId?: string | null;
  callerRole?: 'agency_admin' | 'project_manager' | 'team_member' | null;
}): Promise<{ task: PersistedProjectTask | null; error: string | null }> {
  if (!supabase) {
    return { task: null, error: supabaseConfigError ?? 'Database service is unavailable.' };
  }
  if (!isValidUuid(input.taskId)) {
    return { task: null, error: 'Invalid task identifier.' };
  }

  const isManager =
    input.callerRole === 'agency_admin' || input.callerRole === 'project_manager';

  const patch: Record<string, unknown> = {};
  if (input.title !== undefined) {
    const trimmed = input.title.trim();
    if (!trimmed) return { task: null, error: 'Task title is required.' };
    patch.title = trimmed.slice(0, 200);
  }
  if (input.description !== undefined) patch.description = input.description.trim();
  // Never send assignee_id for non-managers (guard_task_integrity forbids reassignment)
  if (isManager && input.assigneeId !== undefined) {
    patch.assignee_id =
      input.assigneeId && isValidUuid(input.assigneeId) ? input.assigneeId : null;
  }
  if (input.priority !== undefined) patch.priority = input.priority;
  if (input.status !== undefined) patch.status = input.status;
  if (input.dueDate !== undefined) patch.due_date = input.dueDate || null;
  if (input.milestoneId !== undefined) {
    patch.milestone_id =
      input.milestoneId && isValidUuid(input.milestoneId) ? input.milestoneId : null;
  }

  if (Object.keys(patch).length === 0) {
    return { task: null, error: 'No task changes provided.' };
  }

  try {
    const { data, error } = await supabase
      .from('tasks')
      .update(patch)
      .eq('id', input.taskId)
      .select(TASK_COLUMNS)
      .single();

    if (error || !data) {
      return { task: null, error: formatProjectError(error, 'Unable to update task.') };
    }

    const mapped = mapTaskRow(data as unknown as TaskRow);
    await logProjectActivity({
      agencyId: input.agencyId,
      projectId: input.projectId,
      eventType: input.status ? 'Task status changed' : 'Task updated',
      summary: input.status
        ? `Moved task "${mapped.title}" to ${mapped.status}.`
        : `Updated task "${mapped.title}".`,
      isClientVisible: false,
      callerRole: input.callerRole,
    });

    return { task: mapped, error: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : undefined;
    return { task: null, error: formatProjectError({ message }, 'Unable to update task.') };
  }
}

export async function deleteProjectTask(input: {
  taskId: string;
  projectId: string;
  agencyId: string;
  title: string;
}): Promise<{ error: string | null }> {
  if (!supabase) {
    return { error: supabaseConfigError ?? 'Database service is unavailable.' };
  }
  if (!isValidUuid(input.taskId)) {
    return { error: 'Invalid task identifier.' };
  }

  try {
    const { error } = await supabase.from('tasks').delete().eq('id', input.taskId);
    if (error) {
      return { error: formatProjectError(error, 'Unable to delete task.') };
    }

    await logProjectActivity({
      agencyId: input.agencyId,
      projectId: input.projectId,
      eventType: 'Task deleted',
      summary: `Deleted task "${input.title}".`,
      isClientVisible: false,
      callerRole: 'project_manager',
    });

    return { error: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : undefined;
    return { error: formatProjectError({ message }, 'Unable to delete task.') };
  }
}

export async function fetchTaskComments(
  taskId: string,
  memberNameById?: Map<string, string>
): Promise<{ comments: PersistedTaskComment[]; error: string | null }> {
  if (!supabase) {
    return { comments: [], error: supabaseConfigError ?? 'Database service is unavailable.' };
  }
  if (!isValidUuid(taskId)) {
    return { comments: [], error: 'Invalid task identifier.' };
  }

  try {
    const { data, error } = await supabase
      .from('task_comments')
      .select(TASK_COMMENT_COLUMNS)
      .eq('task_id', taskId)
      .order('created_at', { ascending: true });

    if (error) {
      return { comments: [], error: formatProjectError(error, 'Unable to load task comments.') };
    }

    const rows = (data ?? []) as unknown as TaskCommentRow[];
    const nameMap = new Map<string, string>(memberNameById ?? []);
    const missingIds = rows.map((r) => r.author_id).filter((id) => !nameMap.has(id));
    if (missingIds.length > 0) {
      const profiles = await resolveProfileNames(missingIds);
      profiles.forEach((p, id) => {
        nameMap.set(id, displayNameFromProfile(p, 'Team Member'));
      });
    }

    return {
      comments: rows.map((r) => ({
        id: r.id,
        taskId: r.task_id,
        authorId: r.author_id,
        authorName: nameMap.get(r.author_id) ?? 'Team Member',
        body: r.body,
        createdAt: r.created_at,
        updatedAt: r.updated_at,
      })),
      error: null,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : undefined;
    return { comments: [], error: formatProjectError({ message }, 'Unable to load task comments.') };
  }
}

export async function createTaskComment(input: {
  taskId: string;
  body: string;
  authorDisplayName?: string;
}): Promise<{ comment: PersistedTaskComment | null; error: string | null }> {
  if (!supabase) {
    return { comment: null, error: supabaseConfigError ?? 'Database service is unavailable.' };
  }
  const trimmed = input.body.trim();
  if (!trimmed) return { comment: null, error: 'Please write a comment before posting.' };
  if (!isValidUuid(input.taskId)) return { comment: null, error: 'Invalid task identifier.' };

  try {
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    if (authError || !user) {
      return { comment: null, error: 'Please sign in again to comment.' };
    }

    const { data, error } = await supabase
      .from('task_comments')
      .insert({
        task_id: input.taskId,
        author_id: user.id,
        body: trimmed,
      })
      .select(TASK_COMMENT_COLUMNS)
      .single();

    if (error || !data) {
      return { comment: null, error: formatProjectError(error, 'Unable to post task comment.') };
    }

    const row = data as unknown as TaskCommentRow;
    return {
      comment: {
        id: row.id,
        taskId: row.task_id,
        authorId: row.author_id,
        authorName: input.authorDisplayName ?? 'You',
        body: row.body,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      },
      error: null,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : undefined;
    return { comment: null, error: formatProjectError({ message }, 'Unable to post task comment.') };
  }
}

export async function updateTaskComment(input: {
  commentId: string;
  body: string;
}): Promise<{ comment: PersistedTaskComment | null; error: string | null }> {
  if (!supabase) {
    return { comment: null, error: supabaseConfigError ?? 'Database service is unavailable.' };
  }
  const trimmed = input.body.trim();
  if (!trimmed) return { comment: null, error: 'Comment text cannot be empty.' };
  if (!isValidUuid(input.commentId)) return { comment: null, error: 'Invalid comment identifier.' };

  try {
    const { data, error } = await supabase
      .from('task_comments')
      .update({ body: trimmed })
      .eq('id', input.commentId)
      .select(TASK_COMMENT_COLUMNS)
      .single();

    if (error || !data) {
      return { comment: null, error: formatProjectError(error, 'Unable to update comment.') };
    }

    const row = data as unknown as TaskCommentRow;
    return {
      comment: {
        id: row.id,
        taskId: row.task_id,
        authorId: row.author_id,
        authorName: 'You',
        body: row.body,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      },
      error: null,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : undefined;
    return { comment: null, error: formatProjectError({ message }, 'Unable to update comment.') };
  }
}

export async function deleteTaskComment(commentId: string): Promise<{ error: string | null }> {
  if (!supabase) {
    return { error: supabaseConfigError ?? 'Database service is unavailable.' };
  }
  if (!isValidUuid(commentId)) {
    return { error: 'Invalid comment identifier.' };
  }

  try {
    const { error } = await supabase.from('task_comments').delete().eq('id', commentId);
    if (error) {
      return { error: formatProjectError(error, 'Unable to delete comment.') };
    }
    return { error: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : undefined;
    return { error: formatProjectError({ message }, 'Unable to delete comment.') };
  }
}

export async function createProjectUpdate(input: {
  projectId: string;
  agencyId: string;
  title: string;
  message: string;
  isPublished: boolean;
  authorDisplayName?: string;
}): Promise<{ update: PersistedProjectUpdate | null; error: string | null }> {
  if (!supabase) {
    return { update: null, error: supabaseConfigError ?? 'Database service is unavailable.' };
  }
  const title = input.title.trim();
  const message = input.message.trim();
  if (!title || !message) {
    return { update: null, error: 'Both update title and message are required.' };
  }
  if (!isValidUuid(input.projectId)) {
    return { update: null, error: 'Invalid project identifier.' };
  }

  try {
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    if (authError || !user) {
      return { update: null, error: 'Please sign in again to create project updates.' };
    }

    const publishedAt = input.isPublished ? new Date().toISOString() : null;

    const { data, error } = await supabase
      .from('project_updates')
      .insert({
        project_id: input.projectId,
        author_id: user.id,
        title: title.slice(0, 200),
        message,
        is_published: input.isPublished,
        published_at: publishedAt,
      })
      .select(UPDATE_COLUMNS)
      .single();

    if (error || !data) {
      return { update: null, error: formatProjectError(error, 'Unable to save project update.') };
    }

    const mapped = mapUpdateRow(
      data as unknown as UpdateRow,
      input.authorDisplayName ?? 'Project Manager'
    );
    await logProjectActivity({
      agencyId: input.agencyId,
      projectId: input.projectId,
      eventType: input.isPublished ? 'Update published' : 'Update drafted',
      summary: `${input.isPublished ? 'Published' : 'Saved draft'} update "${mapped.title}".`,
      isClientVisible: input.isPublished,
      callerRole: 'project_manager',
    });

    return { update: mapped, error: null };
  } catch (err) {
    const messageErr = err instanceof Error ? err.message : undefined;
    return { update: null, error: formatProjectError({ message: messageErr }, 'Unable to save update.') };
  }
}

/**
 * Manager-only update/publish toggle for project_updates.
 * Intentionally never writes author_id so editing another manager's update preserves authorship.
 */
export async function updateProjectUpdate(input: {
  updateId: string;
  projectId: string;
  agencyId: string;
  title?: string;
  message?: string;
  isPublished?: boolean;
  existingAuthorName?: string;
}): Promise<{ update: PersistedProjectUpdate | null; error: string | null }> {
  if (!supabase) {
    return { update: null, error: supabaseConfigError ?? 'Database service is unavailable.' };
  }
  if (!isValidUuid(input.updateId)) {
    return { update: null, error: 'Invalid update identifier.' };
  }

  const patch: Record<string, unknown> = {};
  if (input.title !== undefined) {
    const trimmed = input.title.trim();
    if (!trimmed) return { update: null, error: 'Update title is required.' };
    patch.title = trimmed.slice(0, 200);
  }
  if (input.message !== undefined) {
    const trimmed = input.message.trim();
    if (!trimmed) return { update: null, error: 'Update message is required.' };
    patch.message = trimmed;
  }
  if (input.isPublished !== undefined) {
    patch.is_published = input.isPublished;
    patch.published_at = input.isPublished ? new Date().toISOString() : null;
  }

  if (Object.keys(patch).length === 0) {
    return { update: null, error: 'No update changes provided.' };
  }

  try {
    const { data, error } = await supabase
      .from('project_updates')
      .update(patch)
      .eq('id', input.updateId)
      .select(UPDATE_COLUMNS)
      .single();

    if (error || !data) {
      return { update: null, error: formatProjectError(error, 'Unable to update project update.') };
    }

    const mapped = mapUpdateRow(
      data as unknown as UpdateRow,
      input.existingAuthorName ?? 'Project Manager'
    );
    await logProjectActivity({
      agencyId: input.agencyId,
      projectId: input.projectId,
      eventType:
        input.isPublished === true
          ? 'Update published'
          : input.isPublished === false
            ? 'Update unpublished'
            : 'Update edited',
      summary: `${input.isPublished === true ? 'Published' : input.isPublished === false ? 'Moved to draft:' : 'Edited'} "${mapped.title}".`,
      isClientVisible: input.isPublished === true,
      callerRole: 'project_manager',
    });

    return { update: mapped, error: null };
  } catch (err) {
    const messageErr = err instanceof Error ? err.message : undefined;
    return { update: null, error: formatProjectError({ message: messageErr }, 'Unable to update project update.') };
  }
}

export async function deleteProjectUpdate(input: {
  updateId: string;
  projectId: string;
  agencyId: string;
  title: string;
}): Promise<{ error: string | null }> {
  if (!supabase) {
    return { error: supabaseConfigError ?? 'Database service is unavailable.' };
  }
  if (!isValidUuid(input.updateId)) {
    return { error: 'Invalid update identifier.' };
  }

  try {
    const { error } = await supabase.from('project_updates').delete().eq('id', input.updateId);
    if (error) {
      return { error: formatProjectError(error, 'Unable to delete project update.') };
    }

    await logProjectActivity({
      agencyId: input.agencyId,
      projectId: input.projectId,
      eventType: 'Update deleted',
      summary: `Deleted update "${input.title}".`,
      isClientVisible: false,
      callerRole: 'project_manager',
    });

    return { error: null };
  } catch (err) {
    const messageErr = err instanceof Error ? err.message : undefined;
    return { error: formatProjectError({ message: messageErr }, 'Unable to delete update.') };
  }
}

export async function createAgencyProjectComment(input: {
  projectId: string;
  agencyId: string;
  body: string;
  isClientVisible: boolean;
  callerRole?: 'agency_admin' | 'project_manager' | 'team_member' | null;
  authorDisplayName?: string;
}): Promise<{ comment: PersistedProjectComment | null; error: string | null }> {
  if (!supabase) {
    return { comment: null, error: supabaseConfigError ?? 'Database service is unavailable.' };
  }
  const trimmed = input.body.trim();
  if (!trimmed) return { comment: null, error: 'Please write a message before posting.' };
  if (!isValidUuid(input.projectId)) return { comment: null, error: 'Invalid project identifier.' };

  try {
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    if (authError || !user) {
      return { comment: null, error: 'Please sign in again to post a comment.' };
    }

    // RLS strictly forbids team_member from posting client-visible comments
    const isManager =
      input.callerRole === 'agency_admin' || input.callerRole === 'project_manager';
    const effectiveVisible = isManager ? input.isClientVisible : false;

    const { data, error } = await supabase
      .from('project_comments')
      .insert({
        project_id: input.projectId,
        author_id: user.id,
        author_role: 'Project Team',
        body: trimmed,
        is_client_visible: effectiveVisible,
      })
      .select(PROJECT_COMMENT_COLUMNS)
      .single();

    if (error || !data) {
      return { comment: null, error: formatProjectError(error, 'Unable to post comment.') };
    }

    const row = data as unknown as CommentRow;
    await logProjectActivity({
      agencyId: input.agencyId,
      projectId: input.projectId,
      eventType: effectiveVisible ? 'Client message posted' : 'Internal note added',
      summary: effectiveVisible
        ? 'Posted a client-visible message in project discussion.'
        : 'Added an internal project note.',
      isClientVisible: false,
      callerRole: input.callerRole,
    });

    return {
      comment: {
        id: row.id,
        projectId: row.project_id,
        authorId: row.author_id,
        authorName: input.authorDisplayName ?? 'You',
        authorRole: row.author_role,
        body: row.body,
        isClientVisible: row.is_client_visible,
        createdAt: row.created_at,
        updatedAt: row.updated_at ?? row.created_at,
      },
      error: null,
    };
  } catch (err) {
    const messageErr = err instanceof Error ? err.message : undefined;
    return { comment: null, error: formatProjectError({ message: messageErr }, 'Unable to post comment.') };
  }
}

export async function deleteAgencyProjectComment(input: {
  commentId: string;
  projectId: string;
  agencyId: string;
}): Promise<{ error: string | null }> {
  if (!supabase) {
    return { error: supabaseConfigError ?? 'Database service is unavailable.' };
  }
  if (!isValidUuid(input.commentId)) {
    return { error: 'Invalid comment identifier.' };
  }

  try {
    const { error } = await supabase.from('project_comments').delete().eq('id', input.commentId);
    if (error) {
      return { error: formatProjectError(error, 'Unable to delete comment.') };
    }

    await logProjectActivity({
      agencyId: input.agencyId,
      projectId: input.projectId,
      eventType: 'Comment deleted',
      summary: 'Removed a comment from the project discussion.',
      isClientVisible: false,
      callerRole: 'project_manager',
    });

    return { error: null };
  } catch (err) {
    const messageErr = err instanceof Error ? err.message : undefined;
    return { error: formatProjectError({ message: messageErr }, 'Unable to delete comment.') };
  }
}

export async function createProjectClarification(input: {
  projectId: string;
  agencyId: string;
  question: string;
  callerRole?: 'agency_admin' | 'project_manager' | 'team_member' | null;
}): Promise<{ clarification: PersistedClarification | null; error: string | null }> {
  if (!supabase) {
    return { clarification: null, error: supabaseConfigError ?? 'Database service is unavailable.' };
  }
  const trimmed = input.question.trim();
  if (!trimmed) return { clarification: null, error: 'Please enter a clarification question.' };
  if (!isValidUuid(input.projectId)) return { clarification: null, error: 'Invalid project identifier.' };

  try {
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    if (authError || !user) {
      return { clarification: null, error: 'Please sign in again to request clarification.' };
    }

    const { data, error } = await supabase
      .from('clarifications')
      .insert({
        project_id: input.projectId,
        request_id: null,
        asked_by: user.id,
        question: trimmed,
        status: 'Pending',
      })
      .select(CLARIFICATION_COLUMNS)
      .single();

    if (error || !data) {
      return {
        clarification: null,
        error: formatProjectError(error, 'Unable to create clarification question.'),
      };
    }

    const mapped = mapClarificationRow(data as unknown as ClarificationRow);
    await logProjectActivity({
      agencyId: input.agencyId,
      projectId: input.projectId,
      eventType: 'Clarification requested',
      summary: `Asked client: "${trimmed.slice(0, 120)}${trimmed.length > 120 ? '…' : ''}"`,
      isClientVisible: true,
      callerRole: input.callerRole,
    });

    return { clarification: mapped, error: null };
  } catch (err) {
    const messageErr = err instanceof Error ? err.message : undefined;
    return {
      clarification: null,
      error: formatProjectError({ message: messageErr }, 'Unable to create clarification question.'),
    };
  }
}

export async function deleteProjectClarification(input: {
  clarificationId: string;
  projectId: string;
  agencyId: string;
}): Promise<{ error: string | null }> {
  if (!supabase) {
    return { error: supabaseConfigError ?? 'Database service is unavailable.' };
  }
  if (!isValidUuid(input.clarificationId)) {
    return { error: 'Invalid clarification identifier.' };
  }

  try {
    const { error } = await supabase
      .from('clarifications')
      .delete()
      .eq('id', input.clarificationId);
    if (error) {
      return { error: formatProjectError(error, 'Unable to delete clarification question.') };
    }

    await logProjectActivity({
      agencyId: input.agencyId,
      projectId: input.projectId,
      eventType: 'Clarification removed',
      summary: 'Removed a clarification question from this project.',
      isClientVisible: false,
      callerRole: 'project_manager',
    });

    return { error: null };
  } catch (err) {
    const messageErr = err instanceof Error ? err.message : undefined;
    return { error: formatProjectError({ message: messageErr }, 'Unable to delete clarification.') };
  }
}

export async function fetchAgencyTasksList(agencyId?: string | null): Promise<{
  tasks: PersistedTaskWithProject[];
  agencyMembers: PersistedAgencyMemberOption[];
  callerRole: 'agency_admin' | 'project_manager' | 'team_member' | null;
  callerUserId: string | null;
  error: string | null;
}> {
  if (!supabase) {
    return {
      tasks: [],
      agencyMembers: [],
      callerRole: null,
      callerUserId: null,
      error: supabaseConfigError ?? 'Database service is unavailable.',
    };
  }

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    let projQuery = supabase
      .from('projects')
      .select('id, agency_id, project_code, name');
    if (agencyId && isValidUuid(agencyId)) {
      projQuery = projQuery.eq('agency_id', agencyId);
    }

    const { data: projData, error: projErr } = await projQuery;
    if (projErr) {
      return {
        tasks: [],
        agencyMembers: [],
        callerRole: null,
        callerUserId: user?.id ?? null,
        error: formatProjectError(projErr, 'Unable to load accessible projects.'),
      };
    }

    const projects = (projData ?? []) as Array<{
      id: string;
      agency_id: string;
      project_code: string;
      name: string;
    }>;

    const resolvedAgencyId = agencyId && isValidUuid(agencyId) ? agencyId : projects[0]?.agency_id;
    const agencyMembers = resolvedAgencyId ? await fetchActiveAgencyMembers(resolvedAgencyId) : [];
    const callerMember = user ? agencyMembers.find((m) => m.userId === user.id) ?? null : null;

    if (projects.length === 0) {
      return {
        tasks: [],
        agencyMembers,
        callerRole: callerMember?.role ?? null,
        callerUserId: user?.id ?? null,
        error: null,
      };
    }

    const projectIds = projects.map((p) => p.id);
    const projectMap = new Map(projects.map((p) => [p.id, p]));

    const [tasksResp, milestonesResp] = await Promise.all([
      supabase
        .from('tasks')
        .select(TASK_COLUMNS)
        .in('project_id', projectIds)
        .order('due_date', { ascending: true, nullsFirst: false }),
      supabase
        .from('milestones')
        .select('id, title')
        .in('project_id', projectIds),
    ]);

    if (tasksResp.error) {
      return {
        tasks: [],
        agencyMembers,
        callerRole: callerMember?.role ?? null,
        callerUserId: user?.id ?? null,
        error: formatProjectError(tasksResp.error, 'Unable to load tasks.'),
      };
    }

    const milestoneMap = new Map<string, string>();
    for (const ms of (milestonesResp.data ?? []) as Array<{ id: string; title: string }>) {
      milestoneMap.set(ms.id, ms.title);
    }

    const memberNameById = new Map(agencyMembers.map((m) => [m.userId, m.fullName]));

    const tasks: PersistedTaskWithProject[] = (
      (tasksResp.data ?? []) as unknown as TaskRow[]
    ).map((row) => {
      const base = mapTaskRow(row);
      const proj = projectMap.get(row.project_id);
      return {
        ...base,
        projectCode: proj?.project_code ?? 'PRJ',
        projectName: proj?.name ?? 'Project',
        agencyId: proj?.agency_id ?? '',
        assigneeName: base.assigneeId ? memberNameById.get(base.assigneeId) ?? 'Assigned' : 'Unassigned',
        milestoneTitle: base.milestoneId ? milestoneMap.get(base.milestoneId) ?? null : null,
      };
    });

    return {
      tasks,
      agencyMembers,
      callerRole: callerMember?.role ?? null,
      callerUserId: user?.id ?? null,
      error: null,
    };
  } catch (err) {
    const messageErr = err instanceof Error ? err.message : undefined;
    return {
      tasks: [],
      agencyMembers: [],
      callerRole: null,
      callerUserId: null,
      error: formatProjectError({ message: messageErr }, 'Unable to load tasks.'),
    };
  }
}

export async function fetchAgencyOpenRequestsCount(agencyId?: string | null): Promise<number | null> {
  if (!supabase) return null;
  try {
    let query = supabase
      .from('client_requests')
      .select('id', { count: 'exact', head: true })
      .not('status', 'in', '("Rejected","Converted")');

    if (agencyId && isValidUuid(agencyId)) {
      query = query.eq('agency_id', agencyId);
    }

    const { count, error } = await query;
    if (error || typeof count !== 'number') return null;
    return count;
  } catch {
    return null;
  }
}

export async function fetchAgencyDashboardData(agencyId?: string | null): Promise<{
  data: PersistedDashboardData | null;
  error: string | null;
}> {
  if (!supabase) {
    return { data: null, error: supabaseConfigError ?? 'Database service is unavailable.' };
  }

  try {
    let reqQuery = supabase
      .from('client_requests')
      .select('id, reference_code, business_name, project_type, what_to_build, status, submitted_at')
      .order('submitted_at', { ascending: false })
      .limit(100);

    let projQuery = supabase
      .from('projects')
      .select(CLIENT_SAFE_PROJECT_COLUMNS)
      .order('created_at', { ascending: false })
      .limit(50);

    let actQuery = supabase
      .from('activity_logs')
      .select(ACTIVITY_COLUMNS)
      .order('created_at', { ascending: false })
      .limit(12);

    if (agencyId && isValidUuid(agencyId)) {
      reqQuery = reqQuery.eq('agency_id', agencyId);
      projQuery = projQuery.eq('agency_id', agencyId);
      actQuery = actQuery.eq('agency_id', agencyId);
    }

    const [reqResp, projResp, actResp] = await Promise.all([reqQuery, projQuery, actQuery]);

    if (reqResp.error) {
      return { data: null, error: formatProjectError(reqResp.error, 'Unable to load dashboard requests.') };
    }
    if (projResp.error) {
      return { data: null, error: formatProjectError(projResp.error, 'Unable to load dashboard projects.') };
    }

    const requestRows = (reqResp.data ?? []) as Array<{
      id: string;
      reference_code: string;
      business_name: string;
      project_type: string;
      what_to_build: string;
      status: RequestStatus;
      submitted_at: string;
    }>;

    const projects = ((projResp.data ?? []) as unknown as ProjectRow[]).map(mapProjectRow);
    const projectIds = projects.map((p) => p.id);

    const [msResp, tasksResp] = await Promise.all([
      projectIds.length > 0
        ? supabase
            .from('milestones')
            .select('id, project_id, title, target_date, status, completion_progress')
            .in('project_id', projectIds)
        : Promise.resolve({ data: [], error: null }),
      projectIds.length > 0
        ? supabase
            .from('tasks')
            .select('project_id, status, due_date')
            .in('project_id', projectIds)
        : Promise.resolve({ data: [], error: null }),
    ]);

    const activityRows = (actResp.data ?? []) as unknown as ActivityRow[];
    const profiles = await resolveProfileNames([
      ...projects.map((p) => p.ownerId),
      ...activityRows.map((a) => a.actor_id),
    ]);
    const nameByUserId = new Map<string, string>();
    profiles.forEach((p, id) => {
      nameByUserId.set(id, displayNameFromProfile(p, 'Workspace Member'));
    });

    const msRows = (msResp.data ?? []) as Array<{
      id: string;
      project_id: string;
      title: string;
      target_date: string;
      status: MilestoneStatus;
      completion_progress: number;
    }>;
    const taskRows = (tasksResp.data ?? []) as Array<{
      project_id: string;
      status: TaskColumnStatus;
      due_date: string | null;
    }>;

    const enrichedProjects = enrichProjects(projects, msRows, taskRows, nameByUserId);
    const projectNameById = new Map(projects.map((p) => [p.id, p.name]));

    const openRequestsCount = requestRows.filter(
      (r) => r.status !== 'Rejected' && r.status !== 'Converted'
    ).length;

    const pendingReviewsCount = requestRows.filter(
      (r) =>
        r.status === 'In Review' ||
        r.status === 'Needs Clarification' ||
        r.status === 'Analysing'
    ).length;

    const activeProjectsCount = projects.filter((p) => p.health !== 'Completed').length;

    const todayIso = new Date().toISOString().slice(0, 10);
    const overdueTasksCount = taskRows.filter(
      (t) => t.status !== 'Done' && Boolean(t.due_date) && (t.due_date as string) < todayIso
    ).length;

    const recentRequests: PersistedDashboardRequestItem[] = requestRows.slice(0, 5).map((r) => ({
      id: r.id,
      referenceCode: r.reference_code,
      businessName: r.business_name,
      projectType: getProjectTypeLabel(
        r.project_type as Parameters<typeof getProjectTypeLabel>[0]
      ),
      whatToBuild: r.what_to_build,
      status: r.status,
      submittedAt: r.submitted_at,
    }));

    const upcomingMilestones: PersistedDashboardMilestoneItem[] = msRows
      .filter((m) => m.status !== 'Completed')
      .map((m) => ({
        id: m.id,
        projectId: m.project_id,
        projectName: projectNameById.get(m.project_id) ?? 'Project',
        title: m.title,
        targetDate: m.target_date,
        status: m.status,
        completionProgress: m.completion_progress,
      }))
      .sort((a, b) => a.targetDate.localeCompare(b.targetDate))
      .slice(0, 5);

    const recentActivities = activityRows.map((a) => ({
      ...mapActivityRow(a),
      actorName: a.actor_id ? nameByUserId.get(a.actor_id) ?? 'Workspace Member' : 'System',
    }));

    return {
      data: {
        openRequestsCount,
        pendingReviewsCount,
        activeProjectsCount,
        overdueTasksCount,
        recentRequests,
        projects: enrichedProjects,
        upcomingMilestones,
        recentActivities,
      },
      error: null,
    };
  } catch (err) {
    const messageErr = err instanceof Error ? err.message : undefined;
    return { data: null, error: formatProjectError({ message: messageErr }, 'Unable to load dashboard data.') };
  }
}
