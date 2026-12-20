import React from 'react';
import { AlertCircle, CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';

export const cardCls = 'rounded-xl border border-white/[0.08] bg-[#0B1122]';
export const subtlePanelCls = 'rounded-xl border border-white/[0.08] bg-[#0E1529]/80';

export const btnPrimaryCls =
  'inline-flex items-center justify-center gap-2 rounded-lg bg-[#D4AF6A] px-4 py-2.5 text-[13.5px] font-semibold text-[#070B16] transition-colors duration-150 hover:bg-[#E0BF7E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF6A]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070B16] disabled:cursor-not-allowed disabled:opacity-55 whitespace-nowrap shrink-0 cursor-pointer';

export const btnSecondaryCls =
  'inline-flex items-center justify-center gap-2 rounded-lg border border-white/[0.14] bg-[#0B1122] px-4 py-2.5 text-[13.5px] font-medium text-[#F8F9FA] transition-colors duration-150 hover:border-[#D4AF6A]/45 hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF6A]/40 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070B16] disabled:cursor-not-allowed disabled:opacity-55 whitespace-nowrap shrink-0 cursor-pointer';

export const btnGhostCls =
  'inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-[13px] font-medium text-[#A0A8B8] transition-colors duration-150 hover:bg-white/[0.06] hover:text-[#F8F9FA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF6A]/35 disabled:cursor-not-allowed disabled:opacity-55 whitespace-nowrap shrink-0 cursor-pointer';

export const btnDangerCls =
  'inline-flex items-center justify-center gap-2 rounded-lg border border-rose-400/30 bg-rose-500/10 px-4 py-2.5 text-[13.5px] font-medium text-rose-200 transition-colors duration-150 hover:bg-rose-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400/40 disabled:cursor-not-allowed disabled:opacity-55 whitespace-nowrap shrink-0 cursor-pointer';

export const inputCls =
  'w-full rounded-lg border border-white/[0.12] bg-[#070B16] px-3.5 py-2.5 text-[14px] text-[#F8F9FA] placeholder:text-[#667085] transition-colors focus:border-[#D4AF6A] focus:outline-none focus:ring-2 focus:ring-[#D4AF6A]/20 disabled:bg-white/[0.03] disabled:text-[#8F99AA]';

export const selectCls =
  'w-full rounded-lg border border-white/[0.12] bg-[#070B16] px-3.5 py-2.5 text-[14px] text-[#F8F9FA] transition-colors focus:border-[#D4AF6A] focus:outline-none focus:ring-2 focus:ring-[#D4AF6A]/20 disabled:bg-white/[0.03] disabled:text-[#8F99AA]';

export const textareaCls =
  'w-full rounded-lg border border-white/[0.12] bg-[#070B16] px-3.5 py-2.5 text-[14px] leading-relaxed text-[#F8F9FA] placeholder:text-[#667085] transition-colors focus:border-[#D4AF6A] focus:outline-none focus:ring-2 focus:ring-[#D4AF6A]/20 disabled:bg-white/[0.03] disabled:text-[#8F99AA]';

export const labelCls = 'mb-1.5 block text-[13px] font-medium text-[#E2E8F0]';

export const sectionEyebrowCls = 'font-mono text-[11px] font-medium tracking-[0.14em] uppercase text-[#D4AF6A]';

export interface AlertBannerProps {
  tone: 'error' | 'success' | 'warning' | 'info';
  title?: string;
  children: React.ReactNode;
  onDismiss?: () => void;
  className?: string;
}

const ALERT_STYLES = {
  error: {
    wrap: 'border-rose-400/30 bg-rose-500/10 text-rose-200',
    icon: AlertCircle,
  },
  success: {
    wrap: 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200',
    icon: CheckCircle2,
  },
  warning: {
    wrap: 'border-[#D4AF6A]/35 bg-[#D4AF6A]/10 text-[#F3D9A4]',
    icon: AlertTriangle,
  },
  info: {
    wrap: 'border-white/[0.14] bg-white/[0.04] text-[#CBD5E1]',
    icon: Info,
  },
};

export const AlertBanner: React.FC<AlertBannerProps> = ({
  tone,
  title,
  children,
  onDismiss,
  className = '',
}) => {
  const style = ALERT_STYLES[tone];
  const Icon = style.icon;
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-3 rounded-lg border px-4 py-3 text-[13.5px] leading-relaxed ${style.wrap} ${className}`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="min-w-0 flex-1">
        {title && <p className="font-medium text-inherit">{title}</p>}
        <div className={title ? 'mt-0.5' : ''}>{children}</div>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss message"
          className="rounded p-1 text-current opacity-65 transition-opacity hover:opacity-100 cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
};

export interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
  className?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  eyebrow,
  title,
  description,
  actions,
  className = '',
}) => (
  <div
    className={`flex flex-col gap-4 border-b border-white/[0.08] pb-6 sm:flex-row sm:items-end sm:justify-between ${className}`}
  >
    <div className="min-w-0 max-w-2xl">
      {eyebrow && (
        <p className="mb-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#D4AF6A]">
          {eyebrow}
        </p>
      )}
      <h1 className="font-editorial text-[28px] font-normal leading-tight text-[#F8F9FA] sm:text-[34px]">
        {title}
      </h1>
      {description && (
        <p className="mt-1.5 text-[14.5px] leading-relaxed text-[#94A3B8]">
          {description}
        </p>
      )}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
  </div>
);

export interface EmptyStateProps {
  icon?: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon,
  title,
  description,
  action,
  className = '',
}) => (
  <div
    className={`flex flex-col items-center justify-center rounded-xl border border-white/[0.08] bg-[#0B1122] px-6 py-12 text-center ${className}`}
  >
    {Icon && (
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-lg border border-white/[0.1] bg-[#070B16] text-[#D4AF6A]">
        <Icon className="h-5 w-5" />
      </div>
    )}
    <h3 className="font-editorial text-[19px] font-medium text-[#F8F9FA]">{title}</h3>
    <p className="mt-1.5 max-w-md text-[13.5px] leading-relaxed text-[#8F99AA]">{description}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>
);
