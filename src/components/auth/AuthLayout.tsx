import React from 'react';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { Logo } from '../Logo';

interface AuthLayoutProps {
  title: string;
  description: string;
  children: React.ReactNode;
  onNavigate: (path: string) => void;
  footerContent?: React.ReactNode;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({
  title,
  description,
  children,
  onNavigate,
  footerContent,
}) => {
  return (
    <div className="flex min-h-screen flex-col bg-[#070B16] text-[#F8F9FA]">
      <header className="border-b border-white/[0.08] bg-[#070B16]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="rounded-md py-1"
            aria-label="Briefora AI Home"
          >
            <Logo />
          </a>

          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-white/[0.14] bg-[#0B1122] px-3.5 text-[13px] font-medium text-[#F8F9FA] shadow-[0_1px_2px_rgba(32,35,41,0.03)] transition-colors duration-150 hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF6A]/40 whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Home</span>
          </a>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6 sm:py-16">
        <div className="w-full max-w-[448px]">
          <div className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-6 shadow-[0_1px_3px_rgba(32,35,41,0.04)] sm:p-9">
            <div>
              <h1 className="font-editorial text-[24px] font-semibold leading-tight tracking-[-0.025em] text-[#F8F9FA] sm:text-[26px]">
                {title}
              </h1>
              <p className="mt-2 text-[14px] leading-relaxed text-[#94A3B8]">{description}</p>
            </div>

            <div className="mt-7">{children}</div>

            {footerContent && (
              <div className="mt-6 border-t border-white/[0.08] pt-5">{footerContent}</div>
            )}
          </div>

          <div className="mt-5 flex items-center justify-center gap-2 text-center text-[12px] text-[#8F99AA]">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#D4AF6A]" aria-hidden="true" />
            <span>Protected by Supabase Auth · Encrypted session management</span>
          </div>
        </div>
      </main>
    </div>
  );
};
