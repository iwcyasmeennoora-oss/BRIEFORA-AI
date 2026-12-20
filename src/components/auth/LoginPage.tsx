import React, { useState, useEffect } from 'react';
import { AlertCircle, Loader2 } from 'lucide-react';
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
    clearAuthCallbackError,
  } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [errors, setErrors] = useState<LoginErrors>({});
  const [submittedOnce, setSubmittedOnce] = useState(false);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'error'>('idle');
  const [serverError, setServerError] = useState<string | null>(null);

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

  if (authLoading) {
    return (
      <AuthLayout
        title="Welcome back"
        description="Restoring your authenticated workspace session..."
        onNavigate={onNavigate}
      >
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <Loader2 className="h-6 w-6 animate-spin text-[#D4AF6A]" aria-hidden="true" />
          <p className="mt-3 text-[13px] text-[#94A3B8]">Checking active session…</p>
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
        <div className="flex flex-col gap-2.5 text-center text-[13px] text-[#94A3B8] sm:flex-row sm:items-center sm:justify-between sm:text-left">
          <div>
            <span>New to Briefora AI? </span>
            <a
              href="/signup"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/signup');
              }}
              className="font-medium text-[#D4AF6A] hover:underline"
            >
              Create account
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
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {((!isSupabaseConfigured && configError) || authCallbackError || status === 'error') && (
          <div
            role="alert"
            className="rounded-md border border-rose-400/30 bg-rose-500/10 px-3.5 py-2.5 text-[13px] text-rose-200"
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
          </div>
        )}

        <div>
          <label htmlFor="login-email" className="block text-[13px] font-medium text-[#F8F9FA]">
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
            className={`mt-1.5 block w-full rounded-md border bg-[#0B1122] px-3.5 py-2.5 text-[14px] text-[#F8F9FA] placeholder:text-[#667085] transition-colors focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-[#0E1529] ${
              errors.email
                ? 'border-rose-400/60 focus:border-rose-400 focus:ring-rose-400/20'
                : 'border-white/[0.14] focus:border-[#D4AF6A]/55 focus:ring-[#D4AF6A]/25'
            }`}
          />
          {errors.email && (
            <p id="login-email-error" role="alert" className="mt-1.5 text-[12px] text-rose-200">
              {errors.email}
            </p>
          )}
        </div>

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

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <label
            htmlFor="login-remember"
            className="inline-flex min-h-[34px] items-center gap-2 text-[13px] text-[#CBD5E1] cursor-pointer select-none"
          >
            <input
              id="login-remember"
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              disabled={status === 'submitting'}
              className="h-4 w-4 rounded border-white/[0.14] accent-[#D4AF6A]"
            />
            <span>Keep me signed in</span>
          </label>

          <a
            href="/forgot-password"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/forgot-password');
            }}
            className="text-[13px] font-medium text-[#D4AF6A] hover:underline whitespace-nowrap"
          >
            Forgot password?
          </a>
        </div>

        <button
          type="submit"
          disabled={status === 'submitting'}
          className="mt-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#D4AF6A] px-5 text-[14px] font-medium text-[#070B16] transition-colors hover:bg-[#E0BF7E] disabled:cursor-not-allowed disabled:opacity-65 cursor-pointer"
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
