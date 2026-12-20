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
    <div className="flex min-h-screen flex-col bg-[#070B16] text-[#F8F9FA]">
      <header className="border-b border-white/[0.08] bg-[#070B16]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="rounded-md py-1"
            aria-label="Return to Briefora AI Home"
          >
            <Logo />
          </a>

          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-white/[0.14] bg-[#0B1122] px-3.5 text-[13px] font-medium text-[#F8F9FA] transition-colors hover:bg-white/[0.06] cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Home</span>
          </button>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-16 sm:px-6">
        <div className="w-full max-w-xl rounded-xl border border-white/[0.08] bg-[#0B1122] p-7 sm:p-10">
          <div className="flex h-10 w-10 items-center justify-center rounded-md border border-[#D4AF6A]/30 bg-[#D4AF6A]/10 text-[#D4AF6A]">
            {isStartProject ? (
              <FileCheck2 className="h-4.5 w-4.5" aria-hidden="true" />
            ) : (
              <Lock className="h-4.5 w-4.5" aria-hidden="true" />
            )}
          </div>

          <h1 className="mt-5 font-editorial text-[26px] font-semibold tracking-[-0.025em] text-[#F8F9FA]">
            {isStartProject ? 'Project Intake & Onboarding' : 'Agency Workspace Sign In'}
          </h1>

          <p className="mt-2.5 text-[14.5px] leading-relaxed text-[#94A3B8]">
            {isStartProject
              ? 'Entry point for submitting a new client project brief and launching an AI-structured workspace.'
              : 'Sign in to access your agency workspace or client project portal.'}
          </p>

          {isStartProject && selectedPlan && (
            <div className="mt-5 rounded-md border border-white/[0.08] bg-[#070B16] px-4 py-3 text-[13px] text-[#CBD5E1]">
              Selected workspace edition:{' '}
              <span className="font-semibold capitalize text-[#F8F9FA]">{selectedPlan}</span>
            </div>
          )}

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-md bg-[#D4AF6A] px-5 text-[13.5px] font-medium text-[#070B16] hover:bg-[#E0BF7E] cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Return Home</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate(isStartProject ? '/login' : '/start-project')}
              className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-md border border-white/[0.14] bg-[#0B1122] px-5 text-[13.5px] font-medium text-[#F8F9FA] hover:bg-white/[0.06] cursor-pointer"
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
