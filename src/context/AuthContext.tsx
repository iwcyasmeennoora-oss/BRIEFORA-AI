import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import {
  isSupabaseConfigured,
  supabase,
  supabaseConfigError,
} from '../lib/supabase';
import type {
  AgencyMembership,
  AgencyPlanTier,
  AgencySummary,
  AppUserRole,
  AuthActionResult,
  AuthContextValue,
  CreateAgencyResult,
  UserProfile,
} from '../types/auth';

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function formatAuthError(error: { message?: string } | null | undefined, fallback: string): string {
  const msg = error?.message?.trim();
  if (!msg) return fallback;

  if (/invalid login credentials/i.test(msg)) {
    return 'Incorrect email address or password. Please verify your credentials and try again.';
  }
  if (/email not confirmed/i.test(msg)) {
    return 'Please confirm your email address using the verification link sent to your inbox before signing in.';
  }
  if (/user already registered/i.test(msg)) {
    return 'An account with this email address already exists. Sign in or reset your password instead.';
  }
  if (/password should be at least/i.test(msg)) {
    return 'Password must be at least 8 characters long.';
  }
  if (/email rate limit/i.test(msg)) {
    return 'Supabase email rate limit exceeded. Wait a few minutes before sending another email, or try signing in if you already confirmed your email.';
  }
  if (/rate limit|too many requests|for security purposes/i.test(msg)) {
    const secondsMatch = msg.match(/after\s+(\d+)\s+seconds?/i);
    if (secondsMatch?.[1]) {
      return `Too many requests. Please wait ${secondsMatch[1]} seconds before trying again.`;
    }
    return 'Too many requests. Please wait a minute before trying again.';
  }
  if (/invalid path specified in request url|requested path is invalid/i.test(msg)) {
    return 'Supabase rejected the request path. Verify VITE_SUPABASE_URL is set to your base Project URL (https://<project-ref>.supabase.co without /rest/v1 or /auth/v1) and check Authentication → URL Configuration.';
  }
  if (/failed to fetch|networkerror|load failed/i.test(msg)) {
    return 'Unable to reach Supabase authentication. Please verify VITE_SUPABASE_URL and your internet connection.';
  }
  return msg;
}

function slugifyAgencyName(name: string): string {
  const base = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${base || 'agency'}-${suffix}`;
}

function detectInitialAuthUrlState(): {
  isRecovery: boolean;
  isEmailVerification: boolean;
  callbackError: string | null;
} {
  if (typeof window === 'undefined') {
    return { isRecovery: false, isEmailVerification: false, callbackError: null };
  }

  const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  const searchParams = new URLSearchParams(window.location.search);

  const type = hashParams.get('type') ?? searchParams.get('type');
  const hasAccessToken = hashParams.has('access_token');
  const hasPkceCode = searchParams.has('code');

  const rawErrorDesc =
    hashParams.get('error_description') ?? searchParams.get('error_description');
  const rawErrorCode = hashParams.get('error_code') ?? searchParams.get('error_code');
  const rawError = hashParams.get('error') ?? searchParams.get('error');

  let callbackError: string | null = null;
  if (rawErrorDesc || rawErrorCode || rawError) {
    const cleanedDesc = rawErrorDesc ? rawErrorDesc.replace(/\+/g, ' ').trim() : '';
    if (
      rawErrorCode === 'otp_expired' ||
      /expired|invalid/i.test(cleanedDesc)
    ) {
      callbackError =
        'Your verification link is invalid or has expired. Please request a new confirmation or password reset email.';
    } else {
      callbackError = cleanedDesc || 'Unable to verify your authentication link.';
    }
  }

  const isRecovery = type === 'recovery';
  const isEmailVerification =
    !isRecovery &&
    !callbackError &&
    (type === 'signup' ||
      type === 'email' ||
      type === 'magiclink' ||
      hasAccessToken ||
      hasPkceCode);

  return {
    isRecovery,
    isEmailVerification,
    callbackError,
  };
}

interface RawMembershipRow {
  id: string;
  agency_id: string;
  role: 'agency_admin' | 'project_manager' | 'team_member';
  title: string;
  is_active: boolean;
  agency: AgencySummary | AgencySummary[] | null;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialUrlState = useMemo(() => detectInitialAuthUrlState(), []);
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [agencyMemberships, setAgencyMemberships] = useState<AgencyMembership[]>([]);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState<boolean>(
    initialUrlState.isRecovery
  );
  const [isEmailVerificationCallback] = useState<boolean>(
    initialUrlState.isEmailVerification
  );
  const [authCallbackError, setAuthCallbackError] = useState<string | null>(
    initialUrlState.callbackError
  );
  const mountedRef = useRef(true);
  const latestFetchIdRef = useRef(0);

  const loadUserData = useCallback(async (targetUser: User | null) => {
    const fetchId = ++latestFetchIdRef.current;

    if (!supabase || !targetUser) {
      if (mountedRef.current && fetchId === latestFetchIdRef.current) {
        setProfile(null);
        setAgencyMemberships([]);
      }
      return;
    }

    try {
      const [profileResult, membershipResult] = await Promise.all([
        supabase
          .from('profiles')
          .select('id, email, full_name, avatar_initials, default_role, created_at, updated_at')
          .eq('id', targetUser.id)
          .maybeSingle(),
        supabase
          .from('agency_members')
          .select(
            'id, agency_id, role, title, is_active, agency:agencies(id, name, slug, plan_tier, accepts_client_requests)'
          )
          .eq('user_id', targetUser.id)
          .eq('is_active', true),
      ]);

      if (!mountedRef.current || fetchId !== latestFetchIdRef.current) {
        return;
      }

      if (profileResult.data) {
        setProfile(profileResult.data as UserProfile);
      } else {
        setProfile(null);
      }

      if (membershipResult.data) {
        const normalized: AgencyMembership[] = (membershipResult.data as RawMembershipRow[]).map(
          (row) => ({
            id: row.id,
            agency_id: row.agency_id,
            role: row.role,
            title: row.title,
            is_active: row.is_active,
            agency: Array.isArray(row.agency) ? (row.agency[0] ?? null) : (row.agency ?? null),
          })
        );
        setAgencyMemberships(normalized);
      } else {
        setAgencyMemberships([]);
      }
    } catch {
      if (mountedRef.current && fetchId === latestFetchIdRef.current) {
        setProfile(null);
        setAgencyMemberships([]);
      }
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;

    if (!supabase) {
      setLoading(false);
      return () => {
        mountedRef.current = false;
      };
    }

    const client = supabase;
    let initialResolved = false;

    const initializeAuth = async () => {
      try {
        const { data, error } = await client.auth.getSession();
        if (!mountedRef.current) return;

        if (error) {
          setSession(null);
          setUser(null);
          setProfile(null);
          setAgencyMemberships([]);
        } else {
          const currentSession = data.session ?? null;
          setSession(currentSession);
          setUser(currentSession?.user ?? null);
          await loadUserData(currentSession?.user ?? null);
        }
      } finally {
        initialResolved = true;
        if (mountedRef.current) {
          setLoading(false);
        }
      }
    };

    initializeAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!mountedRef.current) return;

      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecovery(true);
      } else if (event === 'SIGNED_OUT') {
        setIsPasswordRecovery(false);
      }

      setSession(nextSession ?? null);
      setUser(nextSession?.user ?? null);

      if (!nextSession?.user) {
        latestFetchIdRef.current++;
        setProfile(null);
        setAgencyMemberships([]);
        if (initialResolved) {
          setLoading(false);
        }
        return;
      }

      void loadUserData(nextSession.user).finally(() => {
        if (mountedRef.current && initialResolved) {
          setLoading(false);
        }
      });
    });

    return () => {
      mountedRef.current = false;
      subscription.unsubscribe();
    };
  }, [loadUserData]);

  const signIn = useCallback(async (email: string, password: string): Promise<AuthActionResult> => {
    if (!supabase) {
      return { error: supabaseConfigError ?? 'Authentication service is unavailable.' };
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        return { error: formatAuthError(error, 'Unable to sign in. Please try again.') };
      }

      if (data.session?.user) {
        setSession(data.session);
        setUser(data.session.user);
        await loadUserData(data.session.user);
      }

      return { error: null };
    } catch (err) {
      const message = err instanceof Error ? err.message : undefined;
      return { error: formatAuthError({ message }, 'Unable to sign in. Please try again.') };
    }
  }, [loadUserData]);

  const signUp = useCallback(
    async (fullName: string, email: string, password: string): Promise<AuthActionResult> => {
      if (!supabase) {
        return { error: supabaseConfigError ?? 'Authentication service is unavailable.' };
      }

      try {
        const trimmedName = fullName.trim();
        const trimmedEmail = email.trim();
        const emailRedirectTo =
          typeof window !== 'undefined' ? `${window.location.origin}/login` : undefined;

        const { data, error } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
          options: {
            data: {
              full_name: trimmedName,
            },
            emailRedirectTo,
          },
        });

        if (error) {
          return { error: formatAuthError(error, 'Unable to create your account.') };
        }

        // Supabase returns an empty identities array when email confirmation is on
        // and the email address already belongs to an existing account.
        if (
          data.user &&
          Array.isArray(data.user.identities) &&
          data.user.identities.length === 0
        ) {
          return {
            error:
              'An account with this email address already exists. Sign in or reset your password instead.',
            duplicateEmailDetected: true,
          };
        }

        if (data.session?.user) {
          setSession(data.session);
          setUser(data.session.user);
          await loadUserData(data.session.user);
          return { error: null, needsEmailConfirmation: false };
        }

        return { error: null, needsEmailConfirmation: true };
      } catch (err) {
        const message = err instanceof Error ? err.message : undefined;
        return { error: formatAuthError({ message }, 'Unable to create your account.') };
      }
    },
    [loadUserData]
  );

  const resendConfirmationEmail = useCallback(async (email: string): Promise<AuthActionResult> => {
    if (!supabase) {
      return { error: supabaseConfigError ?? 'Authentication service is unavailable.' };
    }

    try {
      const emailRedirectTo =
        typeof window !== 'undefined' ? `${window.location.origin}/login` : undefined;

      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: email.trim(),
        options: { emailRedirectTo },
      });

      if (error) {
        return { error: formatAuthError(error, 'Unable to resend confirmation email.') };
      }

      return { error: null };
    } catch (err) {
      const message = err instanceof Error ? err.message : undefined;
      return { error: formatAuthError({ message }, 'Unable to resend confirmation email.') };
    }
  }, []);

  const signOut = useCallback(async () => {
    if (!supabase) return;
    try {
      await supabase.auth.signOut();
    } finally {
      if (mountedRef.current) {
        setSession(null);
        setUser(null);
        setProfile(null);
        setAgencyMemberships([]);
        setIsPasswordRecovery(false);
      }
    }
  }, []);

  const requestPasswordReset = useCallback(async (email: string): Promise<AuthActionResult> => {
    if (!supabase) {
      return { error: supabaseConfigError ?? 'Authentication service is unavailable.' };
    }

    try {
      const redirectTo =
        typeof window !== 'undefined' ? `${window.location.origin}/reset-password` : undefined;

      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo,
      });

      if (error) {
        return { error: formatAuthError(error, 'Unable to send password reset instructions.') };
      }

      return { error: null };
    } catch (err) {
      const message = err instanceof Error ? err.message : undefined;
      return {
        error: formatAuthError({ message }, 'Unable to send password reset instructions.'),
      };
    }
  }, []);

  const updatePassword = useCallback(async (newPassword: string): Promise<AuthActionResult> => {
    if (!supabase) {
      return { error: supabaseConfigError ?? 'Authentication service is unavailable.' };
    }

    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        return { error: formatAuthError(error, 'Unable to update your password.') };
      }

      if (mountedRef.current) {
        setIsPasswordRecovery(false);
      }

      return { error: null };
    } catch (err) {
      const message = err instanceof Error ? err.message : undefined;
      return { error: formatAuthError({ message }, 'Unable to update your password.') };
    }
  }, []);

  const createAgencyWorkspace = useCallback(
    async (name: string, planTier: AgencyPlanTier = 'studio'): Promise<CreateAgencyResult> => {
      if (!supabase) {
        return { error: supabaseConfigError ?? 'Authentication service is unavailable.' };
      }

      const activeUser = user ?? (await supabase.auth.getUser()).data.user;
      if (!activeUser) {
        return { error: 'You must be signed in to create an agency workspace.' };
      }

      const trimmedName = name.trim();
      if (trimmedName.length < 2) {
        return { error: 'Agency name must be at least 2 characters.' };
      }

      // Guard against duplicate agency/membership creation
      const { data: existingMembership } = await supabase
        .from('agency_members')
        .select('agency_id')
        .eq('user_id', activeUser.id)
        .eq('is_active', true)
        .limit(1)
        .maybeSingle();

      if (existingMembership?.agency_id) {
        await loadUserData(activeUser);
        return { error: null, agencyId: existingMembership.agency_id };
      }

      const { data: existingCreatedAgency } = await supabase
        .from('agencies')
        .select('id')
        .eq('created_by', activeUser.id)
        .limit(1)
        .maybeSingle();

      if (existingCreatedAgency?.id) {
        await loadUserData(activeUser);
        return { error: null, agencyId: existingCreatedAgency.id };
      }

      // Insert only into public.agencies; PostgreSQL trigger handle_new_agency()
      // automatically provisions the creator's agency_admin row in agency_members.
      const { data: insertedAgency, error: insertError } = await supabase
        .from('agencies')
        .insert({
          name: trimmedName,
          slug: slugifyAgencyName(trimmedName),
          plan_tier: planTier,
          created_by: activeUser.id,
        })
        .select('id')
        .single();

      if (insertError) {
        return {
          error: formatAuthError(insertError, 'Unable to create your agency workspace.'),
        };
      }

      await loadUserData(activeUser);
      return { error: null, agencyId: insertedAgency.id };
    },
    [user, loadUserData]
  );

  const refreshAuthData = useCallback(async () => {
    await loadUserData(user);
  }, [loadUserData, user]);

  const clearPasswordRecovery = useCallback(() => {
    setIsPasswordRecovery(false);
  }, []);

  const clearAuthCallbackError = useCallback(() => {
    setAuthCallbackError(null);
  }, []);

  const activeAgency = useMemo<AgencyMembership | null>(() => {
    return agencyMemberships[0] ?? null;
  }, [agencyMemberships]);

  const hasAgencyAccess = agencyMemberships.length > 0;

  const effectiveRole = useMemo<AppUserRole | null>(() => {
    if (!user) return null;
    if (activeAgency) return activeAgency.role;
    return profile?.default_role ?? 'client';
  }, [user, activeAgency, profile]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      session,
      profile,
      agencyMemberships,
      activeAgency,
      hasAgencyAccess,
      effectiveRole,
      loading,
      isPasswordRecovery,
      isEmailVerificationCallback,
      authCallbackError,
      isSupabaseConfigured,
      configError: supabaseConfigError,
      signIn,
      signUp,
      resendConfirmationEmail,
      signOut,
      requestPasswordReset,
      updatePassword,
      createAgencyWorkspace,
      refreshAuthData,
      clearPasswordRecovery,
      clearAuthCallbackError,
    }),
    [
      user,
      session,
      profile,
      agencyMemberships,
      activeAgency,
      hasAgencyAccess,
      effectiveRole,
      loading,
      isPasswordRecovery,
      isEmailVerificationCallback,
      authCallbackError,
      signIn,
      signUp,
      resendConfirmationEmail,
      signOut,
      requestPasswordReset,
      updatePassword,
      createAgencyWorkspace,
      refreshAuthData,
      clearPasswordRecovery,
      clearAuthCallbackError,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider.');
  }
  return ctx;
}
