import React from 'react';
import { ArrowLeft, ArrowRight, FileCheck2, Lock } from 'lucide-react';
import { Logo } from './Logo';

interface PlaceholderRouteViewProps {
  route: 'start-project' | 'login';
  selectedPlan?: string | null;
  onNavigate: (path: string) => void;
}

export const PlaceholderRouteView: React.FC<PlaceholderRouteViewProps> = ({
  route,
  selectedPlan,
  onNavigate,
}) => {
  const isStartProject = route === 'start-project';

  return (
    <div className="flex min-h-screen flex-col bg-[#070B16] text-[#F4EFE6]">
      {/* Minimal Header */}
      <header className="border-b border-white/[0.07] bg-[#070B16]/90">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="rounded-md py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AF6A]"
            aria-label="Return to BRIEFORA AI Home"
          >
            <Logo />
          </a>

          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/10 px-4 text-xs font-medium text-[#D6DFEE] transition-colors hover:border-[#D4AF6A]/40 hover:text-[#F8F3EA] focus-visible:outline-2 focus-visible:outline-[#D4AF6A] cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Home</span>
          </button>
        </div>
      </header>

      {/* Route Placeholder Content */}
      <main className="flex flex-1 items-center justify-center px-4 py-16 sm:px-6">
        <div className="w-full max-w-xl rounded-2xl border border-[#E8D5B5]/18 bg-[#0B1122] p-7 shadow-[0_24px_70px_-24px_rgba(0,0,0,0.85)] sm:p-10">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#D4AF6A]/35 bg-[#D4AF6A]/10 text-[#EADBC2]">
            {isStartProject ? (
              <FileCheck2 className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Lock className="h-5 w-5" aria-hidden="true" />
            )}
          </div>

          <p className="mt-5 text-xs font-medium tracking-[0.14em] text-[#D4AF6A] uppercase">
            {isStartProject ? 'Route: /start-project' : 'Route: /login'}
          </p>

          <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#F8F3EA] sm:text-3xl">
            {isStartProject ? 'Project Intake & Onboarding' : 'Agency Workspace Sign In'}
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-[#A8B4CA] sm:text-base">
            {isStartProject
              ? 'This route is reserved as the entry point for submitting a new client project brief and launching an AI-structured workspace.'
              : 'This route is reserved for agency team and client portal authentication.'}
          </p>

          {isStartProject && selectedPlan && (
            <div className="mt-5 rounded-xl border border-[#D4AF6A]/25 bg-[#080E1F] px-4 py-3 text-xs text-[#EADBC2]">
              Selected workspace tier from landing page:{' '}
              <span className="font-semibold capitalize text-[#F8F3EA]">{selectedPlan}</span>
            </div>
          )}

          <div className="mt-6 rounded-xl border border-white/[0.07] bg-[#080D1B] p-4 text-xs leading-relaxed text-[#8E9BB3]">
            Phase 1 includes the public landing page and navigation routes only. Authentication,
            brief submission, and workspace modules are scheduled for upcoming phases.
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-[#D4AF6A] px-5 text-sm font-semibold text-[#070B16] transition-colors hover:bg-[#E2BF7D] focus-visible:outline-2 focus-visible:outline-[#F8F3EA] cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Return to Landing Page</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate(isStartProject ? '/login' : '/start-project')}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg border border-[#E8D5B5]/25 px-5 text-sm font-medium text-[#F4EFE6] transition-colors hover:border-[#D4AF6A]/45 hover:bg-white/[0.04] focus-visible:outline-2 focus-visible:outline-[#D4AF6A] cursor-pointer"
            >
              <span>{isStartProject ? 'Go to Sign In' : 'Start Your Project'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};
