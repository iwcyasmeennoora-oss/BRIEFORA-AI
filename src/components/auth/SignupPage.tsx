import React, { useState, useEffect } from 'react';
import { AlertCircle, Loader2 } from 'lucide-react';
import { AuthLayout } from './AuthLayout';
import { PasswordInput } from './PasswordInput';
import { useAuth } from '../../context/AuthContext';
import {
  MIN_PASSWORD_LENGTH,
  validateFullName,
  validateEmail,
  validatePassword,
  validateConfirmPassword,
} from '../../utils/authValidation';

interface SignupPageProps {
  onNavigate: (path: string) => void;
}

interface SignupErrors {
  fullName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  terms?: string;
}

export const SignupPage: React.FC<SignupPageProps> = ({ onNavigate }) => {
  const {
    user,
    loading: authLoading,
    hasAgencyAccess,
    isPasswordRecovery,
    isSupabaseConfigured,
    configError,
    signUp,
  } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errors, setErrors] = useState<SignupErrors>({});
  const [submittedOnce, setSubmittedOnce] = useState(false);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'confirm-email' | 'error'>('idle');
  const [serverError, setServerError] = useState<string | null>(null);
  const [confirmedTargetEmail, setConfirmedTargetEmail] = useState('');

  useEffect(() => {
    if (authLoading || !user || isPasswordRecovery) return;
    onNavigate(hasAgencyAccess ? '/app/dashboard' : '/onboarding');
  }, [authLoading, user, hasAgencyAccess, isPasswordRecovery, onNavigate]);

  const runValidation = (
    nextName: string,
    nextEmail: string,
    nextPassword: string,
    nextConfirm: string,
    nextTerms: boolean
  ): SignupErrors => {
    const nextErrors: SignupErrors = {};
    const nameErr = validateFullName(nextName);
    const emailErr = validateEmail(nextEmail);
    const passwordErr = validatePassword(nextPassword);
    const confirmErr = validateConfirmPassword(nextPassword, nextConfirm);

    if (nameErr) nextErrors.fullName = nameErr;
    if (emailErr) nextErrors.email = emailErr;
    if (passwordErr) nextErrors.password = passwordErr;
    if (confirmErr) nextErrors.confirmPassword = confirmErr;
    if (!nextTerms) {
      nextErrors.terms = 'You must accept the Terms of Service and Privacy Policy to continue.';
    }
    return nextErrors;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === 'submitting') return;

    setSubmittedOnce(true);
    setServerError(null);

    const validationErrors = runValidation(
      fullName,
      email,
      password,
      confirmPassword,
      acceptedTerms
    );
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      setStatus('error');
      return;
    }

    setStatus('submitting');
    const capturedEmail = email.trim();
    const result = await signUp(fullName, capturedEmail, password);

    if (result.error) {
      setServerError(result.error);
      setStatus('error');
      return;
    }

    setPassword('');
    setConfirmPassword('');

    if (result.needsEmailConfirmation) {
      setConfirmedTargetEmail(capturedEmail);
      setStatus('confirm-email');
      return;
    }

    setStatus('idle');
  };

  if (authLoading) {
    return (
      <AuthLayout
        title="Create your account"
        description="Checking your session status..."
        onNavigate={onNavigate}
      >
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <Loader2 className="h-6 w-6 animate-spin text-[#D4AF6A]" aria-hidden="true" />
          <p className="mt-3 text-[13px] text-[#94A3B8]">Preparing account setup…</p>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Create your account"
      description="Create your Briefora AI account to manage project briefs, scopes, and client delivery."
      onNavigate={onNavigate}
      footerContent={
        <div className="flex flex-col gap-2.5 text-center text-[13px] text-[#94A3B8] sm:flex-row sm:items-center sm:justify-between sm:text-left">
          <div>
            <span>Already have an account? </span>
            <a
              href="/login"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/login');
              }}
              className="font-medium text-[#D4AF6A] hover:underline"
            >
              Sign in
            </a>
          </div>
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="text-[#8F99AA] hover:text-[#F8F9FA]"
          >
            Back to home
          </a>
        </div>
      }
    >
      {status === 'confirm-email' ? (
        <div
          role="status"
          className="rounded-lg border border-amber-400/35 bg-amber-500/10 p-5 text-[13.5px] text-amber-200"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-editorial text-[15px] font-semibold text-[#F8F9FA]">
                Email confirmation required in Supabase
              </p>
              <p className="mt-2 text-[13px] leading-relaxed text-[#CBD5E1]">
                Account created for{' '}
                <span className="font-medium text-[#F8F9FA]">{confirmedTargetEmail}</span>, but
                Supabase currently requires email verification before issuing a session. To allow
                instant sign-up without email confirmation, go to{' '}
                <span className="font-medium text-[#F8F9FA]">
                  Supabase Dashboard → Authentication → Providers → Email
                </span>{' '}
                and turn OFF <span className="font-medium text-[#F8F9FA]">Confirm email</span>, then
                delete this pending user in{' '}
                <span className="font-medium text-[#F8F9FA]">Authentication → Users</span> and sign
                up again.
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={() => {
                setStatus('idle');
                setSubmittedOnce(false);
              }}
              className="inline-flex h-10 flex-1 items-center justify-center rounded-md border border-white/[0.14] bg-[#0B1122] px-4 text-[13px] font-medium text-[#F8F9FA] hover:bg-white/[0.06] cursor-pointer"
            >
              Back to Sign Up
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/login')}
              className="inline-flex h-10 flex-1 items-center justify-center rounded-md bg-[#D4AF6A] px-4 text-[13px] font-medium text-[#070B16] hover:bg-[#E0BF7E] cursor-pointer"
            >
              Continue to Sign In
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {((!isSupabaseConfigured && configError) || status === 'error') && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-md border border-rose-400/30 bg-rose-500/10 px-3.5 py-2.5 text-[13px] text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {(!isSupabaseConfigured ? configError : null) ??
                  serverError ??
                  'Please fix the validation errors below before creating an account.'}
              </span>
            </div>
          )}

          <div>
            <label htmlFor="signup-name" className="block text-[13px] font-medium text-[#F8F9FA]">
              Full name
            </label>
            <input
              id="signup-name"
              name="fullName"
              type="text"
              value={fullName}
              onChange={(e) => {
                const value = e.target.value;
                setFullName(value);
                if (status === 'error') {
                  setStatus('idle');
                  setServerError(null);
                }
                if (submittedOnce) {
                  setErrors((prev) => ({ ...prev, fullName: validateFullName(value) }));
                }
              }}
              onBlur={() => {
                if (fullName) {
                  setErrors((prev) => ({ ...prev, fullName: validateFullName(fullName) }));
                }
              }}
              placeholder="Claire Bennett"
              autoComplete="name"
              disabled={status === 'submitting'}
              aria-invalid={Boolean(errors.fullName)}
              aria-describedby={errors.fullName ? 'signup-name-error' : undefined}
              className={`mt-1.5 block w-full rounded-md border bg-[#0B1122] px-3.5 py-2.5 text-[14px] text-[#F8F9FA] placeholder:text-[#667085] transition-colors focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-[#0E1529] ${
                errors.fullName
                  ? 'border-rose-400/60 focus:border-rose-400 focus:ring-rose-400/20'
                  : 'border-white/[0.14] focus:border-[#D4AF6A]/55 focus:ring-[#D4AF6A]/25'
              }`}
            />
            {errors.fullName && (
              <p id="signup-name-error" role="alert" className="mt-1.5 text-[12px] text-rose-200">
                {errors.fullName}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="signup-email" className="block text-[13px] font-medium text-[#F8F9FA]">
              Work email address
            </label>
            <input
              id="signup-email"
              name="email"
              type="email"
              value={email}
              onChange={(e) => {
                const value = e.target.value;
                setEmail(value);
                if (status === 'error') {
                  setStatus('idle');
                  setServerError(null);
                }
                if (submittedOnce) {
                  setErrors((prev) => ({ ...prev, email: validateEmail(value) }));
                }
              }}
              onBlur={() => {
                if (email) setErrors((prev) => ({ ...prev, email: validateEmail(email) }));
              }}
              placeholder="claire@studio-north.com"
              autoComplete="email"
              disabled={status === 'submitting'}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'signup-email-error' : undefined}
              className={`mt-1.5 block w-full rounded-md border bg-[#0B1122] px-3.5 py-2.5 text-[14px] text-[#F8F9FA] placeholder:text-[#667085] transition-colors focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-[#0E1529] ${
                errors.email
                  ? 'border-rose-400/60 focus:border-rose-400 focus:ring-rose-400/20'
                  : 'border-white/[0.14] focus:border-[#D4AF6A]/55 focus:ring-[#D4AF6A]/25'
              }`}
            />
            {errors.email && (
              <p id="signup-email-error" role="alert" className="mt-1.5 text-[12px] text-rose-200">
                {errors.email}
              </p>
            )}
          </div>

          <PasswordInput
            id="signup-password"
            name="password"
            label="Password"
            value={password}
            onChange={(value) => {
              setPassword(value);
              if (status === 'error') {
                setStatus('idle');
                setServerError(null);
              }
              if (submittedOnce) {
                setErrors((prev) => ({
                  ...prev,
                  password: validatePassword(value),
                  confirmPassword: confirmPassword
                    ? validateConfirmPassword(value, confirmPassword)
                    : prev.confirmPassword,
                }));
              }
            }}
            onBlur={() => {
              if (password) {
                setErrors((prev) => ({ ...prev, password: validatePassword(password) }));
              }
            }}
            autoComplete="new-password"
            helperText={`Use at least ${MIN_PASSWORD_LENGTH} characters.`}
            error={errors.password}
            disabled={status === 'submitting'}
          />

          <PasswordInput
            id="signup-confirm-password"
            name="confirmPassword"
            label="Confirm password"
            value={confirmPassword}
            onChange={(value) => {
              setConfirmPassword(value);
              if (status === 'error') {
                setStatus('idle');
                setServerError(null);
              }
              if (submittedOnce) {
                setErrors((prev) => ({
                  ...prev,
                  confirmPassword: validateConfirmPassword(password, value),
                }));
              }
            }}
            onBlur={() => {
              if (confirmPassword) {
                setErrors((prev) => ({
                  ...prev,
                  confirmPassword: validateConfirmPassword(password, confirmPassword),
                }));
              }
            }}
            autoComplete="new-password"
            error={errors.confirmPassword}
            disabled={status === 'submitting'}
          />

          <div className="pt-1">
            <label
              htmlFor="signup-terms"
              className="flex items-start gap-2.5 text-[12.5px] leading-relaxed text-[#CBD5E1] cursor-pointer select-none"
            >
              <input
                id="signup-terms"
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setAcceptedTerms(checked);
                  if (status === 'error') {
                    setStatus('idle');
                    setServerError(null);
                  }
                  if (submittedOnce) {
                    setErrors((prev) => ({
                      ...prev,
                      terms: checked
                        ? undefined
                        : 'You must accept the Terms of Service and Privacy Policy to continue.',
                    }));
                  }
                }}
                disabled={status === 'submitting'}
                aria-invalid={Boolean(errors.terms)}
                aria-describedby={errors.terms ? 'signup-terms-error' : undefined}
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-white/[0.14] accent-[#D4AF6A]"
              />
              <span>
                I agree to the{' '}
                <span className="font-medium text-[#F8F9FA]">Terms &amp; Conditions</span> and{' '}
                <span className="font-medium text-[#F8F9FA]">Privacy Standards</span> for Briefora AI
                workspaces.
              </span>
            </label>
            {errors.terms && (
              <p id="signup-terms-error" role="alert" className="mt-1.5 text-[12px] text-rose-200">
                {errors.terms}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={status === 'submitting'}
            className="mt-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#D4AF6A] px-5 text-[14px] font-medium text-[#070B16] transition-colors hover:bg-[#E0BF7E] disabled:cursor-not-allowed disabled:opacity-65 cursor-pointer"
          >
            {status === 'submitting' ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Creating Account…</span>
              </>
            ) : (
              <span>Create Account</span>
            )}
          </button>
        </form>
      )}
    </AuthLayout>
  );
};
