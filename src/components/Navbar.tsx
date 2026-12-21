import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LogOut, Menu, X } from 'lucide-react';
import { NAV_LINKS } from '../data/landingData';
import { useAuth } from '../context/AuthContext';
import { Logo } from './Logo';
import { LUXURY_EASE, ScrollProgressRule } from './ui/MotionPrimitives';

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
    const handleScroll = () => setScrolled(window.scrollY > 12);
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
      className={`sticky top-0 z-40 w-full transition-all duration-300 ${
        scrolled
          ? 'bg-[#070B16]/95 backdrop-blur-md border-b border-white/[0.08] shadow-[0_10px_30px_-20px_rgba(0,0,0,0.8)]'
          : 'bg-[#070B16]/80 backdrop-blur-md border-b border-white/[0.05]'
      }`}
    >
      <ScrollProgressRule />
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('home');
          }}
          className="rounded-md py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF6A]/50"
          aria-label="Briefora AI Home"
        >
          <Logo />
        </a>

        <nav className="hidden lg:flex items-center gap-8" aria-label="Primary Navigation">
          {NAV_LINKS.map((item) => (
            <a
              key={item.sectionId}
              href={`#${item.sectionId}`}
              onClick={(e) => {
                e.preventDefault();
                handleNavClick(item.sectionId);
              }}
              className="py-2 text-[13.5px] font-medium text-[#A0A8B8] transition-colors duration-150 hover:text-[#F8F9FA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF6A]/40 rounded whitespace-nowrap shrink-0"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          {!authLoading && user ? (
            <>
              <button
                type="button"
                onClick={() => onNavigate(workspacePath)}
                className="inline-flex h-9 items-center justify-center rounded-md px-3.5 text-[13.5px] font-medium text-[#E2E8F0] transition-colors duration-150 hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF6A]/40 whitespace-nowrap shrink-0 cursor-pointer"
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
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md border border-white/[0.14] bg-transparent px-3 text-[13px] font-medium text-[#CBD5E1] transition-colors duration-150 hover:border-[#D4AF6A]/45 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF6A]/40 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('/login')}
              disabled={authLoading}
              className="inline-flex h-9 items-center justify-center rounded-md px-3.5 text-[13.5px] font-medium text-[#E2E8F0] transition-colors duration-150 hover:bg-white/[0.06] hover:text-white disabled:opacity-55 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign In
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate('/start-project')}
            className="inline-flex h-9 items-center justify-center rounded-md bg-[#D4AF6A] px-4 text-[13.5px] font-semibold text-[#070B16] transition-colors duration-150 hover:bg-[#E0BF7E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF6A]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070B16] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Start Your Project
          </button>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation-drawer"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/[0.14] text-[#F8F9FA] transition-colors hover:bg-white/[0.06] lg:hidden cursor-pointer"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence initial={false}>
        {mobileOpen && (
          <motion.div
            id="mobile-navigation-drawer"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: LUXURY_EASE }}
            className="overflow-hidden border-t border-white/[0.08] bg-[#070B16] lg:hidden"
          >
            <div className="px-4 py-5 sm:px-6">
              <nav className="flex flex-col gap-1" aria-label="Mobile Navigation">
                {NAV_LINKS.map((item) => (
                  <a
                    key={item.sectionId}
                    href={`#${item.sectionId}`}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(item.sectionId);
                    }}
                    className="flex min-h-[44px] items-center rounded-md px-3 text-[15px] font-medium text-[#A0A8B8] transition-colors hover:bg-white/[0.06] hover:text-white"
                  >
                    {item.label}
                  </a>
                ))}
              </nav>

              <div className="mt-4 flex flex-col gap-2.5 border-t border-white/[0.08] pt-4 sm:flex-row">
                {!authLoading && user ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        onNavigate(workspacePath);
                      }}
                      className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-md border border-white/[0.14] bg-[#0B1122] px-4 text-sm font-medium text-[#F8F9FA] hover:bg-white/[0.06] cursor-pointer"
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
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md border border-white/[0.14] px-4 text-sm font-medium text-[#CBD5E1] hover:bg-white/[0.06] cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" />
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
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-md border border-white/[0.14] bg-[#0B1122] px-4 text-sm font-medium text-[#F8F9FA] hover:bg-white/[0.06] cursor-pointer"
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
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-md bg-[#D4AF6A] px-5 text-sm font-semibold text-[#070B16] hover:bg-[#E0BF7E] cursor-pointer"
                >
                  Start Your Project
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
