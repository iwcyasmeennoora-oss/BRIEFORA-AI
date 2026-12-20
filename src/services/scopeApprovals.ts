import { supabase, supabaseConfigError } from '../lib/supabase';
import type {
  PersistedAgencyMemberOption,
  PersistedClarification,
  PersistedProjectSummary,
  PersistedScopeApproval,
  ScopeDecisionType,
} from '../types/agencyWorkspace';
import type { PersistedAiAnalysis } from '../types/briefAnalysis';
import type { PersistedClientRequest } from '../types/briefWizard';
import { fetchRequestAndAnalyses } from './aiAnalyses';
import { isValidUuid } from './clientRequests';

const SCOPE_APPROVAL_COLUMNS = [
  'id',
  'request_id',
  'analysis_id',
  'agency_id',
  'reviewer_id',
  'decision',
  'notes',
  'created_at',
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

const PROJECT_SUMMARY_COLUMNS = [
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

interface ScopeApprovalRow {
  id: string;
  request_id: string;
  analysis_id: string | null;
  agency_id: string;
  reviewer_id: string;
  decision: ScopeDecisionType;
  notes: string;
  created_at: string;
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

interface ProjectSummaryRow {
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
  health: 'On Track' | 'At Risk' | 'Needs Attention' | 'Completed';
  start_date: string;
  target_date: string | null;
  created_at: string;
  updated_at: string;
}

interface RawAgencyMemberWithProfile {
  user_id: string;
  role: 'agency_admin' | 'project_manager' | 'team_member';
  title: string;
  profile:
    | { id: string; full_name: string; email: string }
    | Array<{ id: string; full_name: string; email: string }>
    | null;
}

function formatScopeError(
  error: { code?: string; message?: string } | null | undefined,
  fallback: string
): string {
  const code = error?.code ?? '';
  const message = error?.message?.trim() ?? '';

  if (code === '42501' || /row-level security/i.test(message)) {
    return 'Permission denied under row-level security. Only active Agency Admins and Project Managers can approve, reject, or change request status.';
  }
  if (code === '23503') {
    return 'The referenced request or AI analysis could not be matched in this agency workspace.';
  }
  if (code === '23514') {
    return 'One or more decision fields failed database validation.';
  }
  if (/failed to fetch|networkerror|load failed/i.test(message)) {
    return 'Unable to reach Supabase. Please check your connection and try again.';
  }
  return message || fallback;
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

function mapProjectSummaryRow(row: ProjectSummaryRow): PersistedProjectSummary {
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

async function resolveCallerRoleForAgency(agencyId: string): Promise<{
  userId: string | null;
  role: 'agency_admin' | 'project_manager' | 'team_member' | null;
  error: string | null;
}> {
  if (!supabase) {
    return {
      userId: null,
      role: null,
      error: supabaseConfigError ?? 'Supabase client is not configured.',
    };
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      userId: null,
      role: null,
      error: 'Please sign in again to perform this action.',
    };
  }

  const { data: membership, error: membershipError } = await supabase
    .from('agency_members')
    .select('role, is_active')
    .eq('agency_id', agencyId)
    .eq('user_id', user.id)
    .eq('is_active', true)
    .maybeSingle();

  if (membershipError) {
    return {
      userId: user.id,
      role: null,
      error: formatScopeError(membershipError, 'Unable to verify agency role permissions.'),
    };
  }

  if (!membership) {
    return {
      userId: user.id,
      role: null,
      error: 'You are not an active member of this agency workspace.',
    };
  }

  return {
    userId: user.id,
    role: membership.role as 'agency_admin' | 'project_manager' | 'team_member',
    error: null,
  };
}

export interface RequestReviewBundle {
  request: PersistedClientRequest | null;
  attachmentFileNames: string[];
  analyses: PersistedAiAnalysis[];
  approvals: PersistedScopeApproval[];
  clarifications: PersistedClarification[];
  linkedProject: PersistedProjectSummary | null;
  agencyMembers: PersistedAgencyMemberOption[];
  callerRole: 'agency_admin' | 'project_manager' | 'team_member' | null;
  error: string | null;
  notFound?: boolean;
  requiresAuth?: boolean;
}

export async function fetchRequestReviewBundle(
  idOrReference: string
): Promise<RequestReviewBundle> {
  if (!supabase) {
    return {
      request: null,
      attachmentFileNames: [],
      analyses: [],
      approvals: [],
      clarifications: [],
      linkedProject: null,
      agencyMembers: [],
      callerRole: null,
      error: supabaseConfigError ?? 'Database service is unavailable.',
    };
  }

  const base = await fetchRequestAndAnalyses(idOrReference);
  if (base.error || base.notFound || !base.request) {
    return {
      request: null,
      attachmentFileNames: [],
      analyses: [],
      approvals: [],
      clarifications: [],
      linkedProject: null,
      agencyMembers: [],
      callerRole: null,
      error: base.error,
      notFound: base.notFound,
      requiresAuth: base.requiresAuth,
    };
  }

  const req = base.request;

  try {
    const [approvalsResp, clarificationsResp, projectResp, membersResp, authResp] =
      await Promise.all([
        supabase
          .from('scope_approvals')
          .select(SCOPE_APPROVAL_COLUMNS)
          .eq('request_id', req.id)
          .order('created_at', { ascending: false }),
        supabase
          .from('clarifications')
          .select(CLARIFICATION_COLUMNS)
          .eq('request_id', req.id)
          .order('asked_at', { ascending: false }),
        supabase
          .from('projects')
          .select(PROJECT_SUMMARY_COLUMNS)
          .eq('source_request_id', req.id)
          .maybeSingle(),
        supabase
          .from('agency_members')
          .select('user_id, role, title, profile:profiles(id, full_name, email)')
          .eq('agency_id', req.agencyId)
          .eq('is_active', true),
        supabase.auth.getUser(),
      ]);

    const memberOptions: PersistedAgencyMemberOption[] = (
      (membersResp.data ?? []) as unknown as RawAgencyMemberWithProfile[]
    ).map((row) => {
      const prof = Array.isArray(row.profile) ? (row.profile[0] ?? null) : row.profile;
      const fullName = prof?.full_name?.trim() || prof?.email?.trim() || 'Agency Member';
      return {
        userId: row.user_id,
        fullName,
        email: prof?.email ?? '',
        role: row.role,
        title: row.title ?? '',
      };
    });

    const memberNameById = new Map(memberOptions.map((m) => [m.userId, m.fullName]));
    const callerUserId = authResp.data.user?.id ?? null;
    const callerMember = callerUserId
      ? memberOptions.find((m) => m.userId === callerUserId)
      : undefined;

    if (approvalsResp.error) {
      return {
        request: req,
        attachmentFileNames: base.attachmentFileNames,
        analyses: base.analyses,
        approvals: [],
        clarifications: [],
        linkedProject: null,
        agencyMembers: memberOptions,
        callerRole: callerMember?.role ?? null,
        error: formatScopeError(
          approvalsResp.error,
          'Unable to load scope approval history.'
        ),
      };
    }

    const approvals: PersistedScopeApproval[] = (
      (approvalsResp.data ?? []) as unknown as ScopeApprovalRow[]
    ).map((row) => ({
      id: row.id,
      requestId: row.request_id,
      analysisId: row.analysis_id,
      agencyId: row.agency_id,
      reviewerId: row.reviewer_id,
      reviewerName: memberNameById.get(row.reviewer_id) ?? 'Agency Reviewer',
      decision: row.decision,
      notes: row.notes ?? '',
      createdAt: row.created_at,
    }));

    const clarifications = (
      (clarificationsResp.data ?? []) as unknown as ClarificationRow[]
    ).map(mapClarificationRow);

    const linkedProject = projectResp.data
      ? mapProjectSummaryRow(projectResp.data as unknown as ProjectSummaryRow)
      : null;

    return {
      request: req,
      attachmentFileNames: base.attachmentFileNames,
      analyses: base.analyses,
      approvals,
      clarifications,
      linkedProject,
      agencyMembers: memberOptions,
      callerRole: callerMember?.role ?? null,
      error: null,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : undefined;
    return {
      request: req,
      attachmentFileNames: base.attachmentFileNames,
      analyses: base.analyses,
      approvals: [],
      clarifications: [],
      linkedProject: null,
      agencyMembers: [],
      callerRole: null,
      error: formatScopeError({ message }, 'Unable to load request review details.'),
    };
  }
}

export interface ScopeActionResult {
  error: string | null;
  warning?: string | null;
}

export async function addInternalScopeNote(input: {
  requestId: string;
  agencyId: string;
  analysisId?: string | null;
  notes: string;
}): Promise<ScopeActionResult> {
  if (!supabase) {
    return { error: supabaseConfigError ?? 'Database service is unavailable.' };
  }

  const trimmed = input.notes.trim();
  if (!trimmed) {
    return { error: 'Please enter an internal note before saving.' };
  }

  if (!isValidUuid(input.requestId) || !isValidUuid(input.agencyId)) {
    return { error: 'Invalid request or agency reference.' };
  }

  try {
    const auth = await resolveCallerRoleForAgency(input.agencyId);
    if (auth.error || !auth.userId || !auth.role) {
      return { error: auth.error ?? 'Authentication required.' };
    }

    const { error } = await supabase.from('scope_approvals').insert({
      request_id: input.requestId,
      agency_id: input.agencyId,
      analysis_id: input.analysisId && isValidUuid(input.analysisId) ? input.analysisId : null,
      reviewer_id: auth.userId,
      decision: 'internal_note',
      notes: trimmed,
    });

    if (error) {
      return { error: formatScopeError(error, 'Failed to save internal note.') };
    }

    await supabase.from('activity_logs').insert({
      agency_id: input.agencyId,
      request_id: input.requestId,
      actor_id: auth.userId,
      event_type: 'Internal note added',
      summary: 'Internal reviewer note recorded on client request.',
      is_client_visible: false,
    });

    return { error: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : undefined;
    return { error: formatScopeError({ message }, 'Failed to save internal note.') };
  }
}

export async function submitClarificationRequest(input: {
  requestId: string;
  agencyId: string;
  analysisId?: string | null;
  question: string;
  notes?: string;
}): Promise<ScopeActionResult> {
  if (!supabase) {
    return { error: supabaseConfigError ?? 'Database service is unavailable.' };
  }

  const trimmedQuestion = input.question.trim();
  if (!trimmedQuestion) {
    return { error: 'Please enter a clarification question before submitting.' };
  }

  if (!isValidUuid(input.requestId) || !isValidUuid(input.agencyId)) {
    return { error: 'Invalid request or agency reference.' };
  }

  try {
    const auth = await resolveCallerRoleForAgency(input.agencyId);
    if (auth.error || !auth.userId || !auth.role) {
      return { error: auth.error ?? 'Authentication required.' };
    }

    const isManager = auth.role === 'agency_admin' || auth.role === 'project_manager';

    // Re-read request state under RLS so we never mutate rejected/converted status incorrectly
    const { data: reqRow, error: reqError } = await supabase
      .from('client_requests')
      .select('id, agency_id, status')
      .eq('id', input.requestId)
      .maybeSingle();

    if (reqError || !reqRow) {
      return {
        error: formatScopeError(
          reqError,
          'Client request could not be found or you do not have access to it.'
        ),
      };
    }

    const approvalNotes = input.notes?.trim()
      ? `${trimmedQuestion}\n\nNote: ${input.notes.trim()}`
      : trimmedQuestion;

    const { error: approvalErr } = await supabase.from('scope_approvals').insert({
      request_id: reqRow.id,
      agency_id: reqRow.agency_id,
      analysis_id: input.analysisId && isValidUuid(input.analysisId) ? input.analysisId : null,
      reviewer_id: auth.userId,
      decision: 'clarification_requested',
      notes: approvalNotes,
    });

    if (approvalErr) {
      return {
        error: formatScopeError(approvalErr, 'Unable to record clarification decision.'),
      };
    }

    // Store the client-visible question in public.clarifications so the client can answer it
    const { error: clarErr } = await supabase.from('clarifications').insert({
      request_id: reqRow.id,
      project_id: null,
      asked_by: auth.userId,
      question: trimmedQuestion,
      status: 'Pending',
    });

    let warning: string | null = null;
    if (clarErr) {
      warning =
        'Clarification was logged internally, but could not be added to the client Q&A table.';
    }

    if (isManager && reqRow.status !== 'Converted' && reqRow.status !== 'Rejected') {
      const { error: statusErr } = await supabase
        .from('client_requests')
        .update({ status: 'Needs Clarification' })
        .eq('id', reqRow.id);
      if (statusErr) {
        warning =
          warning ??
          'Clarification was saved, though the request status could not be updated to Needs Clarification.';
      }
    } else if (!isManager) {
      warning =
        warning ??
        'Your clarification was saved. An Agency Admin or Project Manager must update the request status to Needs Clarification.';
    }

    await supabase.from('activity_logs').insert({
      agency_id: reqRow.agency_id,
      request_id: reqRow.id,
      actor_id: auth.userId,
      event_type: 'Clarification requested',
      summary: `Clarification question sent for review.`,
      is_client_visible: false,
    });

    return { error: null, warning };
  } catch (err) {
    const message = err instanceof Error ? err.message : undefined;
    return { error: formatScopeError({ message }, 'Unable to request clarification.') };
  }
}

export async function approveRequestScopeDecision(input: {
  requestId: string;
  agencyId: string;
  analysisId: string;
  notes?: string;
}): Promise<ScopeActionResult> {
  if (!supabase) {
    return { error: supabaseConfigError ?? 'Database service is unavailable.' };
  }

  if (
    !isValidUuid(input.requestId) ||
    !isValidUuid(input.agencyId) ||
    !isValidUuid(input.analysisId)
  ) {
    return {
      error: 'A valid client request and generated AI analysis are required to approve scope.',
    };
  }

  try {
    const auth = await resolveCallerRoleForAgency(input.agencyId);
    if (auth.error || !auth.userId || !auth.role) {
      return { error: auth.error ?? 'Authentication required.' };
    }

    if (auth.role !== 'agency_admin' && auth.role !== 'project_manager') {
      return {
        error: 'Only Agency Admins and Project Managers can formally approve project scope.',
      };
    }

    // Re-verify request and analysis ownership/agency on the live database
    const [reqResp, analysisResp] = await Promise.all([
      supabase
        .from('client_requests')
        .select('id, agency_id, status')
        .eq('id', input.requestId)
        .maybeSingle(),
      supabase
        .from('ai_analyses')
        .select('id, request_id, agency_id, version, analysis_status')
        .eq('id', input.analysisId)
        .maybeSingle(),
    ]);

    if (reqResp.error || !reqResp.data) {
      return {
        error: formatScopeError(reqResp.error, 'Client request not found or inaccessible.'),
      };
    }

    if (reqResp.data.status === 'Converted') {
      return { error: 'This request has already been converted into a project.' };
    }

    if (reqResp.data.status === 'Rejected') {
      return { error: 'Rejected requests cannot be approved directly.' };
    }

    if (analysisResp.error || !analysisResp.data) {
      return {
        error: formatScopeError(
          analysisResp.error,
          'An existing AI brief analysis must be generated before approving scope.'
        ),
      };
    }

    if (
      analysisResp.data.request_id !== reqResp.data.id ||
      analysisResp.data.agency_id !== reqResp.data.agency_id
    ) {
      return {
        error: 'The selected AI analysis does not belong to this client request and agency.',
      };
    }

    if (analysisResp.data.analysis_status === 'Superseded') {
      return {
        error: 'Superseded historical analysis versions cannot be approved. Select the latest version.',
      };
    }

    // 1. Mark the chosen AI analysis Approved first
    const { error: approveAnalysisErr } = await supabase
      .from('ai_analyses')
      .update({
        analysis_status: 'Approved',
        edited_by: auth.userId,
      })
      .eq('id', analysisResp.data.id);

    if (approveAnalysisErr) {
      return {
        error: formatScopeError(
          approveAnalysisErr,
          'Failed to mark the selected AI analysis as Approved.'
        ),
      };
    }

    // 2. Append immutable approval record in public.scope_approvals
    const { error: approvalErr } = await supabase.from('scope_approvals').insert({
      request_id: reqResp.data.id,
      analysis_id: analysisResp.data.id,
      agency_id: reqResp.data.agency_id,
      reviewer_id: auth.userId,
      decision: 'approved',
      notes: input.notes?.trim() || `Approved AI brief analysis v${analysisResp.data.version}.`,
    });

    if (approvalErr) {
      return {
        error: formatScopeError(
          approvalErr,
          'Analysis status updated, but failed to record the scope approval audit entry.'
        ),
      };
    }

    // 3. Mark any other non-superseded versions for this request Superseded
    await supabase
      .from('ai_analyses')
      .update({
        analysis_status: 'Superseded',
        edited_by: auth.userId,
      })
      .eq('request_id', reqResp.data.id)
      .neq('id', analysisResp.data.id)
      .neq('analysis_status', 'Superseded');

    // 4. Transition client_requests.status to 'Approved' and clear rejection_reason
    const { error: reqUpdateErr } = await supabase
      .from('client_requests')
      .update({
        status: 'Approved',
        rejection_reason: null,
      })
      .eq('id', reqResp.data.id);

    if (reqUpdateErr) {
      return {
        error: formatScopeError(
          reqUpdateErr,
          'Approval recorded, but failed to update client request status to Approved.'
        ),
      };
    }

    await supabase.from('activity_logs').insert({
      agency_id: reqResp.data.agency_id,
      request_id: reqResp.data.id,
      actor_id: auth.userId,
      event_type: 'Scope approved',
      summary: `Approved scope based on AI brief analysis v${analysisResp.data.version}.`,
      is_client_visible: false,
    });

    return { error: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : undefined;
    return { error: formatScopeError({ message }, 'Failed to approve project scope.') };
  }
}

export async function rejectRequestDecision(input: {
  requestId: string;
  agencyId: string;
  analysisId?: string | null;
  reason: string;
}): Promise<ScopeActionResult> {
  if (!supabase) {
    return { error: supabaseConfigError ?? 'Database service is unavailable.' };
  }

  const trimmedReason = input.reason.trim();
  if (!trimmedReason) {
    return { error: 'A rejection reason is required before declining this request.' };
  }

  if (!isValidUuid(input.requestId) || !isValidUuid(input.agencyId)) {
    return { error: 'Invalid request or agency reference.' };
  }

  try {
    const auth = await resolveCallerRoleForAgency(input.agencyId);
    if (auth.error || !auth.userId || !auth.role) {
      return { error: auth.error ?? 'Authentication required.' };
    }

    if (auth.role !== 'agency_admin' && auth.role !== 'project_manager') {
      return {
        error: 'Only Agency Admins and Project Managers can reject client requests.',
      };
    }

    const { data: reqRow, error: reqError } = await supabase
      .from('client_requests')
      .select('id, agency_id, status')
      .eq('id', input.requestId)
      .maybeSingle();

    if (reqError || !reqRow) {
      return {
        error: formatScopeError(reqError, 'Client request not found or inaccessible.'),
      };
    }

    if (reqRow.status === 'Converted') {
      return { error: 'Converted requests cannot be rejected.' };
    }

    const { error: approvalErr } = await supabase.from('scope_approvals').insert({
      request_id: reqRow.id,
      agency_id: reqRow.agency_id,
      analysis_id: input.analysisId && isValidUuid(input.analysisId) ? input.analysisId : null,
      reviewer_id: auth.userId,
      decision: 'rejected',
      notes: trimmedReason,
    });

    if (approvalErr) {
      return {
        error: formatScopeError(approvalErr, 'Unable to record rejection decision.'),
      };
    }

    const { error: updateErr } = await supabase
      .from('client_requests')
      .update({
        status: 'Rejected',
        rejection_reason: trimmedReason,
      })
      .eq('id', reqRow.id);

    if (updateErr) {
      return {
        error: formatScopeError(
          updateErr,
          'Rejection decision logged, but failed to update client request status.'
        ),
      };
    }

    await supabase.from('activity_logs').insert({
      agency_id: reqRow.agency_id,
      request_id: reqRow.id,
      actor_id: auth.userId,
      event_type: 'Request rejected',
      summary: 'Client request declined after agency review.',
      is_client_visible: false,
    });

    return { error: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : undefined;
    return { error: formatScopeError({ message }, 'Unable to reject client request.') };
  }
}

export async function fetchClarificationsForRequest(requestId: string): Promise<{
  clarifications: PersistedClarification[];
  error: string | null;
}> {
  if (!supabase || !isValidUuid(requestId)) {
    return { clarifications: [], error: null };
  }

  try {
    const { data, error } = await supabase
      .from('clarifications')
      .select(CLARIFICATION_COLUMNS)
      .eq('request_id', requestId)
      .order('asked_at', { ascending: false });

    if (error) {
      return {
        clarifications: [],
        error: formatScopeError(error, 'Unable to load clarification questions.'),
      };
    }

    return {
      clarifications: ((data ?? []) as unknown as ClarificationRow[]).map(mapClarificationRow),
      error: null,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : undefined;
    return {
      clarifications: [],
      error: formatScopeError({ message }, 'Unable to load clarification questions.'),
    };
  }
}

export async function submitClientClarificationAnswer(input: {
  clarificationId: string;
  answer: string;
}): Promise<{ clarification: PersistedClarification | null; error: string | null }> {
  if (!supabase) {
    return {
      clarification: null,
      error: supabaseConfigError ?? 'Database service is unavailable.',
    };
  }

  const trimmed = input.answer.trim();
  if (!trimmed) {
    return {
      clarification: null,
      error: 'Please enter an answer before submitting.',
    };
  }

  if (!isValidUuid(input.clarificationId)) {
    return { clarification: null, error: 'Invalid clarification reference.' };
  }

  try {
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return {
        clarification: null,
        error: 'Please sign in again to submit your answer.',
      };
    }

    const { data, error } = await supabase
      .from('clarifications')
      .update({
        answer: trimmed,
        status: 'Answered',
        answered_by: user.id,
        answered_at: new Date().toISOString(),
      })
      .eq('id', input.clarificationId)
      .select(CLARIFICATION_COLUMNS)
      .single();

    if (error || !data) {
      return {
        clarification: null,
        error: formatScopeError(error, 'Unable to submit your clarification answer.'),
      };
    }

    return {
      clarification: mapClarificationRow(data as unknown as ClarificationRow),
      error: null,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : undefined;
    return {
      clarification: null,
      error: formatScopeError({ message }, 'Unable to submit your clarification answer.'),
    };
  }
}

export async function findConvertedProjectIdForRequest(
  requestId: string
): Promise<string | null> {
  if (!supabase || !isValidUuid(requestId)) return null;

  try {
    const { data } = await supabase
      .from('projects')
      .select('id')
      .eq('source_request_id', requestId)
      .maybeSingle();
    return data?.id ?? null;
  } catch {
    return null;
  }
}
