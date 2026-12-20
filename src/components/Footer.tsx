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
    <footer className="bg-[#070B16] py-14 text-[13.5px] text-[#8F99AA]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 border-b border-white/[0.07] pb-10 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                onScrollToSection('home');
              }}
              className="inline-block rounded-md"
              aria-label="Briefora AI Home"
            >
              <Logo />
            </a>
            <p className="mt-3 max-w-xs text-[13.5px] leading-relaxed text-[#8F99AA]">
              Intelligent Client Brief-to-Delivery Workspace.
            </p>

            <div className="mt-5 flex items-center gap-2">
              <a
                href="https://www.linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Briefora AI on LinkedIn"
                className="flex h-8 w-8 items-center justify-center rounded-md border border-white/[0.12] bg-[#0B1122] text-[#A0A8B8] transition-colors hover:border-[#D4AF6A]/45 hover:text-[#F8F9FA]"
              >
                <Linkedin className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Briefora AI on GitHub"
                className="flex h-8 w-8 items-center justify-center rounded-md border border-white/[0.12] bg-[#0B1122] text-[#A0A8B8] transition-colors hover:border-[#D4AF6A]/45 hover:text-[#F8F9FA]"
              >
                <Github className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href="#home"
                onClick={(e) => {
                  e.preventDefault();
                  onScrollToSection('home');
                }}
                aria-label="Briefora AI Platform"
                className="flex h-8 w-8 items-center justify-center rounded-md border border-white/[0.12] bg-[#0B1122] text-[#A0A8B8] transition-colors hover:border-[#D4AF6A]/45 hover:text-[#F8F9FA]"
              >
                <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-2 lg:col-start-7">
            <h3 className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#D4AF6A]">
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
                  className="transition-colors hover:text-[#F8F9FA]"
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
                  className="transition-colors hover:text-[#F8F9FA]"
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
                  className="transition-colors hover:text-[#F8F9FA]"
                >
                  Pricing
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenDemo}
                  className="text-left transition-colors hover:text-[#F8F9FA] cursor-pointer"
                >
                  Watch Demo
                </button>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#D4AF6A]">
              Company
            </h3>
            <ul className="mt-4 space-y-2.5">
              <li>
                <a
                  href="#security"
                  onClick={(e) => {
                    e.preventDefault();
                    onScrollToSection('security');
                  }}
                  className="transition-colors hover:text-[#F8F9FA]"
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
                  className="transition-colors hover:text-[#F8F9FA]"
                >
                  FAQ
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#D4AF6A]">
              Support
            </h3>
            <ul className="mt-4 space-y-2.5">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/login')}
                  className="text-left transition-colors hover:text-[#F8F9FA] whitespace-nowrap cursor-pointer"
                >
                  Sign In
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/start-project')}
                  className="text-left transition-colors hover:text-[#F8F9FA] whitespace-nowrap cursor-pointer"
                >
                  Get Started
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-7 flex flex-col gap-2 text-[12px] text-[#667085] sm:flex-row sm:items-center sm:justify-between">
          <p>© {currentYear} BRIEFORA AI. All rights reserved.</p>
          <p>Client Brief-to-Delivery Workspace</p>
        </div>
      </div>
    </footer>
  );
};
