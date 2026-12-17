import React, { useState, useEffect } from 'react';
import { LogOut, Menu, X } from 'lucide-react';
import { NAV_LINKS } from '../data/landingData';
import { useAuth } from '../context/AuthContext';
import { Logo } from './Logo';

interface NavbarProps {
  onNavigate: (path: string) => void;
  onScrollToSection: (sectionId: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onNavigate, onScrollToSection }) => {
  const { user, loading: authLoading, hasAgencyAccess, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const workspacePath = hasAgencyAccess ? '/app/dashboard' : '/portal';
  const workspaceLabel = hasAgencyAccess ? 'Workspace' : 'Client Portal';

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 16);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleNavClick = (sectionId: string) => {
    setMobileOpen(false);
    onScrollToSection(sectionId);
  };

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-colors duration-200 ${
        scrolled
          ? 'bg-[#070B16]/94 backdrop-blur-md border-b border-[#E8D5B5]/14 shadow-[0_8px_30px_-18px_rgba(0,0,0,0.85)]'
          : 'bg-[#070B16]/75 backdrop-blur-sm border-b border-white/[0.06]'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand Wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('home');
          }}
          className="rounded-md py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AF6A]"
          aria-label="BRIEFORA AI Home"
        >
          <Logo />
        </a>

        {/* Zone 2: Primary Navigation Links */}
        <nav className="hidden lg:flex items-center gap-8" aria-label="Primary Navigation">
          {NAV_LINKS.map((item) => (
            <a
              key={item.sectionId}
              href={`#${item.sectionId}`}
              onClick={(e) => {
                e.preventDefault();
                handleNavClick(item.sectionId);
              }}
              className="group relative py-2 text-[13.5px] font-medium tracking-[0.01em] text-[#B8C2D4] transition-colors duration-150 hover:text-[#F8F3EA] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AF6A] whitespace-nowrap shrink-0"
            >
              {item.label}
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-1 h-px origin-left scale-x-0 bg-[#D4AF6A] transition-transform duration-200 group-hover:scale-x-100"
              />
            </a>
          ))}
        </nav>

        {/* Zone 3: Auth & Primary Action */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">
          {!authLoading && user ? (
            <>
              <button
                type="button"
                onClick={() => onNavigate(workspacePath)}
                className="inline-flex h-10 items-center justify-center rounded-lg px-4 text-[13.5px] font-medium text-[#EADBC2] transition-colors duration-150 hover:bg-white/[0.05] hover:text-[#F8F3EA] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF6A] whitespace-nowrap shrink-0 cursor-pointer"
              >
                {workspaceLabel}
              </button>
              <button
                type="button"
                onClick={async () => {
                  await signOut();
                  onNavigate('/login');
                }}
                aria-label="Sign out"
                title="Sign out"
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-white/10 px-3 text-[13px] font-medium text-[#B8C2D4] transition-colors duration-150 hover:border-[#D4AF6A]/45 hover:text-[#F8F3EA] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5 text-[#D4AF6A]" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('/login')}
              disabled={authLoading}
              className="inline-flex h-10 items-center justify-center rounded-lg px-4 text-[13.5px] font-medium text-[#EADBC2] transition-colors duration-150 hover:bg-white/[0.05] hover:text-[#F8F3EA] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF6A] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign In
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate('/start-project')}
            className="inline-flex h-10 items-center justify-center rounded-lg bg-[#D4AF6A] px-5 text-[13.5px] font-semibold text-[#070B16] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] transition-all duration-150 hover:bg-[#E2BF7D] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F8F3EA] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Start Your Project
          </button>
        </div>

        {/* Mobile Menu Trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation-drawer"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/10 text-[#F4EFE6] transition-colors hover:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF6A] lg:hidden cursor-pointer"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          id="mobile-navigation-drawer"
          className="border-t border-white/10 bg-[#080D1B] px-4 py-5 sm:px-6 lg:hidden"
        >
          <nav className="flex flex-col gap-1" aria-label="Mobile Navigation">
            {NAV_LINKS.map((item) => (
              <a
                key={item.sectionId}
                href={`#${item.sectionId}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.sectionId);
                }}
                className="flex min-h-[44px] items-center rounded-lg px-3 text-[15px] font-medium text-[#D6DFEE] transition-colors hover:bg-white/[0.05] hover:text-[#F8F3EA] focus-visible:outline-2 focus-visible:outline-[#D4AF6A]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="mt-4 flex flex-col gap-2.5 border-t border-white/10 pt-4 sm:flex-row">
            {!authLoading && user ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onNavigate(workspacePath);
                  }}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg border border-[#E8D5B5]/25 px-4 text-sm font-medium text-[#F4EFE6] transition-colors hover:bg-white/[0.05] focus-visible:outline-2 focus-visible:outline-[#D4AF6A] cursor-pointer"
                >
                  {workspaceLabel}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    setMobileOpen(false);
                    await signOut();
                    onNavigate('/login');
                  }}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-white/10 px-4 text-sm font-medium text-[#B8C2D4] transition-colors hover:bg-white/[0.05] cursor-pointer"
                >
                  <LogOut className="h-4 w-4 text-[#D4AF6A]" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onNavigate('/login');
                }}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg border border-[#E8D5B5]/25 px-4 text-sm font-medium text-[#F4EFE6] transition-colors hover:bg-white/[0.05] focus-visible:outline-2 focus-visible:outline-[#D4AF6A] cursor-pointer"
              >
                Sign In
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onNavigate('/start-project');
              }}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg bg-[#D4AF6A] px-5 text-sm font-semibold text-[#070B16] transition-colors hover:bg-[#E2BF7D] focus-visible:outline-2 focus-visible:outline-[#F8F3EA] cursor-pointer"
            >
              Start Your Project
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
