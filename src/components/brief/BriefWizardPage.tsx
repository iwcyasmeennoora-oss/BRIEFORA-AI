import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Loader2, Send } from 'lucide-react';
import {
  BriefFormData,
  INITIAL_BRIEF_FORM_DATA,
  SubmittedBriefRecord,
  WIZARD_STEPS,
} from '../../types/briefWizard';
import {
  StepFieldErrors,
  generateDemoReferenceId,
  validateAllWizardSteps,
  validateWizardStep,
} from '../../utils/briefValidation';
import { BriefWizardLayout } from './BriefWizardLayout';
import {
  StepBudgetTimeline,
  StepBusinessInfo,
  StepFeatures,
  StepFinalReview,
  StepProjectGoals,
  StepProjectType,
  StepReferenceFiles,
} from './BriefWizardSteps';

interface BriefWizardPageProps {
  selectedPlan: string | null;
  onNavigate: (path: string) => void;
  onSubmitBrief: (record: SubmittedBriefRecord) => void;
}

export const BriefWizardPage: React.FC<BriefWizardPageProps> = ({
  selectedPlan,
  onNavigate,
  onSubmitBrief,
}) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [highestVisitedStep, setHighestVisitedStep] = useState(1);
  const [formData, setFormData] = useState<BriefFormData>(INITIAL_BRIEF_FORM_DATA);
  const [errors, setErrors] = useState<StepFieldErrors>({});
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFieldChange = <K extends keyof BriefFormData>(field: K, value: BriefFormData[K]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field as string]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field as string];
        return next;
      });
    }
    if (reviewError) {
      setReviewError(null);
    }
  };

  const goToStep = (step: number) => {
    setErrors({});
    setReviewError(null);
    setCurrentStep(step);
    setHighestVisitedStep((prev) => Math.max(prev, step));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNext = () => {
    const stepErrors = validateWizardStep(currentStep, formData);
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }
    if (currentStep < WIZARD_STEPS.length) {
      goToStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setErrors({});
      setReviewError(null);
      setCurrentStep((prev) => prev - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentStep !== 7 || isSubmitting) return;

    const { firstInvalidStep, errorsByStep } = validateAllWizardSteps(formData);
    if (firstInvalidStep !== null) {
      setReviewError(
        `Please complete all required fields in Step ${firstInvalidStep} before submitting.`
      );
      setErrors(errorsByStep[firstInvalidStep] ?? {});
      setCurrentStep(firstInvalidStep);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setIsSubmitting(true);
    setReviewError(null);

    const reference = generateDemoReferenceId();
    const submittedRecord: SubmittedBriefRecord = {
      reference,
      submittedAt: new Date().toISOString(),
      selectedPlan,
      data: formData,
    };

    window.setTimeout(() => {
      onSubmitBrief(submittedRecord);
      onNavigate(`/request/${encodeURIComponent(reference)}`);
    }, 650);
  };

  return (
    <BriefWizardLayout
      currentStep={currentStep}
      highestVisitedStep={highestVisitedStep}
      selectedPlan={selectedPlan}
      onSelectStep={(step) => {
        if (step <= currentStep) {
          goToStep(step);
          return;
        }
        // Only jump forward if intermediate steps are valid
        for (let s = currentStep; s < step; s += 1) {
          const check = validateWizardStep(s, formData);
          if (Object.keys(check).length > 0) {
            setErrors(check);
            setCurrentStep(s);
            return;
          }
        }
        goToStep(step);
      }}
      onNavigate={onNavigate}
    >
      <form onSubmit={handleSubmit} noValidate>
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            {currentStep === 1 && (
              <StepProjectType data={formData} errors={errors} onChange={handleFieldChange} />
            )}
            {currentStep === 2 && (
              <StepBusinessInfo data={formData} errors={errors} onChange={handleFieldChange} />
            )}
            {currentStep === 3 && (
              <StepProjectGoals data={formData} errors={errors} onChange={handleFieldChange} />
            )}
            {currentStep === 4 && (
              <StepFeatures data={formData} errors={errors} onChange={handleFieldChange} />
            )}
            {currentStep === 5 && (
              <StepBudgetTimeline data={formData} errors={errors} onChange={handleFieldChange} />
            )}
            {currentStep === 6 && (
              <StepReferenceFiles data={formData} errors={errors} onChange={handleFieldChange} />
            )}
            {currentStep === 7 && (
              <StepFinalReview
                data={formData}
                onEditStep={(targetStep) => goToStep(targetStep)}
                validationMessage={reviewError}
              />
            )}
          </motion.div>
        </AnimatePresence>

        {/* Navigation Footer */}
        <div className="mt-9 flex flex-col-reverse gap-3 border-t border-white/[0.08] pt-6 sm:flex-row sm:items-center sm:justify-between">
          {currentStep > 1 ? (
            <button
              type="button"
              onClick={handleBack}
              disabled={isSubmitting}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-white/12 px-5 text-sm font-medium text-[#D6DFEE] transition-colors hover:border-white/25 hover:text-[#F8F3EA] focus-visible:outline-2 focus-visible:outline-[#D4AF6A] disabled:opacity-50"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back</span>
            </button>
          ) : (
            <div />
          )}

          {currentStep < 7 ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#D4AF6A] px-6 text-sm font-semibold text-[#070B16] transition-colors hover:bg-[#DFC79F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF6A]"
            >
              <span>Next</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-xl bg-[#D4AF6A] px-7 text-sm font-semibold text-[#070B16] transition-colors hover:bg-[#DFC79F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF6A] disabled:cursor-not-allowed disabled:opacity-75"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Submitting Brief...</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>Submit Project Brief</span>
                </>
              )}
            </button>
          )}
        </div>
      </form>
    </BriefWizardLayout>
  );
};
