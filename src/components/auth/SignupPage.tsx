import React, { useState, useRef, useEffect } from 'react';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { AuthLayout } from './AuthLayout';
import { PasswordInput } from './PasswordInput';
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
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errors, setErrors] = useState<SignupErrors>({});
  const [submittedOnce, setSubmittedOnce] = useState(false);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'demo-success' | 'error'>('idle');
  const [demoName, setDemoName] = useState('');
  const [demoEmail, setDemoEmail] = useState('');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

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

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === 'submitting') return;

    setSubmittedOnce(true);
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
    const capturedName = fullName.trim();
    const capturedEmail = email.trim();

    timerRef.current = window.setTimeout(() => {
      setDemoName(capturedName);
      setDemoEmail(capturedEmail);
      setPassword('');
      setConfirmPassword('');
      setStatus('demo-success');
    }, 500);
  };

  const handleResetDemo = () => {
    setStatus('idle');
    setSubmittedOnce(false);
    setErrors({});
    setPassword('');
    setConfirmPassword('');
  };

  return (
    <AuthLayout
      title="Create your account"
      description="Set up a BRIEFORA AI workspace preview for your digital agency team."
      onNavigate={onNavigate}
      footerContent={
        <div className="flex flex-col gap-3 text-center text-xs text-[#9AA6BC] sm:flex-row sm:items-center sm:justify-between sm:text-left">
          <div>
            <span>Already have an account? </span>
            <a
              href="/login"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/login');
              }}
              className="font-medium text-[#D4AF6A] transition-colors hover:text-[#EADBC2] focus-visible:outline-2 focus-visible:outline-[#D4AF6A]"
            >
              Sign In
            </a>
          </div>
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="text-[#9AA6BC] transition-colors hover:text-[#F8F3EA] focus-visible:outline-2 focus-visible:outline-[#D4AF6A]"
          >
            Back to homepage
          </a>
        </div>
      }
    >
      {status === 'demo-success' ? (
        <div
          role="status"
          className="rounded-xl border border-[#D4AF6A]/40 bg-[#080E1F] p-5 text-sm"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#D4AF6A]" aria-hidden="true" />
            <div>
              <p className="font-display text-base font-semibold text-[#F8F3EA]">
                Demo Mode: Registration Form Validated
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#B2BDD0] sm:text-sm">
                Fields validated for <span className="font-medium text-[#EADBC2]">{demoName}</span> (
                {demoEmail}). No user account was registered and no credentials were stored—Phase 2
                demonstrates the authentication interface only.
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={handleResetDemo}
              className="inline-flex min-h-[42px] flex-1 items-center justify-center rounded-lg border border-[#E8D5B5]/25 px-4 text-xs font-medium text-[#F4EFE6] transition-colors hover:border-[#D4AF6A]/45 hover:bg-white/[0.04] focus-visible:outline-2 focus-visible:outline-[#D4AF6A] cursor-pointer"
            >
              Reset Form
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/login')}
              className="inline-flex min-h-[42px] flex-1 items-center justify-center rounded-lg bg-[#D4AF6A] px-4 text-xs font-semibold text-[#070B16] transition-colors hover:bg-[#E2BF7D] focus-visible:outline-2 focus-visible:outline-[#F8F3EA] cursor-pointer"
            >
              Continue to Sign In
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {status === 'error' && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-[#E57373]/40 bg-[#E57373]/10 px-3.5 py-2.5 text-xs text-[#F5B5B5]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Please fix the validation errors below before creating an account.</span>
            </div>
          )}

          {/* Full Name */}
          <div>
            <label htmlFor="signup-name" className="block text-xs font-medium text-[#EADBC2]">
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
                if (status === 'error') setStatus('idle');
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
              className={`mt-1.5 block w-full rounded-lg border bg-[#070B16] px-3.5 py-2.5 text-sm text-[#F8F3EA] placeholder-[#65738E] transition-colors focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
                errors.fullName
                  ? 'border-[#E57373]/75 focus:border-[#E57373]'
                  : 'border-white/[0.12] focus:border-[#D4AF6A]'
              }`}
            />
            {errors.fullName && (
              <p id="signup-name-error" role="alert" className="mt-1.5 text-xs text-[#F29B9B]">
                {errors.fullName}
              </p>
            )}
          </div>

          {/* Email */}
          <div>
            <label htmlFor="signup-email" className="block text-xs font-medium text-[#EADBC2]">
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
                if (status === 'error') setStatus('idle');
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
              className={`mt-1.5 block w-full rounded-lg border bg-[#070B16] px-3.5 py-2.5 text-sm text-[#F8F3EA] placeholder-[#65738E] transition-colors focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
                errors.email
                  ? 'border-[#E57373]/75 focus:border-[#E57373]'
                  : 'border-white/[0.12] focus:border-[#D4AF6A]'
              }`}
            />
            {errors.email && (
              <p id="signup-email-error" role="alert" className="mt-1.5 text-xs text-[#F29B9B]">
                {errors.email}
              </p>
            )}
          </div>

          {/* Password */}
          <PasswordInput
            id="signup-password"
            name="password"
            label="Password"
            value={password}
            onChange={(value) => {
              setPassword(value);
              if (status === 'error') setStatus('idle');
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

          {/* Confirm Password */}
          <PasswordInput
            id="signup-confirm-password"
            name="confirmPassword"
            label="Confirm password"
            value={confirmPassword}
            onChange={(value) => {
              setConfirmPassword(value);
              if (status === 'error') setStatus('idle');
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

          {/* Terms Checkbox */}
          <div className="pt-1">
            <label
              htmlFor="signup-terms"
              className="flex items-start gap-2.5 text-xs leading-relaxed text-[#B2BDD0] cursor-pointer select-none"
            >
              <input
                id="signup-terms"
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setAcceptedTerms(checked);
                  if (status === 'error') setStatus('idle');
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
                className="mt-0.5 h-4 w-4 shrink-0 rounded border border-white/25 bg-[#070B16] accent-[#D4AF6A] focus-visible:outline-2 focus-visible:outline-[#D4AF6A]"
              />
              <span>
                I agree to the{' '}
                <span className="font-medium text-[#EADBC2]">Terms &amp; Conditions</span> and{' '}
                <span className="font-medium text-[#EADBC2]">Privacy Standards</span> for BRIEFORA AI
                workspace previews.
              </span>
            </label>
            {errors.terms && (
              <p id="signup-terms-error" role="alert" className="mt-1.5 text-xs text-[#F29B9B]">
                {errors.terms}
              </p>
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={status === 'submitting'}
            className="mt-2 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#D4AF6A] px-5 text-sm font-semibold text-[#070B16] transition-all duration-150 hover:bg-[#E2BF7D] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F8F3EA] disabled:cursor-not-allowed disabled:opacity-75 cursor-pointer"
          >
            {status === 'submitting' ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Validating Registration…</span>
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
