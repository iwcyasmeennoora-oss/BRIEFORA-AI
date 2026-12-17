import React, { useEffect } from 'react';
import { ArrowRight, Loader2, Lock, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { AuthLayout } from './AuthLayout';

interface ProtectedRouteProps {
  currentPath: string;
  requireAgencyAccess?: boolean;
  onNavigate: (path: string) => void;
  children: React.ReactNode;
}

const AuthHydrationScreen: React.FC = () => (
  <div className="flex min-h-screen flex-col items-center justify-center bg-[#070B16] px-4 text-[#F4EFE6]">
    <div className="flex flex-col items-center text-center">
      <Loader2 className="h-7 w-7 animate-spin text-[#D4AF6A]" aria-hidden="true" />
      <p className="mt-4 font-display text-sm font-medium tracking-wide text-[#EADBC2]">
        Verifying workspace session…
      </p>
    </div>
  </div>
);

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  currentPath,
  requireAgencyAccess = false,
  onNavigate,
  children,
}) => {
  const { user, session, loading, hasAgencyAccess, signOut } = useAuth();

  useEffect(() => {
    if (loading) return;
    if (!user || !session) {
      onNavigate(`/login?redirect=${encodeURIComponent(currentPath)}`);
    }
  }, [loading, user, session, currentPath, onNavigate]);

  if (loading || !user || !session) {
    return <AuthHydrationScreen />;
  }

  if (requireAgencyAccess && !hasAgencyAccess) {
    return (
      <AuthLayout
        title="Agency workspace required"
        description="Your account is signed in with Client access and does not belong to an agency team yet."
        onNavigate={onNavigate}
        footerContent={
          <div className="flex items-center justify-between text-xs text-[#9AA6BC]">
            <span className="truncate">{user.email}</span>
            <button
              type="button"
              onClick={async () => {
                await signOut();
                onNavigate('/login');
              }}
              className="inline-flex items-center gap-1.5 font-medium text-[#D4AF6A] hover:text-[#EADBC2] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-xl border border-[#D4AF6A]/30 bg-[#070B16]/75 p-4 text-xs leading-relaxed text-[#B2BDD0]">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF6A]" aria-hidden="true" />
            <span>
              Agency routes require an active membership in an agency workspace. Create your own
              agency workspace below, or open the Client Portal.
            </span>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={() => onNavigate('/onboarding')}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-[#D4AF6A] px-4 text-xs font-semibold text-[#070B16] transition-colors hover:bg-[#E2BF7D] cursor-pointer"
            >
              <span>Create Agency Workspace</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/portal')}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg border border-[#E8D5B5]/25 px-4 text-xs font-medium text-[#F4EFE6] transition-colors hover:border-[#D4AF6A]/45 hover:bg-white/[0.04] cursor-pointer"
            >
              Open Client Portal
            </button>
          </div>
        </div>
      </AuthLayout>
    );
  }

  return <>{children}</>;
};
