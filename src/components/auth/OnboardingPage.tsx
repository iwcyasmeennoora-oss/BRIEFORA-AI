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
          <p className="mt-3 text-[13px] text-[#94A3B8]">Loading workspace profile…</p>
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
      description="Choose how you want to use Briefora AI. Create an agency workspace or enter the client portal."
      onNavigate={onNavigate}
      footerContent={
        <div className="flex flex-col gap-2.5 text-center text-[13px] text-[#94A3B8] sm:flex-row sm:items-center sm:justify-between sm:text-left">
          <span className="truncate text-[#8F99AA]">{user.email}</span>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center justify-center gap-1.5 font-medium text-[#D4AF6A] hover:underline whitespace-nowrap cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      }
    >
      <div className="space-y-6">
        <form onSubmit={handleCreateAgency} noValidate className="space-y-4">
          <div className="flex items-center gap-2 text-[12.5px] font-medium text-[#D4AF6A]">
            <Building2 className="h-4 w-4" aria-hidden="true" />
            <span>Set up an Agency Workspace</span>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-md border border-rose-400/30 bg-rose-500/10 px-3.5 py-2.5 text-[13px] text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label htmlFor="agency-name" className="block text-[13px] font-medium text-[#F8F9FA]">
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
              className="mt-1.5 block w-full rounded-md border border-white/[0.14] bg-[#0B1122] px-3.5 py-2.5 text-[14px] text-[#F8F9FA] placeholder:text-[#667085] transition-colors focus:border-[#D4AF6A]/55 focus:outline-none focus:ring-2 focus:ring-[#D4AF6A]/25 disabled:bg-[#0E1529]"
            />
          </div>

          <div>
            <span className="block text-[13px] font-medium text-[#F8F9FA]">Workspace edition</span>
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
                    className={`rounded-md border px-2.5 py-2 text-center text-[13px] font-medium transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#D4AF6A]/55 bg-[#D4AF6A]/10 text-[#D4AF6A]'
                        : 'border-white/[0.14] bg-[#0B1122] text-[#CBD5E1] hover:border-[#D4AF6A]/45 hover:bg-[#070B16]'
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
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#D4AF6A] px-5 text-[14px] font-medium text-[#070B16] transition-colors hover:bg-[#E0BF7E] disabled:opacity-65 cursor-pointer"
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
          <span className="mx-3 shrink text-[12px] text-[#667085]">or</span>
          <div className="flex-grow border-t border-white/[0.08]" />
        </div>

        <button
          type="button"
          onClick={() => onNavigate('/portal')}
          disabled={submitting}
          className="flex w-full items-center justify-between rounded-lg border border-white/[0.08] bg-[#070B16] px-4 py-3.5 text-left transition-colors hover:border-[#D4AF6A]/45 hover:bg-white/[0.06] cursor-pointer"
        >
          <div className="flex items-start gap-3">
            <UserCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF6A]" aria-hidden="true" />
            <div>
              <p className="text-[13.5px] font-semibold text-[#F8F9FA]">Continue as Client</p>
              <p className="mt-0.5 text-[12px] text-[#94A3B8]">
                Open the Client Portal to track shared milestones and updates.
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 shrink-0 text-[#D4AF6A]" aria-hidden="true" />
        </button>
      </div>
    </AuthLayout>
  );
};
