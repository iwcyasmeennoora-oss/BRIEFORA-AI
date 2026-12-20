import React, { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { AuthLayout } from './AuthLayout';
import { PasswordInput } from './PasswordInput';
import { useAuth } from '../../context/AuthContext';
import {
  MIN_PASSWORD_LENGTH,
  validatePassword,
  validateConfirmPassword,
} from '../../utils/authValidation';

interface ResetPasswordPageProps {
  onNavigate: (path: string) => void;
}

interface ResetErrors {
  newPassword?: string;
  confirmPassword?: string;
}

function readRecoveryUrlError(): string | null {
  if (typeof window === 'undefined') return null;
  const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  const searchParams = new URLSearchParams(window.location.search);
  const errorDesc =
    hashParams.get('error_description') ?? searchParams.get('error_description');
  if (errorDesc) {
    return errorDesc.replace(/\+/g, ' ');
  }
  return null;
}

export const ResetPasswordPage: React.FC<ResetPasswordPageProps> = ({ onNavigate }) => {
  const {
    session,
    loading: authLoading,
    hasAgencyAccess,
    isSupabaseConfigured,
    configError,
    updatePassword,
    clearPasswordRecovery,
  } = useAuth();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<ResetErrors>({});
  const [submittedOnce, setSubmittedOnce] = useState(false);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'updated' | 'error'>('idle');
  const [serverError, setServerError] = useState<string | null>(null);

  const urlRecoveryError = useMemo(() => readRecoveryUrlError(), []);

  const runValidation = (nextPassword: string, nextConfirm: string): ResetErrors => {
    const nextErrors: ResetErrors = {};
    const passErr = validatePassword(nextPassword, 'New password');
    const confirmErr = validateConfirmPassword(nextPassword, nextConfirm);
    if (passErr) nextErrors.newPassword = passErr;
    if (confirmErr) nextErrors.confirmPassword = confirmErr;
    return nextErrors;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === 'submitting') return;

    setSubmittedOnce(true);
    setServerError(null);

    const validationErrors = runValidation(newPassword, confirmPassword);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      setStatus('error');
      return;
    }

    setStatus('submitting');
    const result = await updatePassword(newPassword);

    if (result.error) {
      setServerError(result.error);
      setStatus('error');
      return;
    }

    setNewPassword('');
    setConfirmPassword('');
    clearPasswordRecovery();
    setStatus('updated');
  };

  return (
    <AuthLayout
      title="Set a new password"
      description="Choose a strong password for your Briefora AI account."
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
            href="/forgot-password"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/forgot-password');
            }}
            className="text-[#8F99AA] hover:text-[#F8F9FA]"
          >
            Request another reset link
          </a>
        </div>
      }
    >
      {authLoading ? (
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <Loader2 className="h-6 w-6 animate-spin text-[#D4AF6A]" aria-hidden="true" />
          <p className="mt-3 text-[13px] text-[#94A3B8]">Verifying password recovery session…</p>
        </div>
      ) : status === 'updated' ? (
        <div
          role="status"
          className="rounded-lg border border-emerald-400/30 bg-emerald-500/10 p-5 text-[13.5px]"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-200" aria-hidden="true" />
            <div>
              <p className="font-editorial text-[15px] font-semibold text-[#F8F9FA]">
                Password updated
              </p>
              <p className="mt-2 text-[13px] leading-relaxed text-[#CBD5E1]">
                Your Briefora AI password has been updated securely. You can continue directly into
                your workspace.
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={() => onNavigate(hasAgencyAccess ? '/app/dashboard' : '/onboarding')}
              className="inline-flex h-10 flex-1 items-center justify-center rounded-md bg-[#D4AF6A] px-4 text-[13px] font-medium text-[#070B16] hover:bg-[#E0BF7E] cursor-pointer"
            >
              Continue to Workspace
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="inline-flex h-10 flex-1 items-center justify-center rounded-md border border-white/[0.14] bg-[#0B1122] px-4 text-[13px] font-medium text-[#F8F9FA] hover:bg-white/[0.06] cursor-pointer"
            >
              Return Home
            </button>
          </div>
        </div>
      ) : !session ? (
        <div
          role="alert"
          className="rounded-lg border border-rose-400/30 bg-rose-500/10 p-5 text-[13.5px]"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-200" aria-hidden="true" />
            <div>
              <p className="font-editorial text-[15px] font-semibold text-[#F8F9FA]">
                Recovery link required
              </p>
              <p className="mt-2 text-[13px] leading-relaxed text-rose-200">
                {(!isSupabaseConfigured ? configError : null) ??
                  urlRecoveryError ??
                  'No active password recovery session was found, or your reset link has expired. Request a new password reset email to continue.'}
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={() => onNavigate('/forgot-password')}
              className="inline-flex h-10 flex-1 items-center justify-center rounded-md bg-[#D4AF6A] px-4 text-[13px] font-medium text-[#070B16] hover:bg-[#E0BF7E] cursor-pointer"
            >
              Request Reset Link
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/login')}
              className="inline-flex h-10 flex-1 items-center justify-center rounded-md border border-white/[0.14] bg-[#0B1122] px-4 text-[13px] font-medium text-[#F8F9FA] hover:bg-white/[0.06] cursor-pointer"
            >
              Back to Sign In
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {status === 'error' && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-md border border-rose-400/30 bg-rose-500/10 px-3.5 py-2.5 text-[13px] text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {serverError ?? 'Please confirm both password fields meet the requirements below.'}
              </span>
            </div>
          )}

          <PasswordInput
            id="reset-new-password"
            name="newPassword"
            label="New password"
            value={newPassword}
            onChange={(value) => {
              setNewPassword(value);
              if (status === 'error') {
                setStatus('idle');
                setServerError(null);
              }
              if (submittedOnce) {
                setErrors((prev) => ({
                  ...prev,
                  newPassword: validatePassword(value, 'New password'),
                  confirmPassword: confirmPassword
                    ? validateConfirmPassword(value, confirmPassword)
                    : prev.confirmPassword,
                }));
              }
            }}
            onBlur={() => {
              if (newPassword) {
                setErrors((prev) => ({
                  ...prev,
                  newPassword: validatePassword(newPassword, 'New password'),
                }));
              }
            }}
            autoComplete="new-password"
            helperText={`Use at least ${MIN_PASSWORD_LENGTH} characters.`}
            error={errors.newPassword}
            disabled={status === 'submitting'}
          />

          <PasswordInput
            id="reset-confirm-password"
            name="confirmPassword"
            label="Confirm new password"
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
                  confirmPassword: validateConfirmPassword(newPassword, value),
                }));
              }
            }}
            onBlur={() => {
              if (confirmPassword) {
                setErrors((prev) => ({
                  ...prev,
                  confirmPassword: validateConfirmPassword(newPassword, confirmPassword),
                }));
              }
            }}
            autoComplete="new-password"
            error={errors.confirmPassword}
            disabled={status === 'submitting'}
          />

          <button
            type="submit"
            disabled={status === 'submitting'}
            className="mt-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#D4AF6A] px-5 text-[14px] font-medium text-[#070B16] transition-colors hover:bg-[#E0BF7E] disabled:cursor-not-allowed disabled:opacity-65 cursor-pointer"
          >
            {status === 'submitting' ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Updating Password…</span>
              </>
            ) : (
              <span>Update Password</span>
            )}
          </button>
        </form>
      )}
    </AuthLayout>
  );
};
