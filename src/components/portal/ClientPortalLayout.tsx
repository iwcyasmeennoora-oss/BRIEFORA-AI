import React from 'react';
import { ArrowLeft, Info, LogOut, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Logo } from '../Logo';

interface ClientPortalLayoutProps {
  showBackToProjects?: boolean;
  isDemoMode?: boolean;
  onNavigate: (path: string) => void;
  children: React.ReactNode;
}

export const ClientPortalLayout: React.FC<ClientPortalLayoutProps> = ({
  showBackToProjects = false,
  isDemoMode = false,
  onNavigate,
  children,
}) => {
  const { user, profile, signOut } = useAuth();
  const displayName =
    profile?.full_name?.trim() || user?.email || 'Client Portal';

  return (
    <div className="flex min-h-screen flex-col bg-[#070B16] text-[#F8F9FA]">
      {/* Minimal Client Header */}
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#0B1122]/90 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <a
              href="/portal"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/portal');
              }}
              className="rounded-md py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AF6A]"
              aria-label="BRIEFORA AI Client Portal"
            >
              <Logo />
            </a>

            <span className="hidden border-l border-white/[0.08] pl-4 text-xs tracking-wide text-[#94A3B8] sm:inline-block">
              Client Portal · {displayName}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            {showBackToProjects && (
              <a
                href="/portal"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/portal');
                }}
                className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-white/[0.14] bg-[#0B1122] px-3.5 text-xs font-medium text-[#F8F9FA] transition-colors hover:bg-white/[0.06] whitespace-nowrap"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>All Projects</span>
              </a>
            )}

            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="inline-flex min-h-[38px] items-center rounded-lg border border-white/[0.08] bg-[#0B1122] px-3.5 text-xs font-medium text-[#CBD5E1] transition-colors hover:border-white/[0.14] hover:text-[#F8F9FA] whitespace-nowrap"
            >
              Homepage
            </a>

            <button
              type="button"
              onClick={async () => {
                await signOut();
                onNavigate('/login');
              }}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#0B1122] px-3 text-xs font-medium text-[#F8F9FA] transition-colors hover:border-white/[0.14] hover:bg-white/[0.06] whitespace-nowrap cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5 text-[#D4AF6A]" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        {children}
      </main>

      {/* Portal Status Footer */}
      <footer className="border-t border-white/[0.08] bg-[#0B1122]">
        <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-6 text-xs text-[#94A3B8] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex items-start gap-2">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D4AF6A]" aria-hidden="true" />
            <span>
              {isDemoMode
                ? 'Demo Client Portal · Sample updates, answers, and comments stay in temporary session state only.'
                : 'Client Portal · Protected by account ownership and database row-level security.'}
            </span>
          </div>

          <div className="flex items-start gap-2 text-[11px] text-[#8F99AA]">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8F99AA]" aria-hidden="true" />
            <span>
              {isDemoMode
                ? 'Demo preview mode is separated from real saved projects.'
                : 'Only client-visible milestones, published updates, and project notes are shown here.'}
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};
