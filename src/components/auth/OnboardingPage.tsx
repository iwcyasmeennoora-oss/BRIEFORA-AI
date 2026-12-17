import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Loader2,
  LogOut,
  UserCheck,
} from 'lucide-react';
import { AuthLayout } from './AuthLayout';
import { useAuth } from '../../context/AuthContext';
import type { AgencyPlanTier } from '../../types/auth';

interface OnboardingPageProps {
  onNavigate: (path: string) => void;
}

const PLAN_TIERS: { id: AgencyPlanTier; label: string; caption: string }[] = [
  { id: 'studio', label: 'Studio', caption: 'Boutique teams up to 5 members' },
  { id: 'agency', label: 'Agency', caption: 'Growing multi-client delivery teams' },
  { id: 'enterprise', label: 'Enterprise', caption: 'Dedicated multi-department studios' },
];

export const OnboardingPage: React.FC<OnboardingPageProps> = ({ onNavigate }) => {
  const {
    user,
    profile,
    hasAgencyAccess,
    loading: authLoading,
    createAgencyWorkspace,
    signOut,
  } = useAuth();

  const [agencyName, setAgencyName] = useState('');
  const [planTier, setPlanTier] = useState<AgencyPlanTier>('studio');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      onNavigate('/login?redirect=%2Fonboarding');
      return;
    }
    if (hasAgencyAccess) {
      onNavigate('/app/dashboard');
    }
  }, [authLoading, user, hasAgencyAccess, onNavigate]);

  const handleCreateAgency = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;

    const trimmed = agencyName.trim();
    if (trimmed.length < 2) {
      setError('Please enter an agency or studio name (at least 2 characters).');
      return;
    }

    setError(null);
    setSubmitting(true);

    const result = await createAgencyWorkspace(trimmed, planTier);
    setSubmitting(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    onNavigate('/app/dashboard');
  };

  const handleSignOut = async () => {
    await signOut();
    onNavigate('/login');
  };

  if (authLoading || !user || hasAgencyAccess) {
    return (
      <AuthLayout
        title="Workspace onboarding"
        description="Preparing your account profile and permissions..."
        onNavigate={onNavigate}
      >
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <Loader2 className="h-6 w-6 animate-spin text-[#D4AF6A]" aria-hidden="true" />
          <p className="mt-3 text-xs text-[#9AA6BC]">Loading workspace profile…</p>
        </div>
      </AuthLayout>
    );
  }

  const displayName =
    profile?.full_name?.trim() ||
    (typeof user.user_metadata?.full_name === 'string'
      ? user.user_metadata.full_name.trim()
      : '') ||
    user.email ||
    'Workspace Member';

  return (
    <AuthLayout
      title={`Welcome, ${displayName}`}
      description="Choose how you want to use BRIEFORA AI. Create an agency workspace or enter the client portal."
      onNavigate={onNavigate}
      footerContent={
        <div className="flex flex-col gap-3 text-center text-xs text-[#9AA6BC] sm:flex-row sm:items-center sm:justify-between sm:text-left">
          <span className="truncate text-[#7F8CA6]">{user.email}</span>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center justify-center gap-1.5 font-medium text-[#D4AF6A] transition-colors hover:text-[#EADBC2] cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Option 1: Agency Workspace Onboarding */}
        <form onSubmit={handleCreateAgency} noValidate className="space-y-4">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-[#D4AF6A]">
            <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Set up an Agency Workspace</span>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-[#E57373]/40 bg-[#E57373]/10 px-3.5 py-2.5 text-xs text-[#F5B5B5]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label htmlFor="agency-name" className="block text-xs font-medium text-[#EADBC2]">
              Agency or studio name
            </label>
            <input
              id="agency-name"
              name="agencyName"
              type="text"
              value={agencyName}
              onChange={(e) => {
                setAgencyName(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Studio North Digital"
              disabled={submitting}
              className="mt-1.5 block w-full rounded-lg border border-white/[0.12] bg-[#070B16] px-3.5 py-2.5 text-sm text-[#F8F3EA] placeholder-[#65738E] transition-colors focus:border-[#D4AF6A] focus:outline-none disabled:opacity-60"
            />
          </div>

          <div>
            <span className="block text-xs font-medium text-[#EADBC2]">Workspace tier</span>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {PLAN_TIERS.map((tier) => {
                const selected = planTier === tier.id;
                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setPlanTier(tier.id)}
                    disabled={submitting}
                    title={tier.caption}
                    className={`rounded-lg border px-2.5 py-2 text-center text-xs font-medium transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#D4AF6A] bg-[#D4AF6A]/15 text-[#F8F3EA]'
                        : 'border-white/[0.1] bg-[#070B16] text-[#9AA6BC] hover:border-white/25 hover:text-[#F4EFE6]'
                    }`}
                  >
                    {tier.label}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#D4AF6A] px-5 text-sm font-semibold text-[#070B16] transition-all duration-150 hover:bg-[#E2BF7D] active:scale-[0.98] disabled:opacity-75 cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Creating Workspace…</span>
              </>
            ) : (
              <>
                <span>Create Agency Workspace</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </button>
        </form>

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-white/[0.08]" />
          <span className="mx-3 shrink text-[11px] uppercase tracking-[0.16em] text-[#7F8CA6]">
            or
          </span>
          <div className="flex-grow border-t border-white/[0.08]" />
        </div>

        {/* Option 2: Continue as Client */}
        <button
          type="button"
          onClick={() => onNavigate('/portal')}
          disabled={submitting}
          className="flex w-full items-center justify-between rounded-xl border border-[#E8D5B5]/18 bg-[#070B16]/75 px-4 py-3.5 text-left transition-colors hover:border-[#D4AF6A]/45 hover:bg-white/[0.03] cursor-pointer"
        >
          <div className="flex items-start gap-3">
            <UserCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF6A]" aria-hidden="true" />
            <div>
              <p className="text-xs font-semibold text-[#F8F3EA]">Continue as Client</p>
              <p className="mt-0.5 text-[11px] text-[#8E9BB3]">
                Open the Client Portal to track shared project milestones and updates.
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 shrink-0 text-[#D4AF6A]" aria-hidden="true" />
        </button>
      </div>
    </AuthLayout>
  );
};
