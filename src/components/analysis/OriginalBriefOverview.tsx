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
      className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-6 sm:p-8"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[12px] font-medium text-[#94A3B8]">
            Source Document · {sourceLabel}
          </p>
          <h2
            id="original-brief-heading"
            className="mt-1 font-editorial text-[19px] font-semibold tracking-[-0.015em] text-[#F8F9FA]"
          >
            Original Client Brief
          </h2>
        </div>

        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((prev) => !prev)}
          className="inline-flex h-9 w-fit items-center gap-1.5 rounded-md border border-white/[0.14] bg-[#0B1122] px-3.5 text-[13px] font-medium text-[#F8F9FA] transition-colors hover:bg-white/[0.06] cursor-pointer"
        >
          <span>{expanded ? 'Collapse full brief' : 'Expand full brief'}</span>
          {expanded ? (
            <ChevronUp className="h-4 w-4 text-[#94A3B8]" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4 text-[#94A3B8]" aria-hidden="true" />
          )}
        </button>
      </div>

      {isFromSessionSubmission && !isDatabaseRecord && (
        <p className="mt-4 rounded-md border border-white/[0.08] bg-[#070B16] px-4 py-2.5 text-[12.5px] text-[#94A3B8]">
          Displaying your in-session intake brief. Because no live AI service is connected in this
          demo, the analysis sections below use static sample preview content.
        </p>
      )}

      <dl className="mt-6 grid grid-cols-1 gap-x-8 gap-y-5 border-t border-white/[0.08] pt-6 md:grid-cols-2">
        <div>
          <dt className="text-[12px] text-[#8F99AA]">Business Name</dt>
          <dd className="mt-1 text-[14px] font-medium text-[#F8F9FA]">{brief.businessName}</dd>
        </div>

        <div>
          <dt className="text-[12px] text-[#8F99AA]">Project Type</dt>
          <dd className="mt-1 text-[14px] font-medium text-[#F8F9FA]">{brief.projectTypeLabel}</dd>
        </div>

        <div className="md:col-span-2">
          <dt className="text-[12px] text-[#8F99AA]">Business Description</dt>
          <dd className="mt-1 text-[14px] leading-relaxed text-[#CBD5E1]">{brief.businessDescription}</dd>
        </div>

        <div className="md:col-span-2">
          <dt className="text-[12px] text-[#8F99AA]">Project Objectives</dt>
          <dd className="mt-1 text-[14px] leading-relaxed text-[#CBD5E1]">{brief.objectives}</dd>
        </div>

        <div>
          <dt className="text-[12px] text-[#8F99AA]">Selected Features</dt>
          <dd className="mt-1 text-[14px] leading-relaxed text-[#F8F9FA]">
            {brief.selectedFeatures.length > 0 ? (
              brief.selectedFeatures.join(' · ')
            ) : (
              <span className="text-[13px] text-[#8F99AA]">Custom capabilities specified</span>
            )}
          </dd>
        </div>

        <div>
          <dt className="text-[12px] text-[#8F99AA]">Integrations</dt>
          <dd className="mt-1 text-[14px] leading-relaxed text-[#CBD5E1]">
            {brief.integrations || 'None specified'}
          </dd>
        </div>

        <div>
          <dt className="text-[12px] text-[#8F99AA]">Indicative Budget Preference</dt>
          <dd className="mt-1 text-[14px] text-[#F8F9FA] tabular-nums">
            {brief.budgetRange || 'Not specified'}
          </dd>
        </div>

        <div>
          <dt className="text-[12px] text-[#8F99AA]">Preferred Deadline</dt>
          <dd className="mt-1 text-[14px] text-[#F8F9FA]">{brief.preferredDeadline}</dd>
        </div>
      </dl>

      {expanded && (
        <dl className="mt-6 grid grid-cols-1 gap-x-8 gap-y-5 border-t border-white/[0.08] pt-6 md:grid-cols-2">
          <div>
            <dt className="text-[12px] text-[#8F99AA]">Industry</dt>
            <dd className="mt-1 text-[14px] text-[#F8F9FA]">{brief.industry}</dd>
          </div>

          <div>
            <dt className="text-[12px] text-[#8F99AA]">Target Audience</dt>
            <dd className="mt-1 text-[14px] leading-relaxed text-[#CBD5E1]">{brief.targetAudience}</dd>
          </div>

          <div className="md:col-span-2">
            <dt className="text-[12px] text-[#8F99AA]">What the Client Wants to Build</dt>
            <dd className="mt-1 text-[14px] leading-relaxed text-[#CBD5E1]">{brief.whatToBuild}</dd>
          </div>

          <div className="md:col-span-2">
            <dt className="text-[12px] text-[#8F99AA]">Problem to Solve</dt>
            <dd className="mt-1 text-[14px] leading-relaxed text-[#CBD5E1]">{brief.problemToSolve}</dd>
          </div>

          {brief.otherFeatures && (
            <div className="md:col-span-2">
              <dt className="text-[12px] text-[#8F99AA]">Additional Feature Notes</dt>
              <dd className="mt-1 text-[14px] leading-relaxed text-[#CBD5E1]">{brief.otherFeatures}</dd>
            </div>
          )}

          {brief.technicalRequirements && (
            <div className="md:col-span-2">
              <dt className="text-[12px] text-[#8F99AA]">Technical Requirements</dt>
              <dd className="mt-1 text-[14px] leading-relaxed text-[#CBD5E1]">
                {brief.technicalRequirements}
              </dd>
            </div>
          )}

          {brief.timelineNotes && (
            <div className="md:col-span-2">
              <dt className="text-[12px] text-[#8F99AA]">Timeline Notes</dt>
              <dd className="mt-1 text-[14px] leading-relaxed text-[#CBD5E1]">{brief.timelineNotes}</dd>
            </div>
          )}

          <div className="md:col-span-2">
            <dt className="text-[12px] text-[#8F99AA]">Reference Attachments</dt>
            <dd className="mt-2">
              {brief.referenceFileNames.length > 0 ? (
                <ul className="space-y-1.5">
                  {brief.referenceFileNames.map((fileName) => (
                    <li
                      key={fileName}
                      className="inline-flex mr-4 items-center gap-1.5 text-[13px] text-[#F8F9FA]"
                    >
                      <FileText className="h-3.5 w-3.5 text-[#D4AF6A]" aria-hidden="true" />
                      <span>{fileName}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <span className="text-[13px] text-[#8F99AA]">No reference files attached</span>
              )}
            </dd>
          </div>
        </dl>
      )}
    </section>
  );
};
