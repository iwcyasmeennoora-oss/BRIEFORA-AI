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
  'w-full rounded-md border bg-[#0B1122] px-3.5 py-2.5 text-[14px] text-[#F8F9FA] placeholder:text-[#667085] transition-colors focus:outline-none focus:ring-2';

const getInputBorderClass = (hasError: boolean) =>
  hasError
    ? 'border-rose-400/60 focus:border-rose-400 focus:ring-rose-400/20'
    : 'border-white/[0.14] focus:border-[#D4AF6A]/55 focus:ring-[#D4AF6A]/25';

interface StepProps {
  data: BriefFormData;
  errors: StepFieldErrors;
  onChange: <K extends keyof BriefFormData>(field: K, value: BriefFormData[K]) => void;
}

export const StepProjectType: React.FC<StepProps> = ({ data, errors, onChange }) => {
  return (
    <div>
      <div
        role="radiogroup"
        aria-label="Project type"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2"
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
              className={`group flex min-h-[92px] items-start gap-3.5 rounded-lg border p-4 text-left transition-colors cursor-pointer ${
                isSelected
                  ? 'border-[#D4AF6A]/55 bg-[#D4AF6A]/10'
                  : 'border-white/[0.08] bg-[#070B16]/90 hover:border-white/[0.14] hover:bg-white/[0.04]'
              }`}
            >
              <div
                className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md border transition-colors ${
                  isSelected
                    ? 'border-[#D4AF6A]/40 bg-[#0B1122] text-[#D4AF6A]'
                    : 'border-white/[0.08] bg-[#0B1122] text-[#94A3B8] group-hover:text-[#F8F9FA]'
                }`}
              >
                <Icon className="h-4.5 w-4.5" aria-hidden="true" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-editorial text-[14.5px] font-semibold text-[#F8F9FA]">
                    {option.label}
                  </span>
                  <span
                    className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                      isSelected
                        ? 'border-[#D4AF6A]/55 bg-[#D4AF6A] text-[#070B16]'
                        : 'border-white/[0.14] bg-[#0B1122]'
                    }`}
                    aria-hidden="true"
                  >
                    {isSelected && <Check className="h-2.5 w-2.5 stroke-[2.75]" />}
                  </span>
                </div>
                <p className="mt-1 text-[12.5px] leading-relaxed text-[#94A3B8]">
                  {option.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {errors.projectType && (
        <p role="alert" className="mt-4 text-[12.5px] text-rose-200">
          {errors.projectType}
        </p>
      )}
    </div>
  );
};

export const StepBusinessInfo: React.FC<StepProps> = ({ data, errors, onChange }) => {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="brief-business-name" className="mb-1.5 block text-[13px] font-medium text-[#F8F9FA]">
            Business or organisation name <span className="text-rose-200">*</span>
          </label>
          <input
            id="brief-business-name"
            type="text"
            value={data.businessName}
            onChange={(e) => onChange('businessName', e.target.value)}
            placeholder="e.g. Northbridge Advisory Group"
            aria-invalid={Boolean(errors.businessName)}
            className={`${inputBaseClass} min-h-[44px] ${getInputBorderClass(Boolean(errors.businessName))}`}
          />
          {errors.businessName && (
            <p role="alert" className="mt-1.5 text-[12px] text-rose-200">
              {errors.businessName}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="brief-industry" className="mb-1.5 block text-[13px] font-medium text-[#F8F9FA]">
            Industry <span className="text-rose-200">*</span>
          </label>
          <input
            id="brief-industry"
            type="text"
            value={data.industry}
            onChange={(e) => onChange('industry', e.target.value)}
            placeholder="e.g. Financial Services, Healthcare, B2B SaaS"
            aria-invalid={Boolean(errors.industry)}
            className={`${inputBaseClass} min-h-[44px] ${getInputBorderClass(Boolean(errors.industry))}`}
          />
          {errors.industry && (
            <p role="alert" className="mt-1.5 text-[12px] text-rose-200">
              {errors.industry}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="brief-target-audience" className="mb-1.5 block text-[13px] font-medium text-[#F8F9FA]">
          Target audience <span className="text-rose-200">*</span>
        </label>
        <input
          id="brief-target-audience"
          type="text"
          value={data.targetAudience}
          onChange={(e) => onChange('targetAudience', e.target.value)}
          placeholder="Who will use or benefit from this product?"
          aria-invalid={Boolean(errors.targetAudience)}
          className={`${inputBaseClass} min-h-[44px] ${getInputBorderClass(Boolean(errors.targetAudience))}`}
        />
        {errors.targetAudience && (
          <p role="alert" className="mt-1.5 text-[12px] text-rose-200">
            {errors.targetAudience}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="brief-business-description" className="mb-1.5 block text-[13px] font-medium text-[#F8F9FA]">
          Short business description <span className="text-rose-200">*</span>
        </label>
        <textarea
          id="brief-business-description"
          rows={4}
          value={data.businessDescription}
          onChange={(e) => onChange('businessDescription', e.target.value)}
          placeholder="Briefly describe what your organisation does, your current stage, and what sets your offering apart."
          aria-invalid={Boolean(errors.businessDescription)}
          className={`${inputBaseClass} resize-y leading-relaxed ${getInputBorderClass(Boolean(errors.businessDescription))}`}
        />
        {errors.businessDescription && (
          <p role="alert" className="mt-1.5 text-[12px] text-rose-200">
            {errors.businessDescription}
          </p>
        )}
      </div>
    </div>
  );
};

export const StepProjectGoals: React.FC<StepProps> = ({ data, errors, onChange }) => {
  return (
    <div className="space-y-5">
      <div>
        <label htmlFor="brief-what-to-build" className="mb-1.5 block text-[13px] font-medium text-[#F8F9FA]">
          What do you want to build? <span className="text-rose-200">*</span>
        </label>
        <textarea
          id="brief-what-to-build"
          rows={3}
          value={data.whatToBuild}
          onChange={(e) => onChange('whatToBuild', e.target.value)}
          placeholder="Describe the product, platform, or experience you envision."
          aria-invalid={Boolean(errors.whatToBuild)}
          className={`${inputBaseClass} resize-y leading-relaxed ${getInputBorderClass(Boolean(errors.whatToBuild))}`}
        />
        {errors.whatToBuild && (
          <p role="alert" className="mt-1.5 text-[12px] text-rose-200">
            {errors.whatToBuild}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="brief-problem-to-solve" className="mb-1.5 block text-[13px] font-medium text-[#F8F9FA]">
          What problem are you trying to solve? <span className="text-rose-200">*</span>
        </label>
        <textarea
          id="brief-problem-to-solve"
          rows={3}
          value={data.problemToSolve}
          onChange={(e) => onChange('problemToSolve', e.target.value)}
          placeholder="Explain the core friction, operational gap, or customer pain point."
          aria-invalid={Boolean(errors.problemToSolve)}
          className={`${inputBaseClass} resize-y leading-relaxed ${getInputBorderClass(Boolean(errors.problemToSolve))}`}
        />
        {errors.problemToSolve && (
          <p role="alert" className="mt-1.5 text-[12px] text-rose-200">
            {errors.problemToSolve}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="brief-objectives" className="mb-1.5 block text-[13px] font-medium text-[#F8F9FA]">
          Main project objectives <span className="text-rose-200">*</span>
        </label>
        <textarea
          id="brief-objectives"
          rows={3}
          value={data.objectives}
          onChange={(e) => onChange('objectives', e.target.value)}
          placeholder="List the measurable outcomes or milestones that will define success."
          aria-invalid={Boolean(errors.objectives)}
          className={`${inputBaseClass} resize-y leading-relaxed ${getInputBorderClass(Boolean(errors.objectives))}`}
        />
        {errors.objectives && (
          <p role="alert" className="mt-1.5 text-[12px] text-rose-200">
            {errors.objectives}
          </p>
        )}
      </div>
    </div>
  );
};

export const StepFeatures: React.FC<StepProps> = ({ data, errors, onChange }) => {
  const toggleFeature = (feature: string) => {
    const exists = data.requiredFeatures.includes(feature);
    const updated = exists
      ? data.requiredFeatures.filter((item) => item !== feature)
      : [...data.requiredFeatures, feature];
    onChange('requiredFeatures', updated);
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="mb-3 flex items-baseline justify-between gap-4">
          <span className="text-[13px] font-medium text-[#F8F9FA]">
            Core features <span className="text-rose-200">*</span>
          </span>
          <span className="text-[12px] text-[#8F99AA]">Select all that apply</span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {FEATURE_OPTIONS.map((feature) => {
            const checked = data.requiredFeatures.includes(feature);
            return (
              <label
                key={feature}
                className={`flex min-h-[44px] cursor-pointer items-center gap-3 rounded-md border px-3.5 py-2.5 text-[13.5px] transition-colors ${
                  checked
                    ? 'border-[#D4AF6A]/55 bg-[#D4AF6A]/10 text-[#F8F9FA]'
                    : 'border-white/[0.08] bg-[#070B16]/90 text-[#CBD5E1] hover:border-white/[0.14] hover:text-[#F8F9FA]'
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
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                    checked
                      ? 'border-[#D4AF6A]/55 bg-[#D4AF6A] text-[#070B16]'
                      : 'border-white/[0.14] bg-[#0B1122]'
                  }`}
                >
                  {checked && <Check className="h-2.5 w-2.5 stroke-[2.75]" />}
                </span>
                <span className="leading-snug">{feature}</span>
              </label>
            );
          })}
        </div>

        {errors.requiredFeatures && (
          <p role="alert" className="mt-2.5 text-[12px] text-rose-200">
            {errors.requiredFeatures}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="brief-other-features" className="mb-1.5 block text-[13px] font-medium text-[#F8F9FA]">
          Other features <span className="font-normal text-[#8F99AA]">(Optional)</span>
        </label>
        <input
          id="brief-other-features"
          type="text"
          value={data.otherFeatures}
          onChange={(e) => onChange('otherFeatures', e.target.value)}
          placeholder="Any custom workflows, multi-language support, or bespoke capabilities"
          className={`${inputBaseClass} min-h-[44px] ${getInputBorderClass(false)}`}
        />
      </div>

      <div>
        <label htmlFor="brief-integrations" className="mb-1.5 block text-[13px] font-medium text-[#F8F9FA]">
          Required integrations <span className="font-normal text-[#8F99AA]">(Optional)</span>
        </label>
        <input
          id="brief-integrations"
          type="text"
          value={data.requiredIntegrations}
          onChange={(e) => onChange('requiredIntegrations', e.target.value)}
          placeholder="e.g. Stripe, HubSpot, Salesforce, Slack, Google Workspace, or internal ERP"
          className={`${inputBaseClass} min-h-[44px] ${getInputBorderClass(false)}`}
        />
      </div>

      <div>
        <label htmlFor="brief-technical-requirements" className="mb-1.5 block text-[13px] font-medium text-[#F8F9FA]">
          Technical requirements <span className="font-normal text-[#8F99AA]">(Optional)</span>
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

export const StepBudgetTimeline: React.FC<StepProps> = ({ data, errors, onChange }) => {
  return (
    <div className="space-y-6">
      <div>
        <span className="mb-3 block text-[13px] font-medium text-[#F8F9FA]">
          Indicative budget range <span className="font-normal text-[#8F99AA]">(Optional)</span>
        </span>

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
                className={`flex min-h-[44px] items-center justify-between rounded-md border px-4 py-2.5 text-left text-[13.5px] transition-colors cursor-pointer ${
                  selected
                    ? 'border-[#D4AF6A]/55 bg-[#D4AF6A]/10 font-medium text-[#F8F9FA]'
                    : 'border-white/[0.08] bg-[#070B16]/90 text-[#CBD5E1] hover:border-white/[0.14] hover:text-[#F8F9FA]'
                }`}
              >
                <span className="tabular-nums">{range}</span>
                <span
                  aria-hidden="true"
                  className={`h-2.5 w-2.5 rounded-full transition-colors ${
                    selected ? 'bg-[#D4AF6A]' : 'bg-white/[0.18]'
                  }`}
                />
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-[12px] text-[#8F99AA]">
          Used purely for scoping context — no fixed pricing is implied at this stage.
        </p>
      </div>

      <div>
        <span className="mb-3 block text-[13px] font-medium text-[#F8F9FA]">
          Preferred deadline <span className="text-rose-200">*</span>
        </span>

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
                className={`flex min-h-[44px] items-center justify-between rounded-md border px-4 py-2.5 text-left text-[13.5px] transition-colors cursor-pointer ${
                  selected
                    ? 'border-[#D4AF6A]/55 bg-[#D4AF6A]/10 font-medium text-[#F8F9FA]'
                    : 'border-white/[0.08] bg-[#070B16]/90 text-[#CBD5E1] hover:border-white/[0.14] hover:text-[#F8F9FA]'
                }`}
              >
                <span>{option}</span>
                <span
                  aria-hidden="true"
                  className={`h-2.5 w-2.5 rounded-full transition-colors ${
                    selected ? 'bg-[#D4AF6A]' : 'bg-white/[0.18]'
                  }`}
                />
              </button>
            );
          })}
        </div>
        {errors.preferredDeadline && (
          <p role="alert" className="mt-2 text-[12px] text-rose-200">
            {errors.preferredDeadline}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="brief-timeline-notes" className="mb-1.5 block text-[13px] font-medium text-[#F8F9FA]">
          Timeline notes <span className="font-normal text-[#8F99AA]">(Optional)</span>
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
        if (!duplicate) accepted.push(result.record);
      } else if (result.error) {
        rejectedMessages.push(result.error);
      }
    });

    if (accepted.length > 0) {
      onChange('referenceFiles', [...data.referenceFiles, ...accepted]);
    }

    setFileError(rejectedMessages.length > 0 ? rejectedMessages.join(' ') : null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleRemoveFile = (id: string) => {
    onChange('referenceFiles', data.referenceFiles.filter((item) => item.id !== id));
    setFileError(null);
  };

  return (
    <div className="space-y-5">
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
        className={`flex flex-col items-center justify-center rounded-lg border border-dashed px-6 py-10 text-center transition-colors ${
          isDragging
            ? 'border-[#D4AF6A]/55 bg-[#D4AF6A]/10'
            : 'border-white/[0.14] bg-[#070B16]/90 hover:border-[#D4AF6A]/45'
        }`}
      >
        <div className="flex h-11 w-11 items-center justify-center rounded-md border border-[#D4AF6A]/30 bg-[#0B1122] text-[#D4AF6A]">
          <UploadCloud className="h-5 w-5" aria-hidden="true" />
        </div>

        <p className="mt-4 font-editorial text-[14.5px] font-medium text-[#F8F9FA]">
          Select reference documents or visual assets
        </p>
        <p className="mt-1 text-[12.5px] text-[#8F99AA]">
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
          className="mt-5 inline-flex h-10 items-center justify-center rounded-md border border-white/[0.14] bg-[#0B1122] px-5 text-[13px] font-medium text-[#F8F9FA] transition-colors hover:bg-white/[0.06] cursor-pointer"
        >
          Browse Files
        </button>
      </div>

      {fileError && (
        <div
          role="alert"
          className="rounded-md border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-[12.5px] leading-relaxed text-rose-200"
        >
          {fileError}
        </div>
      )}

      {data.referenceFiles.length > 0 && (
        <div className="space-y-2">
          <p className="text-[13px] font-medium text-[#F8F9FA]">
            Selected files ({data.referenceFiles.length})
          </p>

          <ul className="divide-y divide-white/[0.08] rounded-lg border border-white/[0.08] bg-[#070B16]/90">
            {data.referenceFiles.map((file) => {
              const isImage =
                file.extension === 'PNG' || file.extension === 'JPG' || file.extension === 'JPEG';
              return (
                <li key={file.id} className="flex items-center justify-between gap-4 px-4 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-white/[0.08] bg-[#0B1122] text-[#D4AF6A]">
                      {isImage ? (
                        <ImageIcon className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <FileText className="h-4 w-4" aria-hidden="true" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-[13.5px] font-medium text-[#F8F9FA]">{file.name}</p>
                      <p className="mt-0.5 text-[12px] text-[#8F99AA] tabular-nums">
                        {file.extension} · {formatFileSize(file.size)}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemoveFile(file.id)}
                    aria-label={`Remove ${file.name}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[#8F99AA] transition-colors hover:bg-rose-500/10 hover:text-rose-200 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <p className="text-[12px] leading-relaxed text-[#8F99AA]">
        Files are validated locally in your browser during intake; project files can be uploaded
        inside the project workspace after scope approval.
      </p>
    </div>
  );
};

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
  <section className="rounded-lg border border-white/[0.08] bg-[#070B16]/90 p-5">
    <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] pb-3">
      <h2 className="font-editorial text-[14px] font-semibold text-[#F8F9FA]">{title}</h2>
      <button
        type="button"
        onClick={() => onEdit(step)}
        className="inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-[12.5px] font-medium text-[#D4AF6A] transition-colors hover:bg-[#D4AF6A]/15 cursor-pointer"
      >
        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Edit</span>
      </button>
    </div>
    <div className="mt-4 space-y-3 text-[13.5px]">{children}</div>
  </section>
);

const ReviewField: React.FC<{ label: string; value?: string | null }> = ({ label, value }) => (
  <div>
    <dt className="text-[12px] text-[#8F99AA]">{label}</dt>
    <dd className="mt-1 whitespace-pre-line leading-relaxed text-[#F8F9FA]">
      {value && value.trim() ? value : <span className="text-[#667085]">Not provided</span>}
    </dd>
  </div>
);

export const StepFinalReview: React.FC<StepFinalReviewProps> = ({
  data,
  onEditStep,
  validationMessage,
}) => {
  return (
    <div className="space-y-4">
      {validationMessage && (
        <div
          role="alert"
          className="rounded-md border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-[13px] leading-relaxed text-rose-200"
        >
          {validationMessage}
        </div>
      )}

      <ReviewSection title="1. Project Type" step={1} onEdit={onEditStep}>
        <dl>
          <ReviewField label="Selected format" value={getProjectTypeLabel(data.projectType)} />
        </dl>
      </ReviewSection>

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

      <ReviewSection title="3. Project Goals" step={3} onEdit={onEditStep}>
        <dl className="space-y-4">
          <ReviewField label="What you want to build" value={data.whatToBuild} />
          <ReviewField label="Problem to solve" value={data.problemToSolve} />
          <ReviewField label="Main project objectives" value={data.objectives} />
        </dl>
      </ReviewSection>

      <ReviewSection title="4. Features & Requirements" step={4} onEdit={onEditStep}>
        <dl className="space-y-4">
          <div>
            <dt className="text-[12px] text-[#8F99AA]">Selected capabilities</dt>
            <dd className="mt-1.5 text-[#F8F9FA]">
              {data.requiredFeatures.length > 0 ? (
                <p className="leading-relaxed">{data.requiredFeatures.join(' · ')}</p>
              ) : (
                <span className="text-[#667085]">None selected</span>
              )}
            </dd>
          </div>
          <ReviewField label="Other features" value={data.otherFeatures} />
          <ReviewField label="Required integrations" value={data.requiredIntegrations} />
          <ReviewField label="Technical requirements" value={data.technicalRequirements} />
        </dl>
      </ReviewSection>

      <ReviewSection title="5. Budget & Timeline" step={5} onEdit={onEditStep}>
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <ReviewField label="Indicative budget range" value={data.budgetRange || 'Not specified'} />
          <ReviewField label="Preferred deadline" value={data.preferredDeadline} />
          <div className="sm:col-span-2">
            <ReviewField label="Timeline notes" value={data.timelineNotes} />
          </div>
        </dl>
      </ReviewSection>

      <ReviewSection title="6. Reference Files" step={6} onEdit={onEditStep}>
        {data.referenceFiles.length > 0 ? (
          <ul className="divide-y divide-white/[0.08]">
            {data.referenceFiles.map((file) => (
              <li key={file.id} className="flex items-center justify-between py-2 text-[13px] text-[#F8F9FA]">
                <span className="truncate pr-4">{file.name}</span>
                <span className="shrink-0 font-mono text-[12px] text-[#8F99AA] tabular-nums">
                  {formatFileSize(file.size)}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-[13px] text-[#667085]">No reference files attached</p>
        )}
      </ReviewSection>
    </div>
  );
};
