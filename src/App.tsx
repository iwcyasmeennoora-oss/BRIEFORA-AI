/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { MotionConfig } from 'motion/react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { TrustStrip } from './components/TrustStrip';
import { HowItWorksSection } from './components/HowItWorksSection';
import { FeaturesSection } from './components/FeaturesSection';
import { PlatformShowcaseSection } from './components/PlatformShowcaseSection';
import { PricingSection } from './components/PricingSection';
import { SecuritySection } from './components/SecuritySection';
import { FaqSection } from './components/FaqSection';
import { FinalCtaSection } from './components/FinalCtaSection';
import { Footer } from './components/Footer';
import { DemoModal } from './components/DemoModal';
import { BriefWizardPage } from './components/brief/BriefWizardPage';
import { RequestStatusPage } from './components/brief/RequestStatusPage';
import { BriefAnalysisPage } from './components/analysis/BriefAnalysisPage';
import { AgencyDashboardPage } from './components/agency/AgencyDashboardPage';
import { RequestInboxPage } from './components/agency/RequestInboxPage';
import { RequestReviewPage } from './components/agency/RequestReviewPage';
import { ProjectWorkspacePage } from './components/agency/ProjectWorkspacePage';
import { ConvertedProjectViewPage } from './components/agency/ConvertedProjectViewPage';
import {
  AgencySettingsPlaceholderPage,
  AgencyTasksPage,
  AgencyTeamPlaceholderPage,
  ProjectsDirectoryPage,
} from './components/agency/AgencySecondaryPages';
import { ClientPortalListPage } from './components/portal/ClientPortalListPage';
import { ClientPortalProjectPage } from './components/portal/ClientPortalProjectPage';
import { LoginPage } from './components/auth/LoginPage';
import { SignupPage } from './components/auth/SignupPage';
import { ForgotPasswordPage } from './components/auth/ForgotPasswordPage';
import { ResetPasswordPage } from './components/auth/ResetPasswordPage';
import { OnboardingPage } from './components/auth/OnboardingPage';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { AuthProvider, useAuth } from './context/AuthContext';
import { useAgencyWorkspaceState } from './hooks/useAgencyWorkspaceState';
import { isValidUuid } from './services/clientRequests';
import { fetchAgencyOpenRequestsCount } from './services/projects';
import {
  selectClientPortalProjectDetail,
  selectClientPortalProjects,
} from './selectors/clientPortalSelectors';

interface RouteState {
  pathname: string;
  search: string;
}

function getCurrentRoute(): RouteState {
  return {
    pathname: window.location.pathname || '/',
    search: window.location.search || '',
  };
}

function AppContent() {
  const {
    user,
    activeAgency,
    isSupabaseConfigured,
    loading: authLoading,
    hasAgencyAccess,
    isPasswordRecovery,
    isEmailVerificationCallback,
    authCallbackError,
  } = useAuth();
  const [route, setRoute] = useState<RouteState>(getCurrentRoute);
  const [demoOpen, setDemoOpen] = useState(false);
  const [liveOpenRequestsCount, setLiveOpenRequestsCount] = useState<number | null>(null);
  const agency = useAgencyWorkspaceState();

  useEffect(() => {
    const handlePopState = () => {
      setRoute(getCurrentRoute());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateTo = useCallback((path: string) => {
    const url = new URL(path, window.location.origin);
    window.history.pushState({}, '', `${url.pathname}${url.search}`);
    setRoute({ pathname: url.pathname, search: url.search });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const normalizedPath = route.pathname.replace(/\/+$/, '') || '/';
  const fullPath = `${normalizedPath}${route.search}`;

  useEffect(() => {
    let cancelled = false;
    if (!isSupabaseConfigured || !hasAgencyAccess || !user) {
      setLiveOpenRequestsCount(null);
      return;
    }

    const loadCount = async () => {
      const count = await fetchAgencyOpenRequestsCount(activeAgency?.agency_id ?? null);
      if (!cancelled && typeof count === 'number') {
        setLiveOpenRequestsCount(count);
      }
    };

    void loadCount();
    return () => {
      cancelled = true;
    };
  }, [isSupabaseConfigured, hasAgencyAccess, user, activeAgency?.agency_id, normalizedPath]);

  const effectiveOpenRequestsCount = isSupabaseConfigured
    ? liveOpenRequestsCount ?? agency.openRequestsCount
    : agency.openRequestsCount;

  useEffect(() => {
    if (isPasswordRecovery && normalizedPath !== '/reset-password') {
      navigateTo('/reset-password');
      return;
    }

    if (authLoading) return;

    if (
      authCallbackError &&
      normalizedPath !== '/login' &&
      normalizedPath !== '/reset-password'
    ) {
      navigateTo('/login');
      return;
    }

    if (
      user &&
      !isPasswordRecovery &&
      isEmailVerificationCallback &&
      normalizedPath === '/'
    ) {
      navigateTo(hasAgencyAccess ? '/app/dashboard' : '/onboarding');
    }
  }, [
    authLoading,
    user,
    hasAgencyAccess,
    isPasswordRecovery,
    isEmailVerificationCallback,
    authCallbackError,
    normalizedPath,
    navigateTo,
  ]);

  const scrollToSection = useCallback((sectionId: string) => {
    const performScroll = () => {
      if (sectionId === 'home') {
        if (window.location.hash) {
          window.history.replaceState({}, '', '/');
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };

    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', `/#${sectionId}`);
      setRoute({ pathname: '/', search: '' });
      requestAnimationFrame(() => {
        setTimeout(performScroll, 60);
      });
    } else {
      performScroll();
    }
  }, []);

  if (normalizedPath === '/start-project') {
    const params = new URLSearchParams(route.search);
    return (
      <BriefWizardPage
        selectedPlan={params.get('plan')}
        agencyParam={params.get('agency')}
        onNavigate={navigateTo}
      />
    );
  }

  if (normalizedPath === '/request' || normalizedPath.startsWith('/request/')) {
    const rawIdOrRef =
      normalizedPath === '/request' ? '' : normalizedPath.slice('/request/'.length);
    let requestIdOrReference = rawIdOrRef;
    try {
      requestIdOrReference = decodeURIComponent(rawIdOrRef);
    } catch {
      requestIdOrReference = rawIdOrRef;
    }

    return (
      <RequestStatusPage
        requestIdOrReference={requestIdOrReference}
        onNavigate={navigateTo}
      />
    );
  }

  if (
    normalizedPath === '/app/brief-analysis' ||
    normalizedPath.startsWith('/app/brief-analysis/')
  ) {
    const rawReference =
      normalizedPath === '/app/brief-analysis'
        ? ''
        : normalizedPath.slice('/app/brief-analysis/'.length);
    let reference = rawReference;
    try {
      reference = decodeURIComponent(rawReference);
    } catch {
      reference = rawReference;
    }
    const resolvedReference = reference.trim();

    return (
      <ProtectedRoute
        currentPath={fullPath}
        requireAgencyAccess
        onNavigate={navigateTo}
      >
        <BriefAnalysisPage
          reference={resolvedReference}
          onNavigate={navigateTo}
        />
      </ProtectedRoute>
    );
  }

  if (normalizedPath === '/app/dashboard') {
    return (
      <ProtectedRoute
        currentPath={fullPath}
        requireAgencyAccess
        onNavigate={navigateTo}
      >
        <AgencyDashboardPage
          requests={agency.requests}
          projects={agency.projects}
          activities={agency.activities}
          teamMembers={agency.teamMembers}
          onNavigate={navigateTo}
        />
      </ProtectedRoute>
    );
  }

  if (normalizedPath === '/app/requests') {
    return (
      <ProtectedRoute
        currentPath={fullPath}
        requireAgencyAccess
        onNavigate={navigateTo}
      >
        <RequestInboxPage requests={agency.requests} onNavigate={navigateTo} />
      </ProtectedRoute>
    );
  }

  if (normalizedPath.startsWith('/app/requests/')) {
    const rawId = normalizedPath.slice('/app/requests/'.length);
    let requestId = rawId;
    try {
      requestId = decodeURIComponent(rawId);
    } catch {
      requestId = rawId;
    }
    const isDemoId = /^DEMO-BRF-/i.test(requestId) || requestId.toLowerCase() === 'demo';
    const matchedRequest = isDemoId
      ? agency.requests.find((r) => r.id === requestId)
      : undefined;

    return (
      <ProtectedRoute
        currentPath={fullPath}
        requireAgencyAccess
        onNavigate={navigateTo}
      >
        <RequestReviewPage
          routeRequestId={requestId}
          request={matchedRequest}
          openRequestsCount={effectiveOpenRequestsCount}
          onNavigate={navigateTo}
          onSaveAnalysis={agency.saveRequestAnalysis}
          onRequestClarification={agency.requestClarification}
          onAddInternalNote={agency.addInternalNote}
          onApproveScope={agency.approveRequestScope}
          onRejectRequest={agency.rejectRequest}
          onConvertToProject={agency.convertRequestToProject}
        />
      </ProtectedRoute>
    );
  }

  if (normalizedPath === '/app/projects') {
    return (
      <ProtectedRoute
        currentPath={fullPath}
        requireAgencyAccess
        onNavigate={navigateTo}
      >
        <ProjectsDirectoryPage
          projects={agency.projects}
          teamMembers={agency.teamMembers}
          openRequestsCount={effectiveOpenRequestsCount}
          onNavigate={navigateTo}
        />
      </ProtectedRoute>
    );
  }

  if (normalizedPath.startsWith('/app/projects/')) {
    const rawId = normalizedPath.slice('/app/projects/'.length);
    let projectId = rawId;
    try {
      projectId = decodeURIComponent(rawId);
    } catch {
      projectId = rawId;
    }

    if (isValidUuid(projectId)) {
      return (
        <ProtectedRoute
          currentPath={fullPath}
          requireAgencyAccess
          onNavigate={navigateTo}
        >
          <ConvertedProjectViewPage
            projectId={projectId}
            openRequestsCount={effectiveOpenRequestsCount}
            onNavigate={navigateTo}
          />
        </ProtectedRoute>
      );
    }

    const matchedProject = agency.projects.find((p) => p.id === projectId);

    return (
      <ProtectedRoute
        currentPath={fullPath}
        requireAgencyAccess
        onNavigate={navigateTo}
      >
        <ProjectWorkspacePage
          project={matchedProject}
          activities={agency.activities}
          teamMembers={agency.teamMembers}
          openRequestsCount={agency.openRequestsCount}
          onNavigate={navigateTo}
          onUpdateProjectMeta={agency.updateProjectMeta}
          onSaveMilestone={agency.saveProjectMilestone}
          onToggleMilestoneVisibility={agency.toggleMilestoneVisibility}
          onSaveTask={agency.saveProjectTask}
          onUpdateTaskStatus={agency.updateTaskStatus}
          onUpdateTaskPriority={agency.updateTaskPriority}
          onAddTaskComment={agency.addTaskComment}
          onPublishUpdate={agency.publishProjectUpdate}
          onToggleUpdatePublished={agency.toggleProjectUpdatePublished}
        />
      </ProtectedRoute>
    );
  }

  if (normalizedPath === '/app/tasks') {
    return (
      <ProtectedRoute
        currentPath={fullPath}
        requireAgencyAccess
        onNavigate={navigateTo}
      >
        <AgencyTasksPage
          projects={agency.projects}
          teamMembers={agency.teamMembers}
          openRequestsCount={effectiveOpenRequestsCount}
          onNavigate={navigateTo}
          onUpdateTaskStatus={agency.updateTaskStatus}
        />
      </ProtectedRoute>
    );
  }

  if (normalizedPath === '/app/team') {
    return (
      <ProtectedRoute
        currentPath={fullPath}
        requireAgencyAccess
        onNavigate={navigateTo}
      >
        <AgencyTeamPlaceholderPage
          teamMembers={agency.teamMembers}
          openRequestsCount={effectiveOpenRequestsCount}
          onNavigate={navigateTo}
        />
      </ProtectedRoute>
    );
  }

  if (normalizedPath === '/app/settings') {
    return (
      <ProtectedRoute
        currentPath={fullPath}
        requireAgencyAccess
        onNavigate={navigateTo}
      >
        <AgencySettingsPlaceholderPage
          openRequestsCount={effectiveOpenRequestsCount}
          onNavigate={navigateTo}
        />
      </ProtectedRoute>
    );
  }

  if (normalizedPath === '/portal') {
    const demoClientProjects = selectClientPortalProjects(agency.projects);
    return (
      <ProtectedRoute currentPath={fullPath} onNavigate={navigateTo}>
        <ClientPortalListPage
          demoProjects={demoClientProjects}
          onNavigate={navigateTo}
        />
      </ProtectedRoute>
    );
  }

  if (normalizedPath.startsWith('/portal/projects/')) {
    const rawId = normalizedPath.slice('/portal/projects/'.length);
    let projectId = rawId;
    try {
      projectId = decodeURIComponent(rawId);
    } catch {
      projectId = rawId;
    }
    const demoClientProject = isValidUuid(projectId)
      ? null
      : selectClientPortalProjectDetail(projectId, agency.projects);

    return (
      <ProtectedRoute currentPath={fullPath} onNavigate={navigateTo}>
        <ClientPortalProjectPage
          routeProjectId={projectId}
          demoProject={demoClientProject}
          onNavigate={navigateTo}
          onAnswerClarification={agency.answerProjectClarification}
          onAddComment={agency.addClientPortalComment}
          onAddFiles={agency.addClientPortalFiles}
          onRemoveFile={agency.removeClientPortalFile}
        />
      </ProtectedRoute>
    );
  }

  if (normalizedPath === '/onboarding') {
    return (
      <ProtectedRoute currentPath={fullPath} onNavigate={navigateTo}>
        <OnboardingPage onNavigate={navigateTo} />
      </ProtectedRoute>
    );
  }

  if (normalizedPath === '/login') {
    const params = new URLSearchParams(route.search);
    return <LoginPage onNavigate={navigateTo} redirectTo={params.get('redirect')} />;
  }

  if (normalizedPath === '/signup') {
    return <SignupPage onNavigate={navigateTo} />;
  }

  if (normalizedPath === '/forgot-password') {
    return <ForgotPasswordPage onNavigate={navigateTo} />;
  }

  if (normalizedPath === '/reset-password') {
    return <ResetPasswordPage onNavigate={navigateTo} />;
  }

  return (
    <div className="min-h-screen bg-[#070B16] text-[#F8F9FA]">
      <Navbar onNavigate={navigateTo} onScrollToSection={scrollToSection} />

      <main>
        <HeroSection
          onNavigate={navigateTo}
          onExplorePlatform={() => scrollToSection('platform-showcase')}
          onOpenDemo={() => setDemoOpen(true)}
        />
        <TrustStrip />
        <HowItWorksSection />
        <FeaturesSection />
        <PlatformShowcaseSection
          onOpenDemo={() => setDemoOpen(true)}
          onNavigate={navigateTo}
        />
        <SecuritySection />
        <PricingSection onNavigate={navigateTo} />
        <FaqSection />
        <FinalCtaSection onNavigate={navigateTo} />
      </main>

      <Footer
        onNavigate={navigateTo}
        onScrollToSection={scrollToSection}
        onOpenDemo={() => setDemoOpen(true)}
      />

      <DemoModal
        isOpen={demoOpen}
        onClose={() => setDemoOpen(false)}
        onNavigate={navigateTo}
      />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </MotionConfig>
  );
}
