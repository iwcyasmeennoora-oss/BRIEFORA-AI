import React from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Loader2,
  Pencil,
  Sparkles,
  X,
} from 'lucide-react';
import { Logo } from '../Logo';
import { AnalysisReviewStatus } from '../../types/briefAnalysis';

interface BriefAnalysisHeaderProps {
  reference: string;
  projectTypeLabel: string;
  analysisStatus: AnalysisReviewStatus | 'Not Generated';
  sourceVersion: string;
  isEditing: boolean;
  hasUnsavedChanges: boolean;
  isDemoMode?: boolean;
  isDemoApproved?: boolean;
  analysisVersion?: number | null;
  hasAnalysis?: boolean;
  canEdit?: boolean;
  isSaving?: boolean;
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
  isDemoMode = true,
  isDemoApproved = false,
  analysisVersion = null,
  hasAnalysis = true,
  canEdit = true,
  isSaving = false,
  onStartEdit,
  onSaveChanges,
  onCancelEdit,
  onBack,
  onNavigate,
}) => {
  const isApproved = isDemoApproved || analysisStatus === 'Approved';
  const isSuperseded = analysisStatus === 'Superseded';
  const displayStatus = isDemoMode && isDemoApproved ? 'Demo approval completed' : analysisStatus;

  const statusColor = isApproved
    ? 'text-emerald-200'
    : isSuperseded
      ? 'text-[#8F99AA]'
      : analysisStatus === 'In Review'
        ? 'text-[#D4AF6A]'
        : 'text-amber-200';

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#070B16]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 min-w-0">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="rounded-md py-1"
              aria-label="Briefora AI Home"
            >
              <Logo />
            </a>

            <span className="hidden truncate border-l border-white/[0.08] pl-4 text-[12.5px] text-[#94A3B8] sm:inline-block">
              {isDemoMode
                ? 'Demo preview · Sample data (not saved to database)'
                : 'Live AI Brief Analysis · Connected to workspace database'}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!isDemoMode && (
              <button
                type="button"
                onClick={() => onNavigate('/app/brief-analysis')}
                className="hidden h-9 items-center rounded-md border border-white/[0.14] bg-[#0B1122] px-3.5 text-[13px] font-medium text-[#F8F9FA] transition-colors hover:bg-white/[0.06] sm:inline-flex whitespace-nowrap cursor-pointer"
              >
                All Requests
              </button>
            )}

            <button
              type="button"
              onClick={onBack}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-white/[0.14] bg-[#0B1122] px-3.5 text-[13px] font-medium text-[#F8F9FA] transition-colors hover:bg-white/[0.06] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back</span>
            </button>
          </div>
        </div>
      </header>

      <section className="mx-auto w-full max-w-6xl px-4 pt-8 sm:px-6 sm:pt-10 lg:px-8">
        <div
          role="note"
          className="mb-7 flex flex-col gap-2 rounded-lg border border-white/[0.08] bg-white/[0.04] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5"
        >
          <div className="flex items-center gap-2.5">
            <Sparkles className="h-4 w-4 shrink-0 text-[#D4AF6A]" aria-hidden="true" />
            <p className="text-[13px] font-medium text-[#F8F9FA]">
              {isDemoMode
                ? 'Sample / Demo AI Analysis — browser session preview only'
                : hasAnalysis
                  ? `AI-generated scope draft · Saved version v${analysisVersion ?? 1}`
                  : 'Saved client request loaded · Ready for AI brief analysis'}
            </p>
          </div>
          <p className="text-[12.5px] text-[#94A3B8]">
            {isDemoMode ? (
              <button
                type="button"
                onClick={() => onNavigate('/app/brief-analysis')}
                className="font-medium text-[#D4AF6A] underline underline-offset-4 hover:text-[#E0BF7E] cursor-pointer"
              >
                Switch to Saved Client Requests
              </button>
            ) : isSuperseded ? (
              'Historical version (Superseded · Read-only)'
            ) : (
              'Persisted in Supabase · Server-side Gemini analysis'
            )}
          </p>
        </div>

        <div className="flex flex-col gap-5 border-b border-white/[0.08] pb-7 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[12.5px] font-medium text-[#94A3B8]">Scope &amp; Architecture Review</p>
            <h1 className="mt-1.5 font-editorial text-[28px] font-semibold leading-tight tracking-[-0.025em] text-[#F8F9FA] sm:text-[34px]">
              AI Brief Analyst
            </h1>
          </div>

          {hasAnalysis && canEdit && (
            <div className="flex flex-wrap items-center gap-2.5">
              {isEditing ? (
                <>
                  {hasUnsavedChanges && (
                    <span
                      role="status"
                      className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-amber-200 mr-1"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Unsaved changes</span>
                    </span>
                  )}

                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={onCancelEdit}
                    className="inline-flex h-10 items-center justify-center gap-1.5 rounded-md border border-white/[0.14] bg-[#0B1122] px-4 text-[13px] font-medium text-[#F8F9FA] transition-colors hover:bg-white/[0.06] disabled:opacity-50 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Cancel</span>
                  </button>

                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={onSaveChanges}
                    className="inline-flex h-10 items-center justify-center gap-1.5 rounded-md bg-[#D4AF6A] px-4 text-[13px] font-medium text-[#070B16] transition-colors hover:bg-[#E0BF7E] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
                  >
                    {isSaving ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <Check className="h-3.5 w-3.5 stroke-[2.25]" aria-hidden="true" />
                    )}
                    <span>{isSaving ? 'Saving…' : 'Save Changes'}</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={onStartEdit}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-white/[0.14] bg-[#0B1122] px-4 text-[13px] font-medium text-[#F8F9FA] transition-colors hover:border-[#D4AF6A]/45 hover:bg-white/[0.06] cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5 text-[#D4AF6A]" aria-hidden="true" />
                  <span>Edit Analysis</span>
                </button>
              )}
            </div>
          )}
        </div>

        <dl className="grid grid-cols-1 gap-5 border-b border-white/[0.08] py-5 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="text-[12px] text-[#8F99AA]">Reference ID</dt>
            <dd className="mt-1 font-mono text-[13.5px] font-medium text-[#F8F9FA]">{reference}</dd>
          </div>

          <div>
            <dt className="text-[12px] text-[#8F99AA]">Project Type</dt>
            <dd className="mt-1 text-[14px] font-medium text-[#F8F9FA]">{projectTypeLabel}</dd>
          </div>

          <div>
            <dt className="text-[12px] text-[#8F99AA]">Analysis Status</dt>
            <dd className={`mt-1 inline-flex items-center gap-1.5 text-[14px] font-medium ${statusColor}`}>
              {isApproved && <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
              <span>{displayStatus}</span>
            </dd>
          </div>

          <div>
            <dt className="text-[12px] text-[#8F99AA]">
              {!isDemoMode && analysisVersion ? 'Analysis Version' : 'Source Brief Version'}
            </dt>
            <dd className="mt-1 text-[14px] text-[#CBD5E1] tabular-nums">
              {!isDemoMode && analysisVersion
                ? `v${analysisVersion} (${sourceVersion})`
                : sourceVersion}
            </dd>
          </div>
        </dl>
      </section>
    </>
  );
};
