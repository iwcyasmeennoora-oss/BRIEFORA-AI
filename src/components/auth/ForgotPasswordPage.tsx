import React, { useState, useRef, useEffect } from 'react';
import { AlertCircle, ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import { AuthLayout } from './AuthLayout';
import { validateEmail } from '../../utils/authValidation';

interface ForgotPasswordPageProps {
  onNavigate: (path: string) => void;
}

export const ForgotPasswordPage: React.FC<ForgotPasswordPageProps> = ({ onNavigate }) => {
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | undefined>();
  const [submittedOnce, setSubmittedOnce] = useState(false);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'demo-success' | 'error'>('idle');
  const [demoEmail, setDemoEmail] = useState('');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === 'submitting') return;

    setSubmittedOnce(true);
    const error = validateEmail(email);
    setEmailError(error);

    if (error) {
      setStatus('error');
      return;
    }

    setStatus('submitting');
    const capturedEmail = email.trim();

    timerRef.current = window.setTimeout(() => {
      setDemoEmail(capturedEmail);
      setStatus('demo-success');
    }, 450);
  };

  return (
    <AuthLayout
      title="Reset your password"
      description="Enter your workspace email address to preview the password recovery workflow."
      onNavigate={onNavigate}
      footerContent={
        <div className="flex flex-col gap-3 text-center text-xs text-[#9AA6BC] sm:flex-row sm:items-center sm:justify-between sm:text-left">
          <a
            href="/login"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/login');
            }}
            className="font-medium text-[#D4AF6A] transition-colors hover:text-[#EADBC2] focus-visible:outline-2 focus-visible:outline-[#D4AF6A]"
          >
            Back to Login
          </a>
          <a
            href="/reset-password"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/reset-password');
            }}
            className="text-[#9AA6BC] transition-colors hover:text-[#F8F3EA] focus-visible:outline-2 focus-visible:outline-[#D4AF6A]"
          >
            Preview Reset Password page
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
                Demo Mode: Recovery Request Validated
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#B2BDD0] sm:text-sm">
                Reset instructions would be sent to{' '}
                <span className="font-medium text-[#EADBC2]">{demoEmail}</span> when live email
                delivery is connected. No email was transmitted in Demo Mode.
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={() => onNavigate('/reset-password')}
              className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#D4AF6A] px-4 text-xs font-semibold text-[#070B16] transition-colors hover:bg-[#E2BF7D] focus-visible:outline-2 focus-visible:outline-[#F8F3EA] cursor-pointer"
            >
              <span>Open Reset Password</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/login')}
              className="inline-flex min-h-[42px] flex-1 items-center justify-center rounded-lg border border-[#E8D5B5]/25 px-4 text-xs font-medium text-[#F4EFE6] transition-colors hover:border-[#D4AF6A]/45 hover:bg-white/[0.04] focus-visible:outline-2 focus-visible:outline-[#D4AF6A] cursor-pointer"
            >
              Back to Login
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {status === 'error' && emailError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-[#E57373]/40 bg-[#E57373]/10 px-3.5 py-2.5 text-xs text-[#F5B5B5]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Please enter a valid email address before submitting.</span>
            </div>
          )}

          <div>
            <label htmlFor="forgot-email" className="block text-xs font-medium text-[#EADBC2]">
              Email address
            </label>
            <input
              id="forgot-email"
              name="email"
              type="email"
              value={email}
              onChange={(e) => {
                const value = e.target.value;
                setEmail(value);
                if (status === 'error') setStatus('idle');
                if (submittedOnce) {
                  setEmailError(validateEmail(value));
                }
              }}
              onBlur={() => {
                if (email) setEmailError(validateEmail(email));
              }}
              placeholder="alex@agency.com"
              autoComplete="email"
              disabled={status === 'submitting'}
              aria-invalid={Boolean(emailError)}
              aria-describedby={emailError ? 'forgot-email-error' : undefined}
              className={`mt-1.5 block w-full rounded-lg border bg-[#070B16] px-3.5 py-2.5 text-sm text-[#F8F3EA] placeholder-[#65738E] transition-colors focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
                emailError
                  ? 'border-[#E57373]/75 focus:border-[#E57373]'
                  : 'border-white/[0.12] focus:border-[#D4AF6A]'
              }`}
            />
            {emailError && (
              <p id="forgot-email-error" role="alert" className="mt-1.5 text-xs text-[#F29B9B]">
                {emailError}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={status === 'submitting'}
            className="mt-2 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#D4AF6A] px-5 text-sm font-semibold text-[#070B16] transition-all duration-150 hover:bg-[#E2BF7D] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F8F3EA] disabled:cursor-not-allowed disabled:opacity-75 cursor-pointer"
          >
            {status === 'submitting' ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Sending Reset Link…</span>
              </>
            ) : (
              <span>Send Reset Link</span>
            )}
          </button>
        </form>
      )}
    </AuthLayout>
  );
};
