import type { Session, User } from '@supabase/supabase-js';

export type AppUserRole = 'agency_admin' | 'project_manager' | 'team_member' | 'client';
export type AgencyPlanTier = 'studio' | 'agency' | 'enterprise';

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  avatar_initials: string;
  default_role: AppUserRole;
  created_at: string;
  updated_at: string;
}

export interface AgencySummary {
  id: string;
  name: string;
  slug: string;
  plan_tier: AgencyPlanTier;
  accepts_client_requests: boolean;
}

export interface AgencyMembership {
  id: string;
  agency_id: string;
  role: Exclude<AppUserRole, 'client'>;
  title: string;
  is_active: boolean;
  agency: AgencySummary | null;
}

export interface AuthActionResult {
  error: string | null;
  needsEmailConfirmation?: boolean;
  duplicateEmailDetected?: boolean;
}

export interface CreateAgencyResult {
  error: string | null;
  agencyId?: string;
}

export interface AuthContextValue {
  user: User | null;
  session: Session | null;
  profile: UserProfile | null;
  agencyMemberships: AgencyMembership[];
  activeAgency: AgencyMembership | null;
  hasAgencyAccess: boolean;
  effectiveRole: AppUserRole | null;
  loading: boolean;
  isPasswordRecovery: boolean;
  isEmailVerificationCallback: boolean;
  authCallbackError: string | null;
  isSupabaseConfigured: boolean;
  configError: string | null;
  signIn: (email: string, password: string) => Promise<AuthActionResult>;
  signUp: (fullName: string, email: string, password: string) => Promise<AuthActionResult>;
  resendConfirmationEmail: (email: string) => Promise<AuthActionResult>;
  signOut: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<AuthActionResult>;
  updatePassword: (newPassword: string) => Promise<AuthActionResult>;
  createAgencyWorkspace: (name: string, planTier?: AgencyPlanTier) => Promise<CreateAgencyResult>;
  refreshAuthData: () => Promise<void>;
  clearPasswordRecovery: () => void;
  clearAuthCallbackError: () => void;
}
