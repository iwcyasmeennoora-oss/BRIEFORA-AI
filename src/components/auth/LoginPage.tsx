import React, { useState, useRef, useEffect } from 'react';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { AuthLayout } from './AuthLayout';
import { PasswordInput } from './PasswordInput';
import { validateEmail, validatePassword } from '../../utils/authValidation';

interface LoginPageProps {
  onNavigate: (path: string) => void;
}

interface LoginErrors {
  email?: string;
  password?: string;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onNavigate }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState<LoginErrors>({});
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
    if (status === 'error') setStatus('idle');
    if (submittedOnce) {
      setErrors((prev) => ({ ...prev, email: validateEmail(value) }));
    }
  };

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    if (status === 'error') setStatus('idle');
    if (submittedOnce) {
      setErrors((prev) => ({ ...prev, password: validatePassword(value) }));
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === 'submitting') return;

    setSubmittedOnce(true);
    const validationErrors = runValidation(email, password);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      setStatus('error');
      return;
    }

    setStatus('submitting');
    const capturedEmail = email.trim();

    timerRef.current = window.setTimeout(() => {
      setDemoEmail(capturedEmail);
      setPassword('');
      setStatus('demo-success');
    }, 450);
  };

  const handleResetDemo = () => {
    setStatus('idle');
    setSubmittedOnce(false);
    setErrors({});
    setPassword('');
  };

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
      {status === 'demo-success' ? (
        <div
          role="status"
          className="rounded-xl border border-[#D4AF6A]/40 bg-[#080E1F] p-5 text-sm"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#D4AF6A]" aria-hidden="true" />
            <div>
              <p className="font-display text-base font-semibold text-[#F8F3EA]">
                Demo Mode: Sign-In Form Validated
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#B2BDD0] sm:text-sm">
                Validation passed for <span className="font-medium text-[#EADBC2]">{demoEmail}</span>
                {rememberMe ? ' (with "Remember me" checked in UI state)' : ''}. Because Phase 2 is
                frontend-only, no user session was started and no backend call was sent.
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={handleResetDemo}
              className="inline-flex min-h-[42px] flex-1 items-center justify-center rounded-lg border border-[#E8D5B5]/25 px-4 text-xs font-medium text-[#F4EFE6] transition-colors hover:border-[#D4AF6A]/45 hover:bg-white/[0.04] focus-visible:outline-2 focus-visible:outline-[#D4AF6A] cursor-pointer"
            >
              Test Another Sign In
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="inline-flex min-h-[42px] flex-1 items-center justify-center rounded-lg bg-[#D4AF6A] px-4 text-xs font-semibold text-[#070B16] transition-colors hover:bg-[#E2BF7D] focus-visible:outline-2 focus-visible:outline-[#F8F3EA] cursor-pointer"
            >
              Return to Homepage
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
              <span>Please review the highlighted fields before signing in.</span>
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
              <span>Remember me</span>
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
                <span>Validating Credentials…</span>
              </>
            ) : (
              <span>Sign In</span>
            )}
          </button>
        </form>
      )}
    </AuthLayout>
  );
};
