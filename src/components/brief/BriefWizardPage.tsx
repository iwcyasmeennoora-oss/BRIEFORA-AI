import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  Loader2,
  Lock,
  Send,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  createClientRequest,
  isValidUuid,
  resolveTargetAgencyId,
} from '../../services/clientRequests';
import {
  BriefFormData,
  INITIAL_BRIEF_FORM_DATA,
  WIZARD_STEPS,
} from '../../types/briefWizard';
import {
  StepFieldErrors,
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

const DRAFT_STORAGE_KEY = 'briefora_intake_draft_v1';

interface BriefWizardPageProps {
  selectedPlan: string | null;
  agencyParam?: string | null;
  onNavigate: (path: string) => void;
}

function loadSavedDraft(): BriefFormData {
  if (typeof window === 'undefined') return INITIAL_BRIEF_FORM_DATA;
  try {
    const raw = window.sessionStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return INITIAL_BRIEF_FORM_DATA;
    const parsed = JSON.parse(raw) as Partial<BriefFormData>;
    return {
      ...INITIAL_BRIEF_FORM_DATA,
      ...parsed,
      requiredFeatures: Array.isArray(parsed.requiredFeatures) ? parsed.requiredFeatures : [],
      referenceFiles: [],
    };
  } catch {
    return INITIAL_BRIEF_FORM_DATA;
  }
}

function saveDraftToSession(data: BriefFormData) {
  if (typeof window === 'undefined') return;
  try {
    const { referenceFiles: _ignored, ...serializable } = data;
    window.sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(serializable));
  } catch {
    // Ignore storage quota errors in restricted browser modes
  }
}

function clearSavedDraft() {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export const BriefWizardPage: React.FC<BriefWizardPageProps> = ({
  selectedPlan,
  agencyParam = null,
  onNavigate,
}) => {
  const {
    user,
    session,
    activeAgency,
    loading: authLoading,
    isSupabaseConfigured,
    configError,
  } = useAuth();

  const [currentStep, setCurrentStep] = useState(1);
  const [highestVisitedStep, setHighestVisitedStep] = useState(1);
  const [formData, setFormData] = useState<BriefFormData>(() => loadSavedDraft());
  const [errors, setErrors] = useState<StepFieldErrors>({});
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [resolvedAgencyId, setResolvedAgencyId] = useState<string | null>(null);
  const [resolvedAgencyName, setResolvedAgencyName] = useState<string | null>(null);
  const [agencyLoading, setAgencyLoading] = useState(false);
  const [agencyError, setAgencyError] = useState<string | null>(null);
  const [manualAgencyId, setManualAgencyId] = useState('');

  const buildCurrentWizardPath = (): string => {
    const params = new URLSearchParams();
    if (selectedPlan) params.set('plan', selectedPlan);
    if (agencyParam) params.set('agency', agencyParam);
    const qs = params.toString();
    return qs ? `/start-project?${qs}` : '/start-project';
  };

  useEffect(() => {
    let cancelled = false;

    if (authLoading || !user || !session || !isSupabaseConfigured) {
      setResolvedAgencyId(null);
      setResolvedAgencyName(null);
      setAgencyError(null);
      setAgencyLoading(false);
      return;
    }

    const loadAgency = async () => {
      setAgencyLoading(true);
      setAgencyError(null);
      const resolution = await resolveTargetAgencyId({
        preferredAgencyId: agencyParam,
        activeAgency,
      });

      if (cancelled) return;
      setResolvedAgencyId(resolution.agencyId);
      setResolvedAgencyName(resolution.agencyName);
      setAgencyError(resolution.error);
      setAgencyLoading(false);
    };

    void loadAgency();
    return () => {
      cancelled = true;
    };
  }, [authLoading, user, session, isSupabaseConfigured, agencyParam, activeAgency]);

  const handleFieldChange = <K extends keyof BriefFormData>(field: K, value: BriefFormData[K]) => {
    setFormData((prev) => {
      const next = { ...prev, [field]: value };
      saveDraftToSession(next);
      return next;
    });
    if (errors[field as string]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field as string];
        return next;
      });
    }
    if (reviewError) setReviewError(null);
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
    if (currentStep < WIZARD_STEPS.length) goToStep(currentStep + 1);
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setErrors({});
      setReviewError(null);
      setCurrentStep((prev) => prev - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const redirectToLogin = () => {
    saveDraftToSession(formData);
    onNavigate(`/login?redirect=${encodeURIComponent(buildCurrentWizardPath())}`);
  };

  const redirectToSignup = () => {
    saveDraftToSession(formData);
    onNavigate('/signup');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (currentStep !== 7 || isSubmitting || authLoading) return;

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

    if (!isSupabaseConfigured) {
      setReviewError(configError ?? 'Database configuration is missing. Unable to save your brief.');
      return;
    }

    if (!user || !session) {
      saveDraftToSession(formData);
      setReviewError(
        'Sign in is required to submit and save your project brief. Use the Sign In option above to continue without losing your draft.'
      );
      return;
    }

    const candidateAgencyId = manualAgencyId.trim() || resolvedAgencyId || '';
    if (!candidateAgencyId) {
      setReviewError(
        'No target agency workspace is linked to your submission yet. Enter an agency ID above or set up an agency workspace in Onboarding.'
      );
      return;
    }

    if (!isValidUuid(candidateAgencyId)) {
      setReviewError('The target agency ID must be a valid UUID.');
      return;
    }

    setIsSubmitting(true);
    setReviewError(null);

    const result = await createClientRequest({
      formData,
      selectedPlan,
      agencyId: candidateAgencyId,
    });

    if (result.requiresAuth) {
      saveDraftToSession(formData);
      setIsSubmitting(false);
      setReviewError(result.error ?? 'Please sign in to submit and save your project brief.');
      return;
    }

    if (result.error || !result.request) {
      setIsSubmitting(false);
      setReviewError(result.error ?? 'Unable to save your project brief. Please try again.');
      return;
    }

    clearSavedDraft();
    setIsSubmitting(false);
    onNavigate(`/request/${encodeURIComponent(result.request.id)}`);
  };

  const showUnauthenticatedNotice = !authLoading && !user;
  const showMissingAgencyNotice =
    !authLoading &&
    Boolean(user && session) &&
    isSupabaseConfigured &&
    !agencyLoading &&
    !resolvedAgencyId;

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
        {!isSupabaseConfigured && configError && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-2.5 rounded-md border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-[13px] leading-relaxed text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{configError}</span>
          </div>
        )}

        {showUnauthenticatedNotice && (
          <div
            role="note"
            className="mb-6 flex flex-col gap-3 rounded-lg border border-[#D4AF6A]/30 bg-[#D4AF6A]/10 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-3">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF6A]" aria-hidden="true" />
              <div className="text-[13px] leading-relaxed text-[#D4AF6A]">
                <p className="font-semibold text-[#F8F9FA]">Sign in required to save your brief</p>
                <p className="mt-0.5 text-[#CBD5E1]">
                  You can complete the steps now—your draft stays in this tab while you sign in.
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={redirectToLogin}
                className="inline-flex h-9 items-center justify-center rounded-md bg-[#D4AF6A] px-3.5 text-[12.5px] font-medium text-[#070B16] hover:bg-[#E0BF7E] cursor-pointer"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={redirectToSignup}
                className="inline-flex h-9 items-center justify-center rounded-md border border-white/[0.14] bg-[#0B1122] px-3 text-[12.5px] font-medium text-[#F8F9FA] hover:bg-white/[0.06] cursor-pointer"
              >
                Create Account
              </button>
            </div>
          </div>
        )}

        {showMissingAgencyNotice && (
          <div
            role="note"
            className="mb-6 rounded-lg border border-amber-400/35 bg-amber-500/10 p-4 text-[13px] leading-relaxed text-[#CBD5E1]"
          >
            <div className="flex items-start gap-3">
              <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-200" aria-hidden="true" />
              <div className="flex-1">
                <p className="font-semibold text-[#F8F9FA]">Target agency workspace required</p>
                <p className="mt-1">
                  {agencyError ??
                    'Enter the agency UUID provided to you, or create an agency workspace in Onboarding to submit a brief.'}
                </p>

                <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
                  <input
                    type="text"
                    value={manualAgencyId}
                    onChange={(e) => {
                      setManualAgencyId(e.target.value);
                      if (reviewError) setReviewError(null);
                    }}
                    placeholder="Paste agency UUID (e.g. 550e8400-e29b-41d4-a716-446655440000)"
                    aria-label="Target agency ID"
                    className="h-9 flex-1 rounded-md border border-white/[0.14] bg-[#0B1122] px-3 font-mono text-[12px] text-[#F8F9FA] placeholder:text-[#667085] focus:border-[#D4AF6A]/55 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => onNavigate('/onboarding')}
                    className="inline-flex h-9 shrink-0 items-center justify-center rounded-md border border-white/[0.14] bg-[#0B1122] px-3.5 text-[12.5px] font-medium text-[#F8F9FA] hover:bg-white/[0.06] cursor-pointer"
                  >
                    Open Onboarding
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {resolvedAgencyName && currentStep === 7 && (
          <div className="mb-5 flex items-center gap-2 rounded-md border border-white/[0.08] bg-[#070B16] px-4 py-2.5 text-[13px] text-[#CBD5E1]">
            <Building2 className="h-4 w-4 shrink-0 text-[#D4AF6A]" aria-hidden="true" />
            <span>
              Submitting to agency workspace:{' '}
              <strong className="font-semibold text-[#F8F9FA]">{resolvedAgencyName}</strong>
            </span>
          </div>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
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

        <div className="mt-9 flex flex-col-reverse gap-3 border-t border-white/[0.08] pt-6 sm:flex-row sm:items-center sm:justify-between">
          {currentStep > 1 ? (
            <button
              type="button"
              onClick={handleBack}
              disabled={isSubmitting}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-white/[0.14] bg-[#0B1122] px-5 text-[14px] font-medium text-[#F8F9FA] transition-colors hover:bg-white/[0.06] disabled:opacity-50 cursor-pointer"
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
              className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-[#D4AF6A] px-6 text-[14px] font-medium text-[#070B16] transition-colors hover:bg-[#E0BF7E] cursor-pointer"
            >
              <span>Next</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={isSubmitting || authLoading || agencyLoading}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-[#D4AF6A] px-7 text-[14px] font-medium text-[#070B16] transition-colors hover:bg-[#E0BF7E] disabled:cursor-not-allowed disabled:opacity-65 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Saving Brief...</span>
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
