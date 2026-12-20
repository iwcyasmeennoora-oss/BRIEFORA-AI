import { supabase, supabaseConfigError } from '../lib/supabase';
import type {
  AnalysisComplexity,
  AnalysisPhase,
  AnalysisReviewStatus,
  BriefAnalysisData,
  OriginalBriefOverviewData,
  PersistedAiAnalysis,
} from '../types/briefAnalysis';
import type { ClientRequestStatus, PersistedClientRequest, ProjectTypeId } from '../types/briefWizard';
import { getProjectTypeLabel } from '../utils/briefValidation';
import { isValidUuid } from './clientRequests';

const CLIENT_REQUEST_COLUMNS = [
  'id',
  'agency_id',
  'client_user_id',
  'reference_code',
  'project_type',
  'business_name',
  'industry',
  'target_audience',
  'business_description',
  'what_to_build',
  'problem_to_solve',
  'objectives',
  'required_features',
  'other_features',
  'required_integrations',
  'technical_requirements',
  'budget_range',
  'preferred_deadline',
  'timeline_notes',
  'selected_plan',
  'status',
  'rejection_reason',
  'submitted_at',
  'created_at',
  'updated_at',
].join(', ');

const AI_ANALYSIS_COLUMNS = [
  'id',
  'request_id',
  'agency_id',
  'version',
  'source_brief_version',
  'brief_summary',
  'business_goal',
  'target_users',
  'requirements',
  'clarification_questions',
  'assumptions',
  'risks',
  'dependencies',
  'complexity',
  'suggested_phases',
  'analysis_status',
  'is_ai_generated',
  'edited_by',
  'created_at',
  'updated_at',
].join(', ');

interface ClientRequestRow {
  id: string;
  agency_id: string;
  client_user_id: string | null;
  reference_code: string;
  project_type: ProjectTypeId;
  business_name: string;
  industry: string;
  target_audience: string;
  business_description: string;
  what_to_build: string;
  problem_to_solve: string;
  objectives: string;
  required_features: string[] | null;
  other_features: string | null;
  required_integrations: string | null;
  technical_requirements: string | null;
  budget_range: string | null;
  preferred_deadline: string;
  timeline_notes: string | null;
  selected_plan: string | null;
  status: ClientRequestStatus;
  rejection_reason: string | null;
  submitted_at: string;
  created_at: string;
  updated_at: string;
}

interface AiAnalysisRow {
  id: string;
  request_id: string;
  agency_id: string;
  version: number;
  source_brief_version: string;
  brief_summary: string;
  business_goal: string;
  target_users: string[] | null;
  requirements: string[] | null;
  clarification_questions: string[] | null;
  assumptions: string[] | null;
  risks: string[] | null;
  dependencies: string[] | null;
  complexity: AnalysisComplexity;
  suggested_phases: AnalysisPhase[] | null;
  analysis_status: AnalysisReviewStatus;
  is_ai_generated: boolean;
  edited_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface StaffRequestAnalysisSummary {
  request: PersistedClientRequest;
  latestAnalysisVersion: number | null;
  latestAnalysisStatus: AnalysisReviewStatus | null;
}

export interface FetchStaffRequestListResult {
  items: StaffRequestAnalysisSummary[];
  error: string | null;
  requiresAuth?: boolean;
}

export interface FetchRequestAndAnalysesResult {
  request: PersistedClientRequest | null;
  attachmentFileNames: string[];
  analyses: PersistedAiAnalysis[];
  error: string | null;
  notFound?: boolean;
  requiresAuth?: boolean;
}

export interface GenerateAnalysisResult {
  analysis: PersistedAiAnalysis | null;
  warning: string | null;
  error: string | null;
  requiresAuth?: boolean;
}

export interface MutateAnalysisResult {
  analysis: PersistedAiAnalysis | null;
  error: string | null;
  requiresAuth?: boolean;
}

function mapClientRequestRow(row: ClientRequestRow): PersistedClientRequest {
  return {
    id: row.id,
    agencyId: row.agency_id,
    clientUserId: row.client_user_id,
    referenceCode: row.reference_code,
    projectType: row.project_type,
    businessName: row.business_name,
    industry: row.industry,
    targetAudience: row.target_audience,
    businessDescription: row.business_description,
    whatToBuild: row.what_to_build,
    problemToSolve: row.problem_to_solve,
    objectives: row.objectives,
    requiredFeatures: Array.isArray(row.required_features) ? row.required_features : [],
    otherFeatures: row.other_features ?? '',
    requiredIntegrations: row.required_integrations ?? '',
    technicalRequirements: row.technical_requirements ?? '',
    budgetRange: row.budget_range ?? '',
    preferredDeadline: row.preferred_deadline,
    timelineNotes: row.timeline_notes ?? '',
    selectedPlan: row.selected_plan,
    status: row.status,
    rejectionReason: row.rejection_reason,
    submittedAt: row.submitted_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function normalizePhases(raw: unknown): AnalysisPhase[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((item, idx) => {
    const phase = (item ?? {}) as Partial<AnalysisPhase>;
    return {
      id: typeof phase.id === 'string' && phase.id.trim() ? phase.id : `phase-${idx + 1}`,
      phaseNumber:
        typeof phase.phaseNumber === 'string' && phase.phaseNumber.trim()
          ? phase.phaseNumber
          : `Phase ${String(idx + 1).padStart(2, '0')}`,
      name: typeof phase.name === 'string' ? phase.name : '',
      objective: typeof phase.objective === 'string' ? phase.objective : '',
      draftTasks: Array.isArray(phase.draftTasks)
        ? phase.draftTasks.filter((t): t is string => typeof t === 'string')
        : [],
      dependencyNotes: typeof phase.dependencyNotes === 'string' ? phase.dependencyNotes : '',
    };
  });
}

function mapAiAnalysisRow(row: AiAnalysisRow): PersistedAiAnalysis {
  return {
    id: row.id,
    requestId: row.request_id,
    agencyId: row.agency_id,
    version: row.version,
    sourceBriefVersion: row.source_brief_version,
    analysisStatus: row.analysis_status,
    isAiGenerated: row.is_ai_generated,
    editedBy: row.edited_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    data: {
      briefSummary: row.brief_summary,
      businessGoal: row.business_goal,
      targetUsers: Array.isArray(row.target_users) ? row.target_users : [],
      requirements: Array.isArray(row.requirements) ? row.requirements : [],
      clarificationQuestions: Array.isArray(row.clarification_questions)
        ? row.clarification_questions
        : [],
      assumptions: Array.isArray(row.assumptions) ? row.assumptions : [],
      risks: Array.isArray(row.risks) ? row.risks : [],
      dependencies: Array.isArray(row.dependencies) ? row.dependencies : [],
      complexity: row.complexity,
      phases: normalizePhases(row.suggested_phases),
    },
  };
}

export function createOverviewFromPersistedRequest(
  request: PersistedClientRequest,
  attachmentFileNames: string[] = []
): OriginalBriefOverviewData {
  return {
    businessName: request.businessName,
    industry: request.industry,
    projectTypeLabel: getProjectTypeLabel(request.projectType),
    businessDescription: request.businessDescription,
    targetAudience: request.targetAudience,
    whatToBuild: request.whatToBuild,
    problemToSolve: request.problemToSolve,
    objectives: request.objectives,
    selectedFeatures: request.requiredFeatures,
    otherFeatures: request.otherFeatures,
    integrations: request.requiredIntegrations,
    technicalRequirements: request.technicalRequirements,
    budgetRange: request.budgetRange || 'Not specified',
    preferredDeadline: request.preferredDeadline,
    timelineNotes: request.timelineNotes,
    referenceFileNames: attachmentFileNames,
    sourceVersion: 'v1.0 · Client Intake',
  };
}

export function sanitizeAnalysisDataForDb(data: BriefAnalysisData): BriefAnalysisData {
  const cleanList = (items: string[]) =>
    items.map((item) => item.trim()).filter((item) => item.length > 0);

  return {
    briefSummary: data.briefSummary.trim(),
    businessGoal: data.businessGoal.trim(),
    targetUsers: cleanList(data.targetUsers),
    requirements: cleanList(data.requirements),
    clarificationQuestions: cleanList(data.clarificationQuestions),
    assumptions: cleanList(data.assumptions),
    risks: cleanList(data.risks),
    dependencies: cleanList(data.dependencies),
    complexity: data.complexity,
    phases: data.phases.map((phase, idx) => ({
      id: phase.id || `phase-${idx + 1}`,
      phaseNumber: phase.phaseNumber || `Phase ${String(idx + 1).padStart(2, '0')}`,
      name: phase.name.trim(),
      objective: phase.objective.trim(),
      draftTasks: cleanList(phase.draftTasks),
      dependencyNotes: phase.dependencyNotes.trim(),
    })),
  };
}

function formatAnalysisDbError(
  error: { code?: string; message?: string } | null | undefined,
  fallback: string
): string {
  const code = error?.code ?? '';
  const message = error?.message?.trim() ?? '';

  if (code === '42501' || /row-level security/i.test(message)) {
    return 'You do not have manager permission to modify AI brief analyses in this agency.';
  }
  if (code === '23514') {
    return 'One or more analysis fields failed database validation. Verify required text fields and try again.';
  }
  if (/failed to fetch|networkerror|load failed/i.test(message)) {
    return 'Unable to reach the database. Please check your connection and try again.';
  }
  return message || fallback;
}

export async function fetchStaffClientRequestsList(
  agencyId?: string | null
): Promise<FetchStaffRequestListResult> {
  if (!supabase) {
    return {
      items: [],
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
        items: [],
        requiresAuth: true,
        error: 'Please sign in with an agency account to view client requests.',
      };
    }

    let reqQuery = supabase
      .from('client_requests')
      .select(CLIENT_REQUEST_COLUMNS)
      .order('submitted_at', { ascending: false })
      .limit(50);

    if (agencyId && isValidUuid(agencyId)) {
      reqQuery = reqQuery.eq('agency_id', agencyId);
    }

    const { data: reqData, error: reqError } = await reqQuery;
    if (reqError) {
      return {
        items: [],
        error: formatAnalysisDbError(reqError, 'Unable to load client requests.'),
      };
    }

    const requests = ((reqData ?? []) as unknown as ClientRequestRow[]).map(mapClientRequestRow);
    if (requests.length === 0) {
      return { items: [], error: null };
    }

    const requestIds = requests.map((r) => r.id);
    const { data: analysesData } = await supabase
      .from('ai_analyses')
      .select('request_id, version, analysis_status')
      .in('request_id', requestIds)
      .order('version', { ascending: false });

    const latestByRequest = new Map<
      string,
      { version: number; status: AnalysisReviewStatus }
    >();

    for (const row of (analysesData ?? []) as Array<{
      request_id: string;
      version: number;
      analysis_status: AnalysisReviewStatus;
    }>) {
      if (!latestByRequest.has(row.request_id)) {
        latestByRequest.set(row.request_id, {
          version: row.version,
          status: row.analysis_status,
        });
      }
    }

    return {
      items: requests.map((request) => {
        const latest = latestByRequest.get(request.id);
        return {
          request,
          latestAnalysisVersion: latest?.version ?? null,
          latestAnalysisStatus: latest?.status ?? null,
        };
      }),
      error: null,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : undefined;
    return {
      items: [],
      error: formatAnalysisDbError({ message }, 'Unable to load client requests.'),
    };
  }
}

export async function fetchRequestAndAnalyses(
  idOrReference: string
): Promise<FetchRequestAndAnalysesResult> {
  if (!supabase) {
    return {
      request: null,
      attachmentFileNames: [],
      analyses: [],
      error: supabaseConfigError ?? 'Database service is unavailable.',
    };
  }

  const trimmed = idOrReference.trim();
  if (!trimmed) {
    return {
      request: null,
      attachmentFileNames: [],
      analyses: [],
      notFound: true,
      error: null,
    };
  }

  try {
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return {
        request: null,
        attachmentFileNames: [],
        analyses: [],
        requiresAuth: true,
        error: 'Please sign in to access AI brief analysis.',
      };
    }

    const isUuid = isValidUuid(trimmed);
    const { data: reqData, error: reqError } = await supabase
      .from('client_requests')
      .select(CLIENT_REQUEST_COLUMNS)
      .eq(isUuid ? 'id' : 'reference_code', isUuid ? trimmed : trimmed.toUpperCase())
      .maybeSingle();

    if (reqError) {
      return {
        request: null,
        attachmentFileNames: [],
        analyses: [],
        error: formatAnalysisDbError(reqError, 'Unable to load the client request.'),
      };
    }

    if (!reqData) {
      return {
        request: null,
        attachmentFileNames: [],
        analyses: [],
        notFound: true,
        error: null,
      };
    }

    const request = mapClientRequestRow(reqData as unknown as ClientRequestRow);

    const [analysesResp, attachmentsResp] = await Promise.all([
      supabase
        .from('ai_analyses')
        .select(AI_ANALYSIS_COLUMNS)
        .eq('request_id', request.id)
        .order('version', { ascending: false }),
      supabase
        .from('brief_attachments')
        .select('file_name')
        .eq('request_id', request.id)
        .order('created_at', { ascending: true }),
    ]);

    if (analysesResp.error) {
      return {
        request,
        attachmentFileNames: [],
        analyses: [],
        error: formatAnalysisDbError(
          analysesResp.error,
          'Unable to load AI analysis records for this request.'
        ),
      };
    }

    const analyses = ((analysesResp.data ?? []) as unknown as AiAnalysisRow[]).map(
      mapAiAnalysisRow
    );
    const attachmentFileNames = ((attachmentsResp.data ?? []) as Array<{ file_name: string }>)
      .map((row) => row.file_name)
      .filter((name) => typeof name === 'string' && name.trim().length > 0);

    return {
      request,
      attachmentFileNames,
      analyses,
      error: null,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : undefined;
    return {
      request: null,
      attachmentFileNames: [],
      analyses: [],
      error: formatAnalysisDbError({ message }, 'Unable to load AI brief analysis.'),
    };
  }
}

export async function generateAiBriefAnalysis(
  requestId: string
): Promise<GenerateAnalysisResult> {
  if (!supabase) {
    return {
      analysis: null,
      warning: null,
      error: supabaseConfigError ?? 'Supabase client is not configured.',
    };
  }

  try {
    let {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.access_token) {
      const { data: refreshed } = await supabase.auth.refreshSession();
      session = refreshed.session;
    }

    if (!session?.access_token) {
      return {
        analysis: null,
        warning: null,
        requiresAuth: true,
        error: 'Your authentication session has expired. Please sign in again.',
      };
    }

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 45_000);

    let response: Response;
    try {
      response = await fetch('/api/analyses/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ requestId }),
        signal: controller.signal,
      });
    } finally {
      window.clearTimeout(timeoutId);
    }

    const contentType = response.headers.get('content-type') || '';
    const payload = contentType.includes('application/json')
      ? ((await response.json().catch(() => null)) as {
          analysis?: PersistedAiAnalysis;
          warning?: string;
          error?: string;
        } | null)
      : null;

    if (!response.ok || !payload?.analysis) {
      return {
        analysis: null,
        warning: null,
        requiresAuth: response.status === 401,
        error:
          payload?.error ||
          `AI analysis generation failed (HTTP ${response.status}). No incomplete records were saved.`,
      };
    }

    return {
      analysis: payload.analysis,
      warning: payload.warning ?? null,
      error: null,
    };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return {
        analysis: null,
        warning: null,
        error:
          'The AI analysis request timed out before finishing. No incomplete records were saved — please try again.',
      };
    }

    const rawMessage = err instanceof Error ? err.message : '';
    if (/failed to fetch|networkerror|load failed/i.test(rawMessage)) {
      return {
        analysis: null,
        warning: null,
        error:
          'Could not receive a response from /api/analyses/generate (connection interrupted or timed out). No incomplete records were saved — please try again.',
      };
    }

    return {
      analysis: null,
      warning: null,
      error: rawMessage || 'Network error while generating AI analysis. Please try again.',
    };
  }
}

export async function saveEditedAiAnalysis(input: {
  analysisId: string;
  data: BriefAnalysisData;
  analysisStatus?: AnalysisReviewStatus;
}): Promise<MutateAnalysisResult> {
  if (!supabase) {
    return {
      analysis: null,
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
        analysis: null,
        requiresAuth: true,
        error: 'Please sign in again to save analysis edits.',
      };
    }

    const cleaned = sanitizeAnalysisDataForDb(input.data);
    if (!cleaned.briefSummary || !cleaned.businessGoal) {
      return {
        analysis: null,
        error: 'Brief Summary and Business Goal cannot be empty.',
      };
    }

    const updatePayload: Record<string, unknown> = {
      brief_summary: cleaned.briefSummary,
      business_goal: cleaned.businessGoal,
      target_users: cleaned.targetUsers,
      requirements: cleaned.requirements,
      clarification_questions: cleaned.clarificationQuestions,
      assumptions: cleaned.assumptions,
      risks: cleaned.risks,
      dependencies: cleaned.dependencies,
      complexity: cleaned.complexity,
      suggested_phases: cleaned.phases,
      edited_by: user.id,
    };

    if (input.analysisStatus) {
      updatePayload.analysis_status = input.analysisStatus;
    }

    const { data, error } = await supabase
      .from('ai_analyses')
      .update(updatePayload)
      .eq('id', input.analysisId)
      .select(AI_ANALYSIS_COLUMNS)
      .single();

    if (error || !data) {
      return {
        analysis: null,
        error: formatAnalysisDbError(error, 'Unable to save analysis changes.'),
      };
    }

    return {
      analysis: mapAiAnalysisRow(data as unknown as AiAnalysisRow),
      error: null,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : undefined;
    return {
      analysis: null,
      error: formatAnalysisDbError({ message }, 'Unable to save analysis changes.'),
    };
  }
}

export async function updateAiAnalysisStatus(
  analysisId: string,
  nextStatus: 'Draft Ready for Review' | 'In Review'
): Promise<MutateAnalysisResult> {
  if (!supabase) {
    return {
      analysis: null,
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
        analysis: null,
        requiresAuth: true,
        error: 'Please sign in again to update analysis status.',
      };
    }

    const { data, error } = await supabase
      .from('ai_analyses')
      .update({
        analysis_status: nextStatus,
        edited_by: user.id,
      })
      .eq('id', analysisId)
      .select(AI_ANALYSIS_COLUMNS)
      .single();

    if (error || !data) {
      return {
        analysis: null,
        error: formatAnalysisDbError(error, 'Unable to update analysis status.'),
      };
    }

    return {
      analysis: mapAiAnalysisRow(data as unknown as AiAnalysisRow),
      error: null,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : undefined;
    return {
      analysis: null,
      error: formatAnalysisDbError({ message }, 'Unable to update analysis status.'),
    };
  }
}

export async function appendAnalysisClarificationQuestion(input: {
  analysisId: string;
  existingQuestions: string[];
  newQuestion: string;
}): Promise<MutateAnalysisResult> {
  if (!supabase) {
    return {
      analysis: null,
      error: supabaseConfigError ?? 'Database service is unavailable.',
    };
  }

  const trimmed = input.newQuestion.trim();
  if (!trimmed) {
    return {
      analysis: null,
      error: 'Please enter a clarification question.',
    };
  }

  try {
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return {
        analysis: null,
        requiresAuth: true,
        error: 'Please sign in again to add a clarification question.',
      };
    }

    const nextQuestions = [...input.existingQuestions.map((q) => q.trim()).filter(Boolean), trimmed];

    const { data, error } = await supabase
      .from('ai_analyses')
      .update({
        clarification_questions: nextQuestions,
        edited_by: user.id,
      })
      .eq('id', input.analysisId)
      .select(AI_ANALYSIS_COLUMNS)
      .single();

    if (error || !data) {
      return {
        analysis: null,
        error: formatAnalysisDbError(error, 'Unable to save clarification question.'),
      };
    }

    return {
      analysis: mapAiAnalysisRow(data as unknown as AiAnalysisRow),
      error: null,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : undefined;
    return {
      analysis: null,
      error: formatAnalysisDbError({ message }, 'Unable to save clarification question.'),
    };
  }
}
