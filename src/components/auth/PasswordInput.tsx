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
      <label htmlFor={id} className="block text-[13px] font-medium text-[#F8F9FA]">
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
          className={`block w-full rounded-md border bg-[#0B1122] py-2.5 pr-11 pl-3.5 text-[14px] text-[#F8F9FA] placeholder:text-[#667085] transition-colors focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-[#0E1529] disabled:text-[#8F99AA] ${
            error
              ? 'border-rose-400/60 focus:border-rose-400 focus:ring-rose-400/20'
              : 'border-white/[0.14] focus:border-[#D4AF6A]/55 focus:ring-[#D4AF6A]/25'
          }`}
        />

        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          disabled={disabled}
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          aria-pressed={visible}
          className="absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-r-md text-[#8F99AA] transition-colors hover:text-[#F8F9FA] disabled:cursor-not-allowed cursor-pointer"
        >
          {visible ? (
            <EyeOff className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Eye className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {helperText && !error && (
        <p id={helperId} className="mt-1.5 text-[12px] text-[#8F99AA]">
          {helperText}
        </p>
      )}

      {error && (
        <p id={errorId} role="alert" className="mt-1.5 text-[12px] text-rose-200">
          {error}
        </p>
      )}
    </div>
  );
};
