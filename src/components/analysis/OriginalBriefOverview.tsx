import React, { useState } from 'react';
import { ChevronDown, ChevronUp, FileText } from 'lucide-react';
import { OriginalBriefOverviewData } from '../../types/briefAnalysis';

interface OriginalBriefOverviewProps {
  brief: OriginalBriefOverviewData;
  isFromSessionSubmission: boolean;
  isDatabaseRecord?: boolean;
}

export const OriginalBriefOverview: React.FC<OriginalBriefOverviewProps> = ({
  brief,
  isFromSessionSubmission,
  isDatabaseRecord = false,
}) => {
  const [expanded, setExpanded] = useState(false);

  const sourceLabel = isDatabaseRecord
    ? 'Saved Client Brief'
    : isFromSessionSubmission
      ? 'Session Intake'
      : 'Sample Client Brief';

  return (
    <section
      aria-labelledby="original-brief-heading"
      className="rounded-2xl border border-[#E8D5B5]/16 bg-[#0B1122] p-6 sm:p-8"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#D4AF6A]">
            Source Document · {sourceLabel}
          </p>
          <h2
            id="original-brief-heading"
            className="font-display mt-1.5 text-xl font-medium text-[#F8F3EA]"
          >
            Original Client Brief
          </h2>
        </div>

        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((prev) => !prev)}
          className="inline-flex min-h-[42px] w-fit items-center gap-2 rounded-xl border border-white/12 px-4 text-xs font-medium text-[#D6DFEE] transition-colors hover:border-[#D4AF6A]/45 hover:text-[#F8F3EA] focus-visible:outline-2 focus-visible:outline-[#D4AF6A] cursor-pointer"
        >
          <span>{expanded ? 'Collapse full brief' : 'Expand full brief'}</span>
          {expanded ? (
            <ChevronUp className="h-4 w-4 text-[#D4AF6A]" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4 text-[#D4AF6A]" aria-hidden="true" />
          )}
        </button>
      </div>

      {isFromSessionSubmission && !isDatabaseRecord && (
        <p className="mt-4 rounded-xl border border-white/[0.08] bg-[#070B16]/70 px-4 py-2.5 text-xs text-[#A8B4CA]">
          Displaying your in-session intake brief. Because no live AI service is connected in this demo, the analysis sections below use static sample preview content.
        </p>
      )}

      {/* Compact Core Overview */}
      <dl className="mt-6 grid grid-cols-1 gap-x-8 gap-y-5 border-t border-white/[0.07] pt-6 md:grid-cols-2">
        <div>
          <dt className="text-xs text-[#7F8CA6]">Business Name</dt>
          <dd className="mt-1 text-sm font-medium text-[#F8F3EA]">{brief.businessName}</dd>
        </div>

        <div>
          <dt className="text-xs text-[#7F8CA6]">Project Type</dt>
          <dd className="mt-1 text-sm font-medium text-[#F8F3EA]">{brief.projectTypeLabel}</dd>
        </div>

        <div className="md:col-span-2">
          <dt className="text-xs text-[#7F8CA6]">Business Description</dt>
          <dd className="mt-1 text-sm leading-relaxed text-[#C6D1E4]">{brief.businessDescription}</dd>
        </div>

        <div className="md:col-span-2">
          <dt className="text-xs text-[#7F8CA6]">Project Objectives</dt>
          <dd className="mt-1 text-sm leading-relaxed text-[#C6D1E4]">{brief.objectives}</dd>
        </div>

        <div>
          <dt className="text-xs text-[#7F8CA6]">Selected Features</dt>
          <dd className="mt-1.5 text-sm text-[#E9E2D4]">
            {brief.selectedFeatures.length > 0 ? (
              <ul className="flex flex-wrap gap-1.5">
                {brief.selectedFeatures.map((feat) => (
                  <li
                    key={feat}
                    className="rounded-md border border-white/10 bg-[#070B16]/70 px-2.5 py-1 text-xs text-[#D6DFEE]"
                  >
                    {feat}
                  </li>
                ))}
              </ul>
            ) : (
              <span className="text-xs text-[#7F8CA6]">Custom capabilities specified</span>
            )}
          </dd>
        </div>

        <div>
          <dt className="text-xs text-[#7F8CA6]">Integrations</dt>
          <dd className="mt-1 text-sm leading-relaxed text-[#C6D1E4]">
            {brief.integrations || 'None specified'}
          </dd>
        </div>

        <div>
          <dt className="text-xs text-[#7F8CA6]">Indicative Budget Preference</dt>
          <dd className="mt-1 text-sm text-[#E9E2D4]">{brief.budgetRange || 'Not specified'}</dd>
        </div>

        <div>
          <dt className="text-xs text-[#7F8CA6]">Preferred Deadline</dt>
          <dd className="mt-1 text-sm text-[#E9E2D4]">{brief.preferredDeadline}</dd>
        </div>
      </dl>

      {/* Expandable Full Original Brief */}
      {expanded && (
        <dl className="mt-6 grid grid-cols-1 gap-x-8 gap-y-5 border-t border-white/[0.07] pt-6 md:grid-cols-2">
          <div>
            <dt className="text-xs text-[#7F8CA6]">Industry</dt>
            <dd className="mt-1 text-sm text-[#E9E2D4]">{brief.industry}</dd>
          </div>

          <div>
            <dt className="text-xs text-[#7F8CA6]">Target Audience</dt>
            <dd className="mt-1 text-sm leading-relaxed text-[#C6D1E4]">{brief.targetAudience}</dd>
          </div>

          <div className="md:col-span-2">
            <dt className="text-xs text-[#7F8CA6]">What the Client Wants to Build</dt>
            <dd className="mt-1 text-sm leading-relaxed text-[#C6D1E4]">{brief.whatToBuild}</dd>
          </div>

          <div className="md:col-span-2">
            <dt className="text-xs text-[#7F8CA6]">Problem to Solve</dt>
            <dd className="mt-1 text-sm leading-relaxed text-[#C6D1E4]">{brief.problemToSolve}</dd>
          </div>

          {brief.otherFeatures && (
            <div className="md:col-span-2">
              <dt className="text-xs text-[#7F8CA6]">Additional Feature Notes</dt>
              <dd className="mt-1 text-sm leading-relaxed text-[#C6D1E4]">{brief.otherFeatures}</dd>
            </div>
          )}

          {brief.technicalRequirements && (
            <div className="md:col-span-2">
              <dt className="text-xs text-[#7F8CA6]">Technical Requirements</dt>
              <dd className="mt-1 text-sm leading-relaxed text-[#C6D1E4]">
                {brief.technicalRequirements}
              </dd>
            </div>
          )}

          {brief.timelineNotes && (
            <div className="md:col-span-2">
              <dt className="text-xs text-[#7F8CA6]">Timeline Notes</dt>
              <dd className="mt-1 text-sm leading-relaxed text-[#C6D1E4]">{brief.timelineNotes}</dd>
            </div>
          )}

          <div className="md:col-span-2">
            <dt className="text-xs text-[#7F8CA6]">Reference Attachments</dt>
            <dd className="mt-2">
              {brief.referenceFileNames.length > 0 ? (
                <ul className="flex flex-wrap gap-2">
                  {brief.referenceFileNames.map((fileName) => (
                    <li
                      key={fileName}
                      className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-[#070B16]/70 px-3 py-1.5 text-xs text-[#D6DFEE]"
                    >
                      <FileText className="h-3.5 w-3.5 text-[#D4AF6A]" aria-hidden="true" />
                      <span>{fileName}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <span className="text-xs text-[#7F8CA6]">No reference files attached</span>
              )}
            </dd>
          </div>
        </dl>
      )}
    </section>
  );
};
