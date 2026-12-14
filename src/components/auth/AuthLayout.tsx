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
    <div className="relative flex min-h-screen flex-col bg-[#070B16] text-[#F4EFE6]">
      {/* Subtle ambient champagne radiance */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 h-[380px] w-[680px] rounded-full bg-[#D4AF6A]/[0.05] blur-[120px]"
      />

      {/* Minimal Auth Top Bar */}
      <header className="relative z-10 border-b border-white/[0.07] bg-[#070B16]/90 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="rounded-md py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AF6A]"
            aria-label="BRIEFORA AI Home"
          >
            <Logo />
          </a>

          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/10 px-3.5 text-xs font-medium text-[#D6DFEE] transition-colors hover:border-[#D4AF6A]/45 hover:text-[#F8F3EA] focus-visible:outline-2 focus-visible:outline-[#D4AF6A] whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Return to Homepage</span>
          </a>
        </div>
      </header>

      {/* Centered Auth Card */}
      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-10 sm:px-6 sm:py-14">
        <div className="w-full max-w-[460px]">
          <div className="rounded-2xl border border-[#E8D5B5]/18 bg-[#0B1122] p-6 shadow-[0_28px_80px_-24px_rgba(0,0,0,0.85)] sm:p-9">
            {/* Heading Block */}
            <div>
              <h1 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#F8F3EA] sm:text-[28px]">
                {title}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#A8B4CA]">{description}</p>
            </div>

            {/* Form / State Content */}
            <div className="mt-7">{children}</div>

            {/* Optional Card Footer Links */}
            {footerContent && (
              <div className="mt-6 border-t border-white/[0.08] pt-5">{footerContent}</div>
            )}
          </div>

          {/* Quiet Security & Demo Notice */}
          <div className="mt-5 flex items-center justify-center gap-2 text-center text-xs text-[#7F8CA6]">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#D4AF6A]" aria-hidden="true" />
            <span>Demo UI Preview · No credentials or sessions are persisted.</span>
          </div>
        </div>
      </main>
    </div>
  );
};
