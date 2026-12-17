import React, { useState, useEffect } from 'react';
import { AlertCircle, CheckCircle2, Loader2, Mail } from 'lucide-react';
import { AuthLayout } from './AuthLayout';
import { PasswordInput } from './PasswordInput';
import { useAuth } from '../../context/AuthContext';
import { validateEmail, validatePassword } from '../../utils/authValidation';

interface LoginPageProps {
  onNavigate: (path: string) => void;
  redirectTo?: string | null;
}

interface LoginErrors {
  email?: string;
  password?: string;
}

export function sanitizeRedirectPath(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) {
    return null;
  }
  if (trimmed === '/login' || trimmed === '/signup') {
    return null;
  }
  return trimmed;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onNavigate, redirectTo }) => {
  const {
    user,
    loading: authLoading,
    hasAgencyAccess,
    isPasswordRecovery,
    authCallbackError,
    isSupabaseConfigured,
    configError,
    signIn,
    resendConfirmationEmail,
    clearAuthCallbackError,
  } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [errors, setErrors] = useState<LoginErrors>({});
  const [submittedOnce, setSubmittedOnce] = useState(false);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'error'>('idle');
  const [serverError, setServerError] = useState<string | null>(null);
  const [resendState, setResendState] = useState<'idle' | 'sending' | 'sent'>('idle');

  const safeRedirect = sanitizeRedirectPath(redirectTo);

  useEffect(() => {
    if (authLoading || !user || isPasswordRecovery) return;
    const target = safeRedirect ?? (hasAgencyAccess ? '/app/dashboard' : '/onboarding');
    onNavigate(target);
  }, [authLoading, user, hasAgencyAccess, isPasswordRecovery, safeRedirect, onNavigate]);

  const runValidation = (nextEmail: string, nextPassword: string): LoginErrors => {
    const nextErrors: LoginErrors = {};
    const emailErr = validateEmail(nextEmail);
    const passwordErr = validatePassword(nextPassword);
    if (emailErr) nextErrors.email = emailErr;
    if (passwordErr) nextErrors.password = passwordErr;
    return nextErrors;
  };

  const handleEmailChange = (value: string) => {
    setEmail(value);
    if (authCallbackError) clearAuthCallbackError();
    if (status === 'error') {
      setStatus('idle');
      setServerError(null);
      setResendState('idle');
    }
    if (submittedOnce) {
      setErrors((prev) => ({ ...prev, email: validateEmail(value) }));
    }
  };

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    if (authCallbackError) clearAuthCallbackError();
    if (status === 'error') {
      setStatus('idle');
      setServerError(null);
    }
    if (submittedOnce) {
      setErrors((prev) => ({ ...prev, password: validatePassword(value) }));
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === 'submitting') return;

    setSubmittedOnce(true);
    setServerError(null);
    setResendState('idle');
    if (authCallbackError) clearAuthCallbackError();

    const validationErrors = runValidation(email, password);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      setStatus('error');
      return;
    }

    setStatus('submitting');
    const result = await signIn(email, password);

    if (result.error) {
      setServerError(result.error);
      setStatus('error');
      return;
    }

    setPassword('');
    setStatus('idle');
  };

  const handleResendConfirmation = async () => {
    if (!email.trim() || resendState === 'sending') return;
    setResendState('sending');
    const result = await resendConfirmationEmail(email);
    if (result.error) {
      setServerError(result.error);
      setResendState('idle');
      return;
    }
    setResendState('sent');
  };

  const showResendOption = Boolean(
    serverError && /confirm your email/i.test(serverError) && validateEmail(email) === undefined
  );

  if (authLoading) {
    return (
      <AuthLayout
        title="Welcome back"
        description="Restoring your authenticated workspace session..."
        onNavigate={onNavigate}
      >
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <Loader2 className="h-6 w-6 animate-spin text-[#D4AF6A]" aria-hidden="true" />
          <p className="mt-3 text-xs text-[#9AA6BC]">Checking active session…</p>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Welcome back"
      description="Sign in to access client briefs, AI-structured project plans, and delivery portals."
      onNavigate={onNavigate}
      footerContent={
        <div className="flex flex-col gap-3 text-center text-xs text-[#9AA6BC] sm:flex-row sm:items-center sm:justify-between sm:text-left">
          <div>
            <span>New to BRIEFORA AI? </span>
            <a
              href="/signup"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/signup');
              }}
              className="font-medium text-[#D4AF6A] transition-colors hover:text-[#EADBC2] focus-visible:outline-2 focus-visible:outline-[#D4AF6A]"
            >
              Create Account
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
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {((!isSupabaseConfigured && configError) || authCallbackError || status === 'error') && (
          <div
            role="alert"
            className="rounded-lg border border-[#E57373]/40 bg-[#E57373]/10 px-3.5 py-2.5 text-xs text-[#F5B5B5]"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {(!isSupabaseConfigured ? configError : null) ??
                  serverError ??
                  authCallbackError ??
                  'Please review the highlighted fields before signing in.'}
              </span>
            </div>

            {showResendOption && (
              <div className="mt-2.5 border-t border-[#E57373]/25 pt-2">
                {resendState === 'sent' ? (
                  <p className="inline-flex items-center gap-1.5 text-[#EADBC2]">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#D4AF6A]" aria-hidden="true" />
                    <span>Confirmation email re-sent. Check your inbox.</span>
                  </p>
                ) : (
                  <button
                    type="button"
                    onClick={handleResendConfirmation}
                    disabled={resendState === 'sending'}
                    className="inline-flex items-center gap-1.5 font-medium text-[#EADBC2] underline-offset-2 hover:underline disabled:opacity-60 cursor-pointer"
                  >
                    <Mail className="h-3.5 w-3.5 text-[#D4AF6A]" aria-hidden="true" />
                    <span>
                      {resendState === 'sending'
                        ? 'Sending confirmation email…'
                        : 'Resend confirmation email'}
                    </span>
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* Email */}
        <div>
          <label htmlFor="login-email" className="block text-xs font-medium text-[#EADBC2]">
            Email address
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => handleEmailChange(e.target.value)}
            onBlur={() => {
              if (email) setErrors((prev) => ({ ...prev, email: validateEmail(email) }));
            }}
            placeholder="alex@agency.com"
            autoComplete="email"
            disabled={status === 'submitting'}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'login-email-error' : undefined}
            className={`mt-1.5 block w-full rounded-lg border bg-[#070B16] px-3.5 py-2.5 text-sm text-[#F8F3EA] placeholder-[#65738E] transition-colors focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
              errors.email
                ? 'border-[#E57373]/75 focus:border-[#E57373]'
                : 'border-white/[0.12] focus:border-[#D4AF6A]'
            }`}
          />
          {errors.email && (
            <p id="login-email-error" role="alert" className="mt-1.5 text-xs text-[#F29B9B]">
              {errors.email}
            </p>
          )}
        </div>

        {/* Password */}
        <PasswordInput
          id="login-password"
          name="password"
          label="Password"
          value={password}
          onChange={handlePasswordChange}
          onBlur={() => {
            if (password) setErrors((prev) => ({ ...prev, password: validatePassword(password) }));
          }}
          autoComplete="current-password"
          error={errors.password}
          disabled={status === 'submitting'}
        />

        {/* Remember Me & Forgot Password */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <label
            htmlFor="login-remember"
            className="inline-flex min-h-[36px] items-center gap-2.5 text-xs text-[#B2BDD0] cursor-pointer select-none"
          >
            <input
              id="login-remember"
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              disabled={status === 'submitting'}
              className="h-4 w-4 rounded border border-white/25 bg-[#070B16] accent-[#D4AF6A] focus-visible:outline-2 focus-visible:outline-[#D4AF6A]"
            />
            <span>Keep me signed in</span>
          </label>

          <a
            href="/forgot-password"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/forgot-password');
            }}
            className="py-1.5 text-xs font-medium text-[#D4AF6A] transition-colors hover:text-[#EADBC2] focus-visible:outline-2 focus-visible:outline-[#D4AF6A] whitespace-nowrap"
          >
            Forgot password?
          </a>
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
              <span>Signing In…</span>
            </>
          ) : (
            <span>Sign In</span>
          )}
        </button>
      </form>
    </AuthLayout>
  );
};
