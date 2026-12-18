import React, { useState } from 'react';
import {
  CheckSquare,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Settings,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Logo } from '../Logo';

export type AgencyNavSection =
  | 'dashboard'
  | 'requests'
  | 'analysis'
  | 'projects'
  | 'tasks'
  | 'team'
  | 'settings';

interface AgencyLayoutProps {
  activeSection: AgencyNavSection;
  title: string;
  eyebrow: string;
  subtitle?: string;
  headerActions?: React.ReactNode;
  openRequestsCount?: number;
  onNavigate: (path: string) => void;
  children: React.ReactNode;
}

interface NavItemConfig {
  id: AgencyNavSection;
  label: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItemConfig[] = [
  { id: 'dashboard', label: 'Dashboard', path: '/app/dashboard', icon: LayoutDashboard },
  { id: 'requests', label: 'Client Requests', path: '/app/requests', icon: Inbox },
  { id: 'analysis', label: 'AI Brief Analysis', path: '/app/brief-analysis', icon: Sparkles },
  { id: 'projects', label: 'Projects', path: '/app/projects', icon: FolderKanban },
  { id: 'tasks', label: 'Tasks', path: '/app/tasks', icon: CheckSquare },
  { id: 'team', label: 'Team', path: '/app/team', icon: Users },
  { id: 'settings', label: 'Settings', path: '/app/settings', icon: Settings },
];

export const AgencyLayout: React.FC<AgencyLayoutProps> = ({
  activeSection,
  title,
  eyebrow,
  subtitle,
  headerActions,
  openRequestsCount,
  onNavigate,
  children,
}) => {
  const { user, profile, activeAgency, signOut } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const displayName =
    profile?.full_name?.trim() ||
    (typeof user?.user_metadata?.full_name === 'string'
      ? user.user_metadata.full_name.trim()
      : '') ||
    user?.email ||
    'Agency User';

  const roleLabel =
    activeAgency?.role === 'agency_admin'
      ? 'Agency Admin'
      : activeAgency?.role === 'project_manager'
        ? 'Project Manager'
        : 'Team Member';

  const handleNavClick = (path: string) => {
    setMobileMenuOpen(false);
    onNavigate(path);
  };

  const handleSignOut = async () => {
    setMobileMenuOpen(false);
    await signOut();
    onNavigate('/login');
  };

  const renderNavContent = () => (
    <div className="flex h-full flex-col justify-between px-4 py-5">
      <div>
        {/* Brand */}
        <div className="flex items-center justify-between px-2 pb-6">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('/');
            }}
            className="rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AF6A]"
            aria-label="BRIEFORA AI Public Homepage"
          >
            <Logo />
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-[#A8B4CA] lg:hidden"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Agency workspace navigation" className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={item.path}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.path);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`flex min-h-[44px] items-center justify-between rounded-xl px-3.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[#D4AF6A] ${
                  isActive
                    ? 'border border-[#D4AF6A]/40 bg-[#121C35] text-[#F8F3EA]'
                    : 'border border-transparent text-[#A8B4CA] hover:bg-white/[0.04] hover:text-[#F8F3EA]'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-[#D4AF6A]' : 'text-[#7F8CA6]'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </span>

                {item.id === 'requests' && typeof openRequestsCount === 'number' && (
                  <span className="font-mono text-[11px] text-[#D4AF6A]">
                    {openRequestsCount}
                  </span>
                )}
              </a>
            );
          })}
        </nav>

        <div className="mt-6 border-t border-white/[0.07] pt-5">
          <button
            type="button"
            onClick={() => handleNavClick('/start-project')}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#D4AF6A]/45 bg-[#0F172D] px-3.5 text-xs font-medium text-[#EADBC2] transition-colors hover:border-[#D4AF6A] hover:bg-[#141F3A] focus-visible:outline-2 focus-visible:outline-[#D4AF6A]"
          >
            <Plus className="h-3.5 w-3.5 text-[#D4AF6A]" aria-hidden="true" />
            <span>New Client Brief</span>
          </button>
        </div>
      </div>

      {/* Bottom Account & Workspace Notice */}
      <div className="space-y-3 border-t border-white/[0.07] pt-4">
        <div className="rounded-xl border border-white/[0.07] bg-[#070B16]/75 px-3 py-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-xs font-medium text-[#F8F3EA]">{displayName}</p>
            <span className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-[#D4AF6A]">
              {roleLabel}
            </span>
          </div>
          {activeAgency?.agency?.name && (
            <p className="mt-0.5 truncate text-[11px] text-[#8E9BB3]">
              {activeAgency.agency.name}
            </p>
          )}
          <button
            type="button"
            onClick={handleSignOut}
            className="mt-2.5 inline-flex items-center gap-1.5 text-[11px] font-medium text-[#EADBC2] transition-colors hover:text-[#D4AF6A] cursor-pointer"
          >
            <LogOut className="h-3 w-3" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>

        <div className="flex items-start gap-2 rounded-xl border border-white/[0.05] bg-[#070B16]/45 px-3 py-2 text-[11px] leading-relaxed text-[#7F8CA6]">
          <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D4AF6A]" aria-hidden="true" />
          <span>Authenticated via Supabase · Sample project metrics shown until Phase 7C.</span>
        </div>

        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('/');
          }}
          className="block px-2 text-xs text-[#7F8CA6] transition-colors hover:text-[#F8F3EA]"
        >
          Return to Public Homepage
        </a>
      </div>
    </div>
  );

  return (
    <div className="relative min-h-screen bg-[#070B16] text-[#F4EFE6]">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-white/[0.07] bg-[#090E1C] lg:block">
        {renderNavContent()}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Workspace navigation">
          <div
            aria-hidden="true"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-[#04070F]/80 backdrop-blur-sm"
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] border-r border-white/[0.08] bg-[#090E1C]">
            {renderNavContent()}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        {/* Mobile Top Bar */}
        <div className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-white/[0.07] bg-[#070B16]/95 px-4 backdrop-blur-md lg:hidden">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            aria-label="BRIEFORA AI Home"
          >
            <Logo />
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open agency navigation menu"
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-white/12 px-3 text-xs font-medium text-[#D6DFEE]"
          >
            <Menu className="h-4 w-4 text-[#D4AF6A]" aria-hidden="true" />
            <span>Menu</span>
          </button>
        </div>

        {/* Workspace Page Header */}
        <header className="border-b border-white/[0.07] bg-[#070B16]/80">
          <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-7 sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:px-8">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#D4AF6A]">
                {eyebrow}
              </p>
              <h1 className="font-editorial mt-1.5 text-3xl font-normal tracking-[-0.02em] text-[#F8F3EA] sm:text-4xl">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#A8B4CA]">{subtitle}</p>
              )}
            </div>

            {headerActions && <div className="flex flex-wrap items-center gap-3">{headerActions}</div>}
          </div>
        </header>

        {/* Page Body */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
};
