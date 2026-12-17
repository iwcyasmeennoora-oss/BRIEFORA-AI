import { supabase, supabaseConfigError } from '../lib/supabase';
import type { AgencyMembership } from '../types/auth';
import type {
  BriefFormData,
  ClientRequestStatus,
  PersistedClientRequest,
  ProjectTypeId,
} from '../types/briefWizard';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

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

export function isValidUuid(value: string | null | undefined): boolean {
  if (!value) return false;
  return UUID_REGEX.test(value.trim());
}

function mapRowToPersistedRequest(row: ClientRequestRow): PersistedClientRequest {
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

function generateRequestReferenceCode(): string {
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

  return `BRF-${suffix}`;
}

function formatSupabaseRequestError(
  error: { code?: string; message?: string; details?: string } | null | undefined,
  fallback: string
): string {
  const code = error?.code ?? '';
  const message = error?.message?.trim() ?? '';

  if (code === '42501' || /row-level security/i.test(message)) {
    return 'You do not have permission to submit a request to this agency, or the agency is not currently accepting client requests.';
  }
  if (code === '23503') {
    return 'The specified agency workspace could not be found. Verify your agency ID and try again.';
  }
  if (code === '23514') {
    return 'One or more brief fields failed database validation. Please review your entries and try again.';
  }
  if (/failed to fetch|networkerror|load failed/i.test(message)) {
    return 'Unable to connect to the database. Your brief has not been saved — please check your connection and try again.';
  }
  return message || fallback;
}

export interface AgencyResolutionResult {
  agencyId: string | null;
  agencyName: string | null;
  error: string | null;
}

export async function resolveTargetAgencyId(options: {
  preferredAgencyId?: string | null;
  activeAgency?: AgencyMembership | null;
}): Promise<AgencyResolutionResult> {
  if (!supabase) {
    return {
      agencyId: null,
      agencyName: null,
      error: supabaseConfigError ?? 'Supabase client is not configured.',
    };
  }

  const preferred = options.preferredAgencyId?.trim() || '';
  if (preferred) {
    if (!isValidUuid(preferred)) {
      return {
        agencyId: null,
        agencyName: null,
        error: 'The provided agency ID is not a valid UUID.',
      };
    }
    return {
      agencyId: preferred,
      agencyName: null,
      error: null,
    };
  }

  const envDefaultAgencyId =
    typeof import.meta.env.VITE_DEFAULT_AGENCY_ID === 'string'
      ? import.meta.env.VITE_DEFAULT_AGENCY_ID.trim()
      : '';
  if (envDefaultAgencyId && isValidUuid(envDefaultAgencyId)) {
    return {
      agencyId: envDefaultAgencyId,
      agencyName: null,
      error: null,
    };
  }

  if (
    options.activeAgency?.agency_id &&
    options.activeAgency.agency?.accepts_client_requests !== false
  ) {
    return {
      agencyId: options.activeAgency.agency_id,
      agencyName: options.activeAgency.agency?.name ?? null,
      error: null,
    };
  }

  // Fallback: query agencies visible to this authenticated user under RLS
  // (created_by = auth.uid(), agency staff, or previously linked client).
  try {
    const { data, error } = await supabase
      .from('agencies')
      .select('id, name, accepts_client_requests')
      .eq('accepts_client_requests', true)
      .order('created_at', { ascending: true })
      .limit(1)
      .maybeSingle();

    if (error) {
      return {
        agencyId: null,
        agencyName: null,
        error: formatSupabaseRequestError(
          error,
          'Unable to determine a target agency workspace.'
        ),
      };
    }

    if (data?.id) {
      return {
        agencyId: data.id,
        agencyName: data.name ?? null,
        error: null,
      };
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : undefined;
    return {
      agencyId: null,
      agencyName: null,
      error: formatSupabaseRequestError(
        { message },
        'Unable to determine a target agency workspace.'
      ),
    };
  }

  return {
    agencyId: null,
    agencyName: null,
    error: null,
  };
}

export interface CreateClientRequestInput {
  formData: BriefFormData;
  selectedPlan: string | null;
  agencyId: string;
}

export interface CreateClientRequestResult {
  request: PersistedClientRequest | null;
  error: string | null;
  requiresAuth?: boolean;
}

export async function createClientRequest(
  input: CreateClientRequestInput
): Promise<CreateClientRequestResult> {
  if (!supabase) {
    return {
      request: null,
      error: supabaseConfigError ?? 'Database service is unavailable.',
    };
  }

  if (!isValidUuid(input.agencyId)) {
    return {
      request: null,
      error: 'A valid target agency workspace ID is required before submitting your brief.',
    };
  }

  if (!input.formData.projectType) {
    return {
      request: null,
      error: 'Please select a project type before submitting.',
    };
  }

  try {
    // Always verify identity directly from Supabase Auth rather than trusting browser props
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return {
        request: null,
        requiresAuth: true,
        error: 'Please sign in to submit and save your project brief.',
      };
    }

    const basePayload = {
      agency_id: input.agencyId.trim(),
      client_user_id: user.id,
      assigned_reviewer_id: null,
      project_type: input.formData.projectType,
      business_name: input.formData.businessName.trim(),
      industry: input.formData.industry.trim(),
      target_audience: input.formData.targetAudience.trim(),
      business_description: input.formData.businessDescription.trim(),
      what_to_build: input.formData.whatToBuild.trim(),
      problem_to_solve: input.formData.problemToSolve.trim(),
      objectives: input.formData.objectives.trim(),
      required_features: input.formData.requiredFeatures,
      other_features: input.formData.otherFeatures.trim(),
      required_integrations: input.formData.requiredIntegrations.trim(),
      technical_requirements: input.formData.technicalRequirements.trim(),
      budget_range: input.formData.budgetRange.trim(),
      preferred_deadline: input.formData.preferredDeadline.trim(),
      timeline_notes: input.formData.timelineNotes.trim(),
      selected_plan: input.selectedPlan?.trim() ? input.selectedPlan.trim() : null,
      status: 'New' as const,
      rejection_reason: null,
    };

    // Retry briefly only if the generated human-readable reference_code collides
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const referenceCode = generateRequestReferenceCode();
      const { data, error } = await supabase
        .from('client_requests')
        .insert({
          ...basePayload,
          reference_code: referenceCode,
        })
        .select(CLIENT_REQUEST_COLUMNS)
        .single();

      if (!error && data) {
        return {
          request: mapRowToPersistedRequest(data as unknown as ClientRequestRow),
          error: null,
        };
      }

      if (error?.code === '23505' && /reference_code/i.test(error.message ?? '')) {
        continue;
      }

      return {
        request: null,
        error: formatSupabaseRequestError(
          error,
          'Unable to save your project brief. Please try again.'
        ),
      };
    }

    return {
      request: null,
      error: 'Unable to generate a unique reference code. Please try submitting again.',
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : undefined;
    return {
      request: null,
      error: formatSupabaseRequestError(
        { message },
        'Unable to save your project brief. Please try again.'
      ),
    };
  }
}

export interface FetchClientRequestResult {
  request: PersistedClientRequest | null;
  error: string | null;
  notFound?: boolean;
  requiresAuth?: boolean;
}

export async function fetchClientRequestByIdOrReference(
  idOrReference: string
): Promise<FetchClientRequestResult> {
  if (!supabase) {
    return {
      request: null,
      error: supabaseConfigError ?? 'Database service is unavailable.',
    };
  }

  const trimmed = idOrReference.trim();
  if (!trimmed) {
    return {
      request: null,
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
        requiresAuth: true,
        error: 'Please sign in to view this project request.',
      };
    }

    const queryColumn = isValidUuid(trimmed) ? 'id' : 'reference_code';
    const { data, error } = await supabase
      .from('client_requests')
      .select(CLIENT_REQUEST_COLUMNS)
      .eq(queryColumn, trimmed)
      .maybeSingle();

    if (error) {
      return {
        request: null,
        error: formatSupabaseRequestError(
          error,
          'Unable to load your project request.'
        ),
      };
    }

    if (!data) {
      return {
        request: null,
        notFound: true,
        error: null,
      };
    }

    return {
      request: mapRowToPersistedRequest(data as unknown as ClientRequestRow),
      error: null,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : undefined;
    return {
      request: null,
      error: formatSupabaseRequestError(
        { message },
        'Unable to load your project request.'
      ),
    };
  }
}
