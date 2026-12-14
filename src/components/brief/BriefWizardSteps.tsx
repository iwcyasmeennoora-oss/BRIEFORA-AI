import React, { useRef, useState } from 'react';
import {
  Check,
  Compass,
  FileText,
  Globe,
  Image as ImageIcon,
  LayoutGrid,
  Pencil,
  Plug,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import {
  BUDGET_RANGES,
  BriefFormData,
  DEADLINE_OPTIONS,
  FEATURE_OPTIONS,
  PROJECT_TYPES,
  ProjectTypeId,
  SelectedBriefFile,
} from '../../types/briefWizard';
import {
  StepFieldErrors,
  formatFileSize,
  getProjectTypeLabel,
  validateReferenceFile,
} from '../../utils/briefValidation';

const PROJECT_TYPE_ICONS: Record<ProjectTypeId, React.ComponentType<{ className?: string }>> = {
  website: Globe,
  'web-app-saas': LayoutGrid,
  'mobile-app': Smartphone,
  'ai-automation': Sparkles,
  ecommerce: ShoppingBag,
  'api-integration': Plug,
  other: Compass,
};

const inputBaseClass =
  'w-full rounded-xl border bg-[#070B16]/85 px-4 py-3 text-sm text-[#F8F3EA] placeholder:text-[#66748F] transition-colors focus:outline-none focus:ring-1';

const getInputBorderClass = (hasError: boolean) =>
  hasError
    ? 'border-rose-400/70 focus:border-rose-400 focus:ring-rose-400/30'
    : 'border-white/12 focus:border-[#D4AF6A]/65 focus:ring-[#D4AF6A]/30';

interface StepProps {
  data: BriefFormData;
  errors: StepFieldErrors;
  onChange: <K extends keyof BriefFormData>(field: K, value: BriefFormData[K]) => void;
}

/* ============================================================================
   STEP 1 — SELECT PROJECT TYPE
   ============================================================================ */
export const StepProjectType: React.FC<StepProps> = ({ data, errors, onChange }) => {
  return (
    <div>
      <div
        role="radiogroup"
        aria-label="Project type"
        className="grid grid-cols-1 gap-3.5 sm:grid-cols-2"
      >
        {PROJECT_TYPES.map((option) => {
          const Icon = PROJECT_TYPE_ICONS[option.id];
          const isSelected = data.projectType === option.id;

          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onChange('projectType', option.id)}
              className={`group flex min-h-[96px] items-start gap-4 rounded-xl border p-4 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF6A] ${
                isSelected
                  ? 'border-[#D4AF6A]/75 bg-[#121C35] shadow-[0_12px_30px_-18px_rgba(212,175,106,0.45)]'
                  : 'border-white/[0.09] bg-[#070B16]/60 hover:border-[#E8D5B5]/30 hover:bg-[#0F172D]/70'
              }`}
            >
              <div
                className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                  isSelected
                    ? 'border-[#D4AF6A]/60 bg-[#D4AF6A]/15 text-[#D4AF6A]'
                    : 'border-white/10 bg-white/[0.03] text-[#A8B4CA] group-hover:text-[#F8F3EA]'
                }`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-[15px] font-medium text-[#F8F3EA]">
                    {option.label}
                  </span>
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                      isSelected
                        ? 'border-[#D4AF6A] bg-[#D4AF6A] text-[#070B16]'
                        : 'border-white/20 bg-transparent'
                    }`}
                    aria-hidden="true"
                  >
                    {isSelected && <Check className="h-3 w-3 stroke-[2.5]" />}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#94A3BD]">{option.description}</p>
              </div>
            </button>
          );
        })}
      </div>

      {errors.projectType && (
        <p role="alert" className="mt-4 text-xs text-rose-300">
          {errors.projectType}
        </p>
      )}
    </div>
  );
};

/* ============================================================================
   STEP 2 — BUSINESS INFORMATION
   ============================================================================ */
export const StepBusinessInfo: React.FC<StepProps> = ({ data, errors, onChange }) => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <label
            htmlFor="brief-business-name"
            className="mb-2 block text-xs font-medium tracking-wide text-[#E5DEC9]"
          >
            Business or organisation name <span className="text-[#D4AF6A]">*</span>
          </label>
          <input
            id="brief-business-name"
            type="text"
            value={data.businessName}
            onChange={(e) => onChange('businessName', e.target.value)}
            placeholder="e.g. Northbridge Advisory Group"
            aria-invalid={Boolean(errors.businessName)}
            className={`${inputBaseClass} min-h-[46px] ${getInputBorderClass(Boolean(errors.businessName))}`}
          />
          {errors.businessName && (
            <p role="alert" className="mt-1.5 text-xs text-rose-300">
              {errors.businessName}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="brief-industry"
            className="mb-2 block text-xs font-medium tracking-wide text-[#E5DEC9]"
          >
            Industry <span className="text-[#D4AF6A]">*</span>
          </label>
          <input
            id="brief-industry"
            type="text"
            value={data.industry}
            onChange={(e) => onChange('industry', e.target.value)}
            placeholder="e.g. Financial Services, Healthcare, B2B SaaS"
            aria-invalid={Boolean(errors.industry)}
            className={`${inputBaseClass} min-h-[46px] ${getInputBorderClass(Boolean(errors.industry))}`}
          />
          {errors.industry && (
            <p role="alert" className="mt-1.5 text-xs text-rose-300">
              {errors.industry}
            </p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="brief-target-audience"
          className="mb-2 block text-xs font-medium tracking-wide text-[#E5DEC9]"
        >
          Target audience <span className="text-[#D4AF6A]">*</span>
        </label>
        <input
          id="brief-target-audience"
          type="text"
          value={data.targetAudience}
          onChange={(e) => onChange('targetAudience', e.target.value)}
          placeholder="Who will use or benefit from this product?"
          aria-invalid={Boolean(errors.targetAudience)}
          className={`${inputBaseClass} min-h-[46px] ${getInputBorderClass(Boolean(errors.targetAudience))}`}
        />
        {errors.targetAudience && (
          <p role="alert" className="mt-1.5 text-xs text-rose-300">
            {errors.targetAudience}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="brief-business-description"
          className="mb-2 block text-xs font-medium tracking-wide text-[#E5DEC9]"
        >
          Short business description <span className="text-[#D4AF6A]">*</span>
        </label>
        <textarea
          id="brief-business-description"
          rows={4}
          value={data.businessDescription}
          onChange={(e) => onChange('businessDescription', e.target.value)}
          placeholder="Briefly describe what your organisation does, your current stage, and what sets your offering apart."
          aria-invalid={Boolean(errors.businessDescription)}
          className={`${inputBaseClass} resize-y leading-relaxed ${getInputBorderClass(
            Boolean(errors.businessDescription)
          )}`}
        />
        {errors.businessDescription && (
          <p role="alert" className="mt-1.5 text-xs text-rose-300">
            {errors.businessDescription}
          </p>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
   STEP 3 — PROJECT GOALS
   ============================================================================ */
export const StepProjectGoals: React.FC<StepProps> = ({ data, errors, onChange }) => {
  return (
    <div className="space-y-6">
      <div>
        <label
          htmlFor="brief-what-to-build"
          className="mb-2 block text-xs font-medium tracking-wide text-[#E5DEC9]"
        >
          What do you want to build? <span className="text-[#D4AF6A]">*</span>
        </label>
        <textarea
          id="brief-what-to-build"
          rows={3}
          value={data.whatToBuild}
          onChange={(e) => onChange('whatToBuild', e.target.value)}
          placeholder="Describe the product, platform, or experience you envision."
          aria-invalid={Boolean(errors.whatToBuild)}
          className={`${inputBaseClass} resize-y leading-relaxed ${getInputBorderClass(
            Boolean(errors.whatToBuild)
          )}`}
        />
        {errors.whatToBuild && (
          <p role="alert" className="mt-1.5 text-xs text-rose-300">
            {errors.whatToBuild}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="brief-problem-to-solve"
          className="mb-2 block text-xs font-medium tracking-wide text-[#E5DEC9]"
        >
          What problem are you trying to solve? <span className="text-[#D4AF6A]">*</span>
        </label>
        <textarea
          id="brief-problem-to-solve"
          rows={3}
          value={data.problemToSolve}
          onChange={(e) => onChange('problemToSolve', e.target.value)}
          placeholder="Explain the core friction, operational gap, or customer pain point."
          aria-invalid={Boolean(errors.problemToSolve)}
          className={`${inputBaseClass} resize-y leading-relaxed ${getInputBorderClass(
            Boolean(errors.problemToSolve)
          )}`}
        />
        {errors.problemToSolve && (
          <p role="alert" className="mt-1.5 text-xs text-rose-300">
            {errors.problemToSolve}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="brief-objectives"
          className="mb-2 block text-xs font-medium tracking-wide text-[#E5DEC9]"
        >
          Main project objectives <span className="text-[#D4AF6A]">*</span>
        </label>
        <textarea
          id="brief-objectives"
          rows={3}
          value={data.objectives}
          onChange={(e) => onChange('objectives', e.target.value)}
          placeholder="List the measurable outcomes or milestones that will define success."
          aria-invalid={Boolean(errors.objectives)}
          className={`${inputBaseClass} resize-y leading-relaxed ${getInputBorderClass(
            Boolean(errors.objectives)
          )}`}
        />
        {errors.objectives && (
          <p role="alert" className="mt-1.5 text-xs text-rose-300">
            {errors.objectives}
          </p>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
   STEP 4 — FEATURES & REQUIREMENTS
   ============================================================================ */
export const StepFeatures: React.FC<StepProps> = ({ data, errors, onChange }) => {
  const toggleFeature = (feature: string) => {
    const exists = data.requiredFeatures.includes(feature);
    const updated = exists
      ? data.requiredFeatures.filter((item) => item !== feature)
      : [...data.requiredFeatures, feature];
    onChange('requiredFeatures', updated);
  };

  return (
    <div className="space-y-7">
      <div>
        <div className="mb-3 flex items-baseline justify-between gap-4">
          <span className="text-xs font-medium tracking-wide text-[#E5DEC9]">
            Core features <span className="text-[#D4AF6A]">*</span>
          </span>
          <span className="text-xs text-[#7F8CA6]">Select all that apply</span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {FEATURE_OPTIONS.map((feature) => {
            const checked = data.requiredFeatures.includes(feature);
            return (
              <label
                key={feature}
                className={`flex min-h-[46px] cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm transition-colors ${
                  checked
                    ? 'border-[#D4AF6A]/65 bg-[#121C35] text-[#F8F3EA]'
                    : 'border-white/[0.09] bg-[#070B16]/60 text-[#C6D1E4] hover:border-white/20 hover:text-[#F8F3EA]'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleFeature(feature)}
                  className="sr-only"
                />
                <span
                  aria-hidden="true"
                  className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border transition-colors ${
                    checked
                      ? 'border-[#D4AF6A] bg-[#D4AF6A] text-[#070B16]'
                      : 'border-white/25 bg-transparent'
                  }`}
                >
                  {checked && <Check className="h-3 w-3 stroke-[2.5]" />}
                </span>
                <span className="leading-snug">{feature}</span>
              </label>
            );
          })}
        </div>

        {errors.requiredFeatures && (
          <p role="alert" className="mt-2.5 text-xs text-rose-300">
            {errors.requiredFeatures}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="brief-other-features"
          className="mb-2 block text-xs font-medium tracking-wide text-[#E5DEC9]"
        >
          Other features <span className="text-[#7F8CA6] font-normal">(Optional)</span>
        </label>
        <input
          id="brief-other-features"
          type="text"
          value={data.otherFeatures}
          onChange={(e) => onChange('otherFeatures', e.target.value)}
          placeholder="Any custom workflows, multi-language support, or bespoke capabilities"
          className={`${inputBaseClass} min-h-[46px] ${getInputBorderClass(false)}`}
        />
      </div>

      <div>
        <label
          htmlFor="brief-integrations"
          className="mb-2 block text-xs font-medium tracking-wide text-[#E5DEC9]"
        >
          Required integrations <span className="text-[#7F8CA6] font-normal">(Optional)</span>
        </label>
        <input
          id="brief-integrations"
          type="text"
          value={data.requiredIntegrations}
          onChange={(e) => onChange('requiredIntegrations', e.target.value)}
          placeholder="e.g. Stripe, HubSpot, Salesforce, Slack, Google Workspace, or internal ERP"
          className={`${inputBaseClass} min-h-[46px] ${getInputBorderClass(false)}`}
        />
      </div>

      <div>
        <label
          htmlFor="brief-technical-requirements"
          className="mb-2 block text-xs font-medium tracking-wide text-[#E5DEC9]"
        >
          Technical requirements <span className="text-[#7F8CA6] font-normal">(Optional)</span>
        </label>
        <textarea
          id="brief-technical-requirements"
          rows={3}
          value={data.technicalRequirements}
          onChange={(e) => onChange('technicalRequirements', e.target.value)}
          placeholder="Share any hosting, compliance, accessibility, SSO, or performance expectations."
          className={`${inputBaseClass} resize-y leading-relaxed ${getInputBorderClass(false)}`}
        />
      </div>
    </div>
  );
};

/* ============================================================================
   STEP 5 — BUDGET & TIMELINE
   ============================================================================ */
export const StepBudgetTimeline: React.FC<StepProps> = ({ data, errors, onChange }) => {
  return (
    <div className="space-y-7">
      <div>
        <div className="mb-3 flex items-baseline justify-between gap-4">
          <span className="text-xs font-medium tracking-wide text-[#E5DEC9]">
            Indicative budget range <span className="text-[#7F8CA6] font-normal">(Optional)</span>
          </span>
        </div>

        <div
          role="radiogroup"
          aria-label="Budget range"
          className="grid grid-cols-1 gap-2.5 sm:grid-cols-2"
        >
          {BUDGET_RANGES.map((range) => {
            const selected = data.budgetRange === range;
            return (
              <button
                key={range}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => onChange('budgetRange', selected ? '' : range)}
                className={`flex min-h-[46px] items-center justify-between rounded-xl border px-4 py-2.5 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF6A] ${
                  selected
                    ? 'border-[#D4AF6A]/70 bg-[#121C35] text-[#F8F3EA]'
                    : 'border-white/[0.09] bg-[#070B16]/60 text-[#C6D1E4] hover:border-white/20 hover:text-[#F8F3EA]'
                }`}
              >
                <span>{range}</span>
                <span
                  aria-hidden="true"
                  className={`h-2.5 w-2.5 rounded-full transition-colors ${
                    selected ? 'bg-[#D4AF6A]' : 'bg-white/15'
                  }`}
                />
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-[#7F8CA6]">
          Used purely for scoping context — no fixed pricing is implied at this stage.
        </p>
      </div>

      <div>
        <div className="mb-3 flex items-baseline justify-between gap-4">
          <span className="text-xs font-medium tracking-wide text-[#E5DEC9]">
            Preferred deadline <span className="text-[#D4AF6A]">*</span>
          </span>
        </div>

        <div
          role="radiogroup"
          aria-label="Preferred deadline"
          className="grid grid-cols-1 gap-2.5 sm:grid-cols-2"
        >
          {DEADLINE_OPTIONS.map((option) => {
            const selected = data.preferredDeadline === option;
            return (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => onChange('preferredDeadline', option)}
                className={`flex min-h-[46px] items-center justify-between rounded-xl border px-4 py-2.5 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF6A] ${
                  selected
                    ? 'border-[#D4AF6A]/70 bg-[#121C35] text-[#F8F3EA]'
                    : 'border-white/[0.09] bg-[#070B16]/60 text-[#C6D1E4] hover:border-white/20 hover:text-[#F8F3EA]'
                }`}
              >
                <span>{option}</span>
                <span
                  aria-hidden="true"
                  className={`h-2.5 w-2.5 rounded-full transition-colors ${
                    selected ? 'bg-[#D4AF6A]' : 'bg-white/15'
                  }`}
                />
              </button>
            );
          })}
        </div>
        {errors.preferredDeadline && (
          <p role="alert" className="mt-2 text-xs text-rose-300">
            {errors.preferredDeadline}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="brief-timeline-notes"
          className="mb-2 block text-xs font-medium tracking-wide text-[#E5DEC9]"
        >
          Timeline notes <span className="text-[#7F8CA6] font-normal">(Optional)</span>
        </label>
        <textarea
          id="brief-timeline-notes"
          rows={3}
          value={data.timelineNotes}
          onChange={(e) => onChange('timelineNotes', e.target.value)}
          placeholder="Mention any upcoming launch events, stakeholder milestones, or phased delivery preferences."
          className={`${inputBaseClass} resize-y leading-relaxed ${getInputBorderClass(false)}`}
        />
      </div>
    </div>
  );
};

/* ============================================================================
   STEP 6 — REFERENCE FILES
   ============================================================================ */
export const StepReferenceFiles: React.FC<StepProps> = ({ data, onChange }) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFilesSelected = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    const rejectedMessages: string[] = [];
    const accepted: SelectedBriefFile[] = [];

    Array.from(fileList).forEach((file) => {
      const result = validateReferenceFile(file);
      if (result.valid && result.record) {
        const duplicate = data.referenceFiles.some(
          (existing) => existing.name === result.record!.name && existing.size === result.record!.size
        );
        if (!duplicate) {
          accepted.push(result.record);
        }
      } else if (result.error) {
        rejectedMessages.push(result.error);
      }
    });

    if (accepted.length > 0) {
      onChange('referenceFiles', [...data.referenceFiles, ...accepted]);
    }

    setFileError(rejectedMessages.length > 0 ? rejectedMessages.join(' ') : null);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemoveFile = (id: string) => {
    onChange(
      'referenceFiles',
      data.referenceFiles.filter((item) => item.id !== id)
    );
    setFileError(null);
  };

  return (
    <div className="space-y-6">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleFilesSelected(e.dataTransfer.files);
        }}
        className={`flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-10 text-center transition-colors ${
          isDragging
            ? 'border-[#D4AF6A] bg-[#121C35]/80'
            : 'border-white/16 bg-[#070B16]/55 hover:border-[#D4AF6A]/45'
        }`}
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#D4AF6A]/30 bg-[#D4AF6A]/10 text-[#D4AF6A]">
          <UploadCloud className="h-5 w-5" aria-hidden="true" />
        </div>

        <p className="mt-4 font-display text-sm font-medium text-[#F8F3EA]">
          Select reference documents or visual assets
        </p>
        <p className="mt-1.5 text-xs text-[#94A3BD]">
          Supports PDF, DOCX, PNG, and JPG / JPEG · Maximum 5 MB per file · Optional
        </p>

        <input
          ref={fileInputRef}
          id="brief-reference-files"
          type="file"
          multiple
          accept=".pdf,.docx,.png,.jpg,.jpeg,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/png,image/jpeg"
          onChange={(e) => handleFilesSelected(e.target.files)}
          className="sr-only"
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#D4AF6A]/45 bg-[#0F172D] px-5 text-xs font-medium text-[#F8F3EA] transition-colors hover:border-[#D4AF6A] hover:bg-[#141F3A] focus-visible:outline-2 focus-visible:outline-[#D4AF6A]"
        >
          Browse Files
        </button>
      </div>

      {fileError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-400/40 bg-rose-500/[0.08] px-4 py-3 text-xs leading-relaxed text-rose-200"
        >
          {fileError}
        </div>
      )}

      {data.referenceFiles.length > 0 && (
        <div className="space-y-2.5">
          <p className="text-xs font-medium tracking-wide text-[#E5DEC9]">
            Selected files ({data.referenceFiles.length})
          </p>

          <ul className="divide-y divide-white/[0.07] rounded-xl border border-white/[0.09] bg-[#070B16]/70">
            {data.referenceFiles.map((file) => {
              const isImage = file.extension === 'PNG' || file.extension === 'JPG' || file.extension === 'JPEG';
              return (
                <li
                  key={file.id}
                  className="flex items-center justify-between gap-4 px-4 py-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-[#D4AF6A]">
                      {isImage ? (
                        <ImageIcon className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <FileText className="h-4 w-4" aria-hidden="true" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#F8F3EA]">{file.name}</p>
                      <p className="mt-0.5 text-xs text-[#8E9BB3]">
                        {file.extension} · {formatFileSize(file.size)}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemoveFile(file.id)}
                    aria-label={`Remove ${file.name}`}
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#94A3BD] transition-colors hover:bg-white/[0.05] hover:text-rose-300 focus-visible:outline-2 focus-visible:outline-[#D4AF6A]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <p className="text-xs leading-relaxed text-[#7F8CA6]">
        Files are validated locally in your browser for this preview and are not uploaded to a server.
      </p>
    </div>
  );
};

/* ============================================================================
   STEP 7 — FINAL REVIEW
   ============================================================================ */
interface StepFinalReviewProps {
  data: BriefFormData;
  onEditStep: (step: number) => void;
  validationMessage: string | null;
}

const ReviewSection: React.FC<{
  title: string;
  step: number;
  onEdit: (step: number) => void;
  children: React.ReactNode;
}> = ({ title, step, onEdit, children }) => (
  <section className="rounded-xl border border-white/[0.08] bg-[#070B16]/55 p-5">
    <div className="flex items-center justify-between gap-4 border-b border-white/[0.07] pb-3">
      <h2 className="font-display text-sm font-medium text-[#F8F3EA]">{title}</h2>
      <button
        type="button"
        onClick={() => onEdit(step)}
        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[#D4AF6A] transition-colors hover:bg-[#D4AF6A]/10 hover:text-[#EADBC2] focus-visible:outline-2 focus-visible:outline-[#D4AF6A]"
      >
        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Edit</span>
      </button>
    </div>
    <div className="mt-4 space-y-3 text-sm">{children}</div>
  </section>
);

const ReviewField: React.FC<{ label: string; value?: string | null }> = ({ label, value }) => (
  <div>
    <dt className="text-xs text-[#7F8CA6]">{label}</dt>
    <dd className="mt-1 whitespace-pre-line leading-relaxed text-[#E9E2D4]">
      {value && value.trim() ? value : <span className="text-[#66748F]">Not provided</span>}
    </dd>
  </div>
);

export const StepFinalReview: React.FC<StepFinalReviewProps> = ({
  data,
  onEditStep,
  validationMessage,
}) => {
  return (
    <div className="space-y-5">
      {validationMessage && (
        <div
          role="alert"
          className="rounded-xl border border-rose-400/40 bg-rose-500/[0.08] px-4 py-3 text-xs leading-relaxed text-rose-200"
        >
          {validationMessage}
        </div>
      )}

      {/* Step 1 Summary */}
      <ReviewSection title="1. Project Type" step={1} onEdit={onEditStep}>
        <dl>
          <ReviewField label="Selected format" value={getProjectTypeLabel(data.projectType)} />
        </dl>
      </ReviewSection>

      {/* Step 2 Summary */}
      <ReviewSection title="2. Business Information" step={2} onEdit={onEditStep}>
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <ReviewField label="Business / organisation" value={data.businessName} />
          <ReviewField label="Industry" value={data.industry} />
          <div className="sm:col-span-2">
            <ReviewField label="Target audience" value={data.targetAudience} />
          </div>
          <div className="sm:col-span-2">
            <ReviewField label="Business description" value={data.businessDescription} />
          </div>
        </dl>
      </ReviewSection>

      {/* Step 3 Summary */}
      <ReviewSection title="3. Project Goals" step={3} onEdit={onEditStep}>
        <dl className="space-y-4">
          <ReviewField label="What you want to build" value={data.whatToBuild} />
          <ReviewField label="Problem to solve" value={data.problemToSolve} />
          <ReviewField label="Main project objectives" value={data.objectives} />
        </dl>
      </ReviewSection>

      {/* Step 4 Summary */}
      <ReviewSection title="4. Features & Requirements" step={4} onEdit={onEditStep}>
        <dl className="space-y-4">
          <div>
            <dt className="text-xs text-[#7F8CA6]">Selected capabilities</dt>
            <dd className="mt-1.5 text-[#E9E2D4]">
              {data.requiredFeatures.length > 0 ? (
                <ul className="flex flex-wrap gap-2">
                  {data.requiredFeatures.map((feat) => (
                    <li
                      key={feat}
                      className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-[#E9E2D4]"
                    >
                      {feat}
                    </li>
                  ))}
                </ul>
              ) : (
                <span className="text-[#66748F]">None selected</span>
              )}
            </dd>
          </div>
          <ReviewField label="Other features" value={data.otherFeatures} />
          <ReviewField label="Required integrations" value={data.requiredIntegrations} />
          <ReviewField label="Technical requirements" value={data.technicalRequirements} />
        </dl>
      </ReviewSection>

      {/* Step 5 Summary */}
      <ReviewSection title="5. Budget & Timeline" step={5} onEdit={onEditStep}>
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <ReviewField
            label="Indicative budget range"
            value={data.budgetRange || 'Not specified'}
          />
          <ReviewField label="Preferred deadline" value={data.preferredDeadline} />
          <div className="sm:col-span-2">
            <ReviewField label="Timeline notes" value={data.timelineNotes} />
          </div>
        </dl>
      </ReviewSection>

      {/* Step 6 Summary */}
      <ReviewSection title="6. Reference Files" step={6} onEdit={onEditStep}>
        {data.referenceFiles.length > 0 ? (
          <ul className="space-y-2">
            {data.referenceFiles.map((file) => (
              <li key={file.id} className="flex items-center justify-between text-xs text-[#E9E2D4]">
                <span className="truncate pr-4">{file.name}</span>
                <span className="shrink-0 font-mono text-[#8E9BB3]">
                  {formatFileSize(file.size)}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-[#66748F]">No reference files attached</p>
        )}
      </ReviewSection>
    </div>
  );
};
