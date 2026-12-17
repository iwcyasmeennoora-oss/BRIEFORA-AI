import React from 'react';
import { ArrowLeft, Info, LogOut, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Logo } from '../Logo';

interface ClientPortalLayoutProps {
  showBackToProjects?: boolean;
  onNavigate: (path: string) => void;
  children: React.ReactNode;
}

export const ClientPortalLayout: React.FC<ClientPortalLayoutProps> = ({
  showBackToProjects = false,
  onNavigate,
  children,
}) => {
  const { user, profile, signOut } = useAuth();
  const displayName =
    profile?.full_name?.trim() || user?.email || 'Client Portal';

  return (
    <div className="relative flex min-h-screen flex-col bg-[#070B16] text-[#F4EFE6]">
      {/* Subtle ambient champagne radiance */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 h-[420px] w-[780px] rounded-full bg-[#D4AF6A]/[0.045] blur-[150px]"
      />

      {/* Minimal Client Header */}
      <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#070B16]/95 backdrop-blur-md">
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

            <span className="hidden border-l border-white/10 pl-4 text-xs tracking-wide text-[#94A3BD] sm:inline-block">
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
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/12 px-3.5 text-xs font-medium text-[#EADBC2] transition-colors hover:border-[#D4AF6A]/45 hover:text-[#F8F3EA] whitespace-nowrap"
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
              className="inline-flex min-h-[40px] items-center rounded-lg border border-white/10 px-3.5 text-xs font-medium text-[#A8B4CA] transition-colors hover:border-white/25 hover:text-[#F8F3EA] whitespace-nowrap"
            >
              Homepage
            </a>

            <button
              type="button"
              onClick={async () => {
                await signOut();
                onNavigate('/login');
              }}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/10 px-3 text-xs font-medium text-[#EADBC2] transition-colors hover:border-[#D4AF6A]/45 hover:text-[#F8F3EA] whitespace-nowrap cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5 text-[#D4AF6A]" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        {children}
      </main>

      {/* Explicit Demo & Client-Safe Notice Footer */}
      <footer className="relative z-10 border-t border-white/[0.06] bg-[#070B16]/85">
        <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-6 text-xs text-[#7F8CA6] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex items-start gap-2">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D4AF6A]" aria-hidden="true" />
            <span>
              Demo Client Portal · Updates, answers, and comments stay in temporary session state
              only and are not permanently stored.
            </span>
          </div>

          <div className="flex items-start gap-2 text-[11px] text-[#6E7C98]">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8E9BB3]" aria-hidden="true" />
            <span>
              Client-safe filtering is demonstrated in the UI; backend authorization enforces real
              access boundaries.
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};
