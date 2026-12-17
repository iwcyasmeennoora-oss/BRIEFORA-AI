import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { AuthLayout } from './AuthLayout';
import { useAuth } from '../../context/AuthContext';
import { validateEmail } from '../../utils/authValidation';

interface ForgotPasswordPageProps {
  onNavigate: (path: string) => void;
}

export const ForgotPasswordPage: React.FC<ForgotPasswordPageProps> = ({ onNavigate }) => {
  const { requestPasswordReset, isSupabaseConfigured, configError } = useAuth();

  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | undefined>();
  const [submittedOnce, setSubmittedOnce] = useState(false);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'sent' | 'error'>('idle');
  const [serverError, setServerError] = useState<string | null>(null);
  const [sentEmail, setSentEmail] = useState('');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === 'submitting') return;

    setSubmittedOnce(true);
    setServerError(null);
    const error = validateEmail(email);
    setEmailError(error);

    if (error) {
      setStatus('error');
      return;
    }

    setStatus('submitting');
    const capturedEmail = email.trim();
    const result = await requestPasswordReset(capturedEmail);

    if (result.error) {
      setServerError(result.error);
      setStatus('error');
      return;
    }

    setSentEmail(capturedEmail);
    setStatus('sent');
  };

  return (
    <AuthLayout
      title="Reset your password"
      description="Enter your account email address and we will send a secure password recovery link."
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
            Back to Sign In
          </a>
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
      {status === 'sent' ? (
        <div
          role="status"
          className="rounded-xl border border-[#D4AF6A]/40 bg-[#080E1F] p-5 text-sm"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#D4AF6A]" aria-hidden="true" />
            <div>
              <p className="font-display text-base font-semibold text-[#F8F3EA]">
                Recovery link sent
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#B2BDD0] sm:text-sm">
                If an account exists for{' '}
                <span className="font-medium text-[#EADBC2]">{sentEmail}</span>, password reset
                instructions have been dispatched. Open the recovery link in your email to set a new
                password.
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
              className="inline-flex min-h-[42px] flex-1 items-center justify-center rounded-lg border border-[#E8D5B5]/25 px-4 text-xs font-medium text-[#F4EFE6] transition-colors hover:border-[#D4AF6A]/45 hover:bg-white/[0.04] focus-visible:outline-2 focus-visible:outline-[#D4AF6A] cursor-pointer"
            >
              Send to Another Email
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/login')}
              className="inline-flex min-h-[42px] flex-1 items-center justify-center rounded-lg bg-[#D4AF6A] px-4 text-xs font-semibold text-[#070B16] transition-colors hover:bg-[#E2BF7D] focus-visible:outline-2 focus-visible:outline-[#F8F3EA] cursor-pointer"
            >
              Back to Sign In
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {((!isSupabaseConfigured && configError) || status === 'error') && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-[#E57373]/40 bg-[#E57373]/10 px-3.5 py-2.5 text-xs text-[#F5B5B5]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {(!isSupabaseConfigured ? configError : null) ??
                  serverError ??
                  'Please enter a valid email address before submitting.'}
              </span>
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
                if (status === 'error') {
                  setStatus('idle');
                  setServerError(null);
                }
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
