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
    <footer className="bg-[#050811] py-14 text-sm text-[#8E9BB3]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 border-b border-white/[0.08] pb-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-5">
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
            <p className="mt-3 max-w-xs text-sm text-[#8E9BB3]">
              Intelligent Client Brief-to-Delivery Workspace.
            </p>

            <div className="mt-5 flex items-center gap-2.5">
              <a
                href="https://www.linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="BRIEFORA AI on LinkedIn"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.08] bg-[#0A1022] text-[#A8B4CA] transition-colors hover:border-[#D4AF6A]/45 hover:text-[#EADBC2] focus-visible:outline-2 focus-visible:outline-[#D4AF6A]"
              >
                <Linkedin className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="BRIEFORA AI on GitHub"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.08] bg-[#0A1022] text-[#A8B4CA] transition-colors hover:border-[#D4AF6A]/45 hover:text-[#EADBC2] focus-visible:outline-2 focus-visible:outline-[#D4AF6A]"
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
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.08] bg-[#0A1022] text-[#A8B4CA] transition-colors hover:border-[#D4AF6A]/45 hover:text-[#EADBC2] focus-visible:outline-2 focus-visible:outline-[#D4AF6A]"
              >
                <Globe className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Product */}
          <div className="lg:col-span-2 lg:col-start-7">
            <h3 className="text-xs font-semibold tracking-[0.12em] text-[#EADBC2] uppercase">
              Product
            </h3>
            <ul className="mt-3.5 space-y-2">
              <li>
                <a
                  href="#features"
                  onClick={(e) => {
                    e.preventDefault();
                    onScrollToSection('features');
                  }}
                  className="transition-colors hover:text-[#F8F3EA]"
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
                  className="transition-colors hover:text-[#F8F3EA]"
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
                  className="transition-colors hover:text-[#F8F3EA]"
                >
                  Pricing
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenDemo}
                  className="text-left transition-colors hover:text-[#F8F3EA] cursor-pointer"
                >
                  Watch Demo
                </button>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold tracking-[0.12em] text-[#EADBC2] uppercase">
              Company
            </h3>
            <ul className="mt-3.5 space-y-2">
              <li>
                <a
                  href="#security"
                  onClick={(e) => {
                    e.preventDefault();
                    onScrollToSection('security');
                  }}
                  className="transition-colors hover:text-[#F8F3EA]"
                >
                  Security
                </a>
              </li>
              <li>
                <a
                  href="#faq"
                  onClick={(e) => {
                    e.preventDefault();
                    onScrollToSection('faq');
                  }}
                  className="transition-colors hover:text-[#F8F3EA]"
                >
                  FAQ
                </a>
              </li>
            </ul>
          </div>

          {/* Support / Account */}
          <div className="lg:col-span-1">
            <h3 className="text-xs font-semibold tracking-[0.12em] text-[#EADBC2] uppercase">
              Support
            </h3>
            <ul className="mt-3.5 space-y-2">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/login')}
                  className="text-left transition-colors hover:text-[#F8F3EA] whitespace-nowrap cursor-pointer"
                >
                  Sign In
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/start-project')}
                  className="text-left transition-colors hover:text-[#F8F3EA] whitespace-nowrap cursor-pointer"
                >
                  Get Started
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-7 flex flex-col gap-2 text-xs text-[#6E7B94] sm:flex-row sm:items-center sm:justify-between">
          <p>© {currentYear} BRIEFORA AI. All rights reserved.</p>
          <p>Client Brief-to-Delivery Workspace</p>
        </div>
      </div>
    </footer>
  );
};
