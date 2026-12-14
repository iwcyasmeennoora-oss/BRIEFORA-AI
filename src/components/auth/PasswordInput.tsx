import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

interface PasswordInputProps {
  id: string;
  name: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  autoComplete?: string;
  error?: string;
  helperText?: string;
  disabled?: boolean;
}

export const PasswordInput: React.FC<PasswordInputProps> = ({
  id,
  name,
  label,
  value,
  onChange,
  onBlur,
  placeholder = '••••••••',
  autoComplete,
  error,
  helperText,
  disabled = false,
}) => {
  const [visible, setVisible] = useState(false);

  const errorId = `${id}-error`;
  const helperId = `${id}-helper`;
  const describedBy = [error ? errorId : null, helperText ? helperId : null]
    .filter(Boolean)
    .join(' ');

  return (
    <div>
      <label htmlFor={id} className="block text-xs font-medium text-[#EADBC2]">
        {label}
      </label>

      <div className="relative mt-1.5">
        <input
          id={id}
          name={name}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy || undefined}
          className={`block w-full rounded-lg border bg-[#070B16] py-2.5 pr-12 pl-3.5 text-sm text-[#F8F3EA] placeholder-[#65738E] transition-colors focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
            error
              ? 'border-[#E57373]/75 focus:border-[#E57373]'
              : 'border-white/[0.12] focus:border-[#D4AF6A]'
          }`}
        />

        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          disabled={disabled}
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          aria-pressed={visible}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg text-[#9AA6BC] transition-colors hover:text-[#F8F3EA] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#D4AF6A] disabled:cursor-not-allowed cursor-pointer"
        >
          {visible ? (
            <EyeOff className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Eye className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {helperText && !error && (
        <p id={helperId} className="mt-1.5 text-xs text-[#7F8CA6]">
          {helperText}
        </p>
      )}

      {error && (
        <p id={errorId} role="alert" className="mt-1.5 text-xs text-[#F29B9B]">
          {error}
        </p>
      )}
    </div>
  );
};
