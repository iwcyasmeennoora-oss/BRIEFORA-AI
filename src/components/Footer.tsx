import React from 'react';
import { Linkedin, Github, Globe } from 'lucide-react';
import { Logo } from './Logo';

interface FooterProps {
  onNavigate: (path: string) => void;
  onScrollToSection: (sectionId: string) => void;
  onOpenDemo: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  onScrollToSection,
  onOpenDemo,
}) => {
  const currentYear = 2026;

  return (
    <footer className="bg-[#060913] pt-16 pb-12 text-sm text-[#8E9BB3]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 border-b border-white/[0.07] pb-12 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                onScrollToSection('home');
              }}
              className="inline-block rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AF6A]"
              aria-label="BRIEFORA AI Home"
            >
              <Logo />
            </a>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#94A1B8]">
              Intelligent client brief-to-delivery workspace designed for digital agencies that
              value clarity, scope discipline, and white-glove execution.
            </p>

            {/* Social Links */}
            <div className="mt-6 flex items-center gap-3">
              <a
                href="https://www.linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="BRIEFORA AI on LinkedIn"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/[0.08] bg-[#0B1122] text-[#A8B4CA] transition-colors hover:border-[#D4AF6A]/40 hover:text-[#EADBC2] focus-visible:outline-2 focus-visible:outline-[#D4AF6A]"
              >
                <Linkedin className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="BRIEFORA AI on GitHub"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/[0.08] bg-[#0B1122] text-[#A8B4CA] transition-colors hover:border-[#D4AF6A]/40 hover:text-[#EADBC2] focus-visible:outline-2 focus-visible:outline-[#D4AF6A]"
              >
                <Github className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="#home"
                onClick={(e) => {
                  e.preventDefault();
                  onScrollToSection('home');
                }}
                aria-label="BRIEFORA AI Web Platform"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/[0.08] bg-[#0B1122] text-[#A8B4CA] transition-colors hover:border-[#D4AF6A]/40 hover:text-[#EADBC2] focus-visible:outline-2 focus-visible:outline-[#D4AF6A]"
              >
                <Globe className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Product Links */}
          <div className="lg:col-span-2 lg:col-start-6">
            <h3 className="font-display text-xs font-semibold tracking-[0.12em] text-[#EADBC2] uppercase">
              Product
            </h3>
            <ul className="mt-4 space-y-2.5">
              <li>
                <a
                  href="#features"
                  onClick={(e) => {
                    e.preventDefault();
                    onScrollToSection('features');
                  }}
                  className="transition-colors hover:text-[#F8F3EA] focus-visible:outline-2 focus-visible:outline-[#D4AF6A]"
                >
                  Features
                </a>
              </li>
              <li>
                <a
                  href="#how-it-works"
                  onClick={(e) => {
                    e.preventDefault();
                    onScrollToSection('how-it-works');
                  }}
                  className="transition-colors hover:text-[#F8F3EA] focus-visible:outline-2 focus-visible:outline-[#D4AF6A]"
                >
                  How It Works
                </a>
              </li>
              <li>
                <a
                  href="#pricing"
                  onClick={(e) => {
                    e.preventDefault();
                    onScrollToSection('pricing');
                  }}
                  className="transition-colors hover:text-[#F8F3EA] focus-visible:outline-2 focus-visible:outline-[#D4AF6A]"
                >
                  Pricing
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenDemo}
                  className="text-left transition-colors hover:text-[#F8F3EA] focus-visible:outline-2 focus-visible:outline-[#D4AF6A] cursor-pointer"
                >
                  Interactive Demo
                </button>
              </li>
            </ul>
          </div>

          {/* Company Links */}
          <div className="lg:col-span-2">
            <h3 className="font-display text-xs font-semibold tracking-[0.12em] text-[#EADBC2] uppercase">
              Company
            </h3>
            <ul className="mt-4 space-y-2.5">
              <li>
                <a
                  href="#home"
                  onClick={(e) => {
                    e.preventDefault();
                    onScrollToSection('home');
                  }}
                  className="transition-colors hover:text-[#F8F3EA] focus-visible:outline-2 focus-visible:outline-[#D4AF6A]"
                >
                  Overview
                </a>
              </li>
              <li>
                <a
                  href="#security"
                  onClick={(e) => {
                    e.preventDefault();
                    onScrollToSection('security');
                  }}
                  className="transition-colors hover:text-[#F8F3EA] focus-visible:outline-2 focus-visible:outline-[#D4AF6A]"
                >
                  Privacy & Access
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/start-project')}
                  className="text-left transition-colors hover:text-[#F8F3EA] focus-visible:outline-2 focus-visible:outline-[#D4AF6A] cursor-pointer"
                >
                  Start a Project
                </button>
              </li>
            </ul>
          </div>

          {/* Support Links */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-xs font-semibold tracking-[0.12em] text-[#EADBC2] uppercase">
              Support
            </h3>
            <ul className="mt-4 space-y-2.5">
              <li>
                <a
                  href="#faq"
                  onClick={(e) => {
                    e.preventDefault();
                    onScrollToSection('faq');
                  }}
                  className="transition-colors hover:text-[#F8F3EA] focus-visible:outline-2 focus-visible:outline-[#D4AF6A]"
                >
                  Frequently Asked Questions
                </a>
              </li>
              <li>
                <a
                  href="#security"
                  onClick={(e) => {
                    e.preventDefault();
                    onScrollToSection('security');
                  }}
                  className="transition-colors hover:text-[#F8F3EA] focus-visible:outline-2 focus-visible:outline-[#D4AF6A]"
                >
                  Security Standards
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/login')}
                  className="text-left transition-colors hover:text-[#F8F3EA] focus-visible:outline-2 focus-visible:outline-[#D4AF6A] cursor-pointer"
                >
                  Agency Sign In
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 text-xs text-[#738099] sm:flex-row sm:items-center sm:justify-between">
          <p>© {currentYear} BRIEFORA AI. All rights reserved.</p>
          <p>Intelligent Client Brief-to-Delivery Workspace</p>
        </div>
      </div>
    </footer>
  );
};
