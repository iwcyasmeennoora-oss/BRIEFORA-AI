import React from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Pencil,
  Sparkles,
  X,
} from 'lucide-react';
import { Logo } from '../Logo';
import { AnalysisReviewStatus } from '../../types/briefAnalysis';

interface BriefAnalysisHeaderProps {
  reference: string;
  projectTypeLabel: string;
  analysisStatus: AnalysisReviewStatus;
  sourceVersion: string;
  isEditing: boolean;
  hasUnsavedChanges: boolean;
  onStartEdit: () => void;
  onSaveChanges: () => void;
  onCancelEdit: () => void;
  onBack: () => void;
  onNavigate: (path: string) => void;
}

export const BriefAnalysisHeader: React.FC<BriefAnalysisHeaderProps> = ({
  reference,
  projectTypeLabel,
  analysisStatus,
  sourceVersion,
  isEditing,
  hasUnsavedChanges,
  onStartEdit,
  onSaveChanges,
  onCancelEdit,
  onBack,
  onNavigate,
}) => {
  const isApproved = analysisStatus === 'Demo approval completed';

  return (
    <>
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#070B16]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="rounded-md py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AF6A]"
              aria-label="BRIEFORA AI Home"
            >
              <Logo />
            </a>

            <span className="hidden border-l border-white/10 pl-4 text-xs tracking-wide text-[#94A3BD] sm:inline-block">
              Demo preview · Not connected to a live AI service
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-white/10 px-3.5 text-xs font-medium text-[#D6DFEE] transition-colors hover:border-[#D4AF6A]/45 hover:text-[#F8F3EA] focus-visible:outline-2 focus-visible:outline-[#D4AF6A] whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back</span>
            </button>
          </div>
        </div>
      </header>

      {/* Editorial Workspace Header */}
      <section className="mx-auto w-full max-w-6xl px-4 pt-8 sm:px-6 sm:pt-11 lg:px-8">
        {/* Draft Review Banner */}
        <div
          role="note"
          className="mb-7 flex flex-col gap-2 rounded-xl border border-[#D4AF6A]/35 bg-[#0F172D]/85 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5"
        >
          <div className="flex items-center gap-3">
            <Sparkles className="h-4 w-4 shrink-0 text-[#D4AF6A]" aria-hidden="true" />
            <p className="text-xs font-medium tracking-wide text-[#F8F3EA] sm:text-sm">
              AI-generated draft — review required
            </p>
          </div>
          <p className="text-xs text-[#A8B4CA]">
            Demo preview · Not connected to a live AI service
          </p>
        </div>

        {/* Title Row + Edit Mode Controls */}
        <div className="flex flex-col gap-6 border-b border-white/[0.08] pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#D4AF6A]">
              Scope &amp; Architecture Review
            </p>
            <h1 className="font-editorial mt-2 text-3xl font-normal tracking-[-0.02em] text-[#F8F3EA] sm:text-4xl lg:text-[42px]">
              AI Brief Analyst
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {isEditing ? (
              <>
                {hasUnsavedChanges && (
                  <span
                    role="status"
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-amber-400/35 bg-amber-400/10 px-3 text-xs font-medium text-amber-200"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Unsaved changes</span>
                  </span>
                )}

                <button
                  type="button"
                  onClick={onCancelEdit}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/14 px-4 text-xs font-medium text-[#D6DFEE] transition-colors hover:border-white/30 hover:text-[#F8F3EA] focus-visible:outline-2 focus-visible:outline-[#D4AF6A]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Cancel</span>
                </button>

                <button
                  type="button"
                  onClick={onSaveChanges}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#D4AF6A] px-5 text-xs font-semibold text-[#070B16] transition-colors hover:bg-[#DFC79F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF6A]"
                >
                  <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
                  <span>Save Changes</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onStartEdit}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#D4AF6A]/45 bg-[#0F172D] px-5 text-xs font-medium text-[#F8F3EA] transition-colors hover:border-[#D4AF6A] hover:bg-[#141F3A] focus-visible:outline-2 focus-visible:outline-[#D4AF6A]"
              >
                <Pencil className="h-3.5 w-3.5 text-[#D4AF6A]" aria-hidden="true" />
                <span>Edit Analysis</span>
              </button>
            )}
          </div>
        </div>

        {/* Metadata Strip */}
        <dl className="grid grid-cols-1 gap-5 border-b border-white/[0.08] py-5 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="text-xs text-[#7F8CA6]">Reference ID</dt>
            <dd className="mt-1 font-mono text-sm font-medium text-[#F8F3EA]">{reference}</dd>
          </div>

          <div>
            <dt className="text-xs text-[#7F8CA6]">Project Type</dt>
            <dd className="mt-1 text-sm font-medium text-[#F8F3EA]">{projectTypeLabel}</dd>
          </div>

          <div>
            <dt className="text-xs text-[#7F8CA6]">Analysis Status</dt>
            <dd className="mt-1">
              <span
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-xs font-medium ${
                  isApproved
                    ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-200'
                    : 'border-[#D4AF6A]/40 bg-[#D4AF6A]/10 text-[#EADBC2]'
                }`}
              >
                {isApproved && <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
                <span>{analysisStatus}</span>
              </span>
            </dd>
          </div>

          <div>
            <dt className="text-xs text-[#7F8CA6]">Source Brief Version</dt>
            <dd className="mt-1 text-sm text-[#D6DFEE]">{sourceVersion}</dd>
          </div>
        </dl>
      </section>
    </>
  );
};
