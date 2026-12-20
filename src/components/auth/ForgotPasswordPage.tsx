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
        <div className="flex flex-col gap-2.5 text-center text-[13px] text-[#94A3B8] sm:flex-row sm:items-center sm:justify-between sm:text-left">
          <a
            href="/login"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/login');
            }}
            className="font-medium text-[#D4AF6A] hover:underline"
          >
            Back to Sign In
          </a>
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
      {status === 'sent' ? (
        <div
          role="status"
          className="rounded-lg border border-emerald-400/30 bg-emerald-500/10 p-5 text-[13.5px]"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-200" aria-hidden="true" />
            <div>
              <p className="font-editorial text-[15px] font-semibold text-[#F8F9FA]">
                Recovery link sent
              </p>
              <p className="mt-2 text-[13px] leading-relaxed text-[#CBD5E1]">
                If an account exists for{' '}
                <span className="font-medium text-[#F8F9FA]">{sentEmail}</span>, password reset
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
              className="inline-flex h-10 flex-1 items-center justify-center rounded-md border border-white/[0.14] bg-[#0B1122] px-4 text-[13px] font-medium text-[#F8F9FA] hover:bg-white/[0.06] cursor-pointer"
            >
              Send to Another Email
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/login')}
              className="inline-flex h-10 flex-1 items-center justify-center rounded-md bg-[#D4AF6A] px-4 text-[13px] font-medium text-[#070B16] hover:bg-[#E0BF7E] cursor-pointer"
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
              className="flex items-start gap-2.5 rounded-md border border-rose-400/30 bg-rose-500/10 px-3.5 py-2.5 text-[13px] text-rose-200"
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
            <label htmlFor="forgot-email" className="block text-[13px] font-medium text-[#F8F9FA]">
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
              className={`mt-1.5 block w-full rounded-md border bg-[#0B1122] px-3.5 py-2.5 text-[14px] text-[#F8F9FA] placeholder:text-[#667085] transition-colors focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-[#0E1529] ${
                emailError
                  ? 'border-rose-400/60 focus:border-rose-400 focus:ring-rose-400/20'
                  : 'border-white/[0.14] focus:border-[#D4AF6A]/55 focus:ring-[#D4AF6A]/25'
              }`}
            />
            {emailError && (
              <p id="forgot-email-error" role="alert" className="mt-1.5 text-[12px] text-rose-200">
                {emailError}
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
