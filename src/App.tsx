/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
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
import { SubmittedBriefRecord } from './types/briefWizard';
import { useAgencyWorkspaceState } from './hooks/useAgencyWorkspaceState';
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

export default function App() {
  const [route, setRoute] = useState<RouteState>(getCurrentRoute);
  const [demoOpen, setDemoOpen] = useState(false);
  const [submittedBriefs, setSubmittedBriefs] = useState<Record<string, SubmittedBriefRecord>>({});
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

  const handleBriefSubmitted = useCallback(
    (record: SubmittedBriefRecord) => {
      setSubmittedBriefs((prev) => ({
        ...prev,
        [record.reference]: record,
      }));
      agency.registerSubmittedBrief(record);
    },
    [agency]
  );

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

  const normalizedPath = route.pathname.replace(/\/+$/, '') || '/';

  if (normalizedPath === '/start-project') {
    const params = new URLSearchParams(route.search);
    return (
      <BriefWizardPage
        selectedPlan={params.get('plan')}
        onNavigate={navigateTo}
        onSubmitBrief={handleBriefSubmitted}
      />
    );
  }

  if (normalizedPath.startsWith('/request/')) {
    const rawReference = normalizedPath.slice('/request/'.length);
    let reference = rawReference;
    try {
      reference = decodeURIComponent(rawReference);
    } catch {
      reference = rawReference;
    }

    return (
      <RequestStatusPage
        reference={reference || 'DEMO-REQUEST'}
        record={submittedBriefs[reference]}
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
    const resolvedReference = reference.trim() || 'DEMO-BRF-FIT24';

    return (
      <BriefAnalysisPage
        reference={resolvedReference}
        sessionBrief={submittedBriefs[resolvedReference]}
        onNavigate={navigateTo}
      />
    );
  }

  if (normalizedPath === '/app/dashboard') {
    return (
      <AgencyDashboardPage
        requests={agency.requests}
        projects={agency.projects}
        activities={agency.activities}
        teamMembers={agency.teamMembers}
        onNavigate={navigateTo}
      />
    );
  }

  if (normalizedPath === '/app/requests') {
    return (
      <RequestInboxPage requests={agency.requests} onNavigate={navigateTo} />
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
    const matchedRequest = agency.requests.find((r) => r.id === requestId);

    return (
      <RequestReviewPage
        request={matchedRequest}
        openRequestsCount={agency.openRequestsCount}
        onNavigate={navigateTo}
        onSaveAnalysis={agency.saveRequestAnalysis}
        onRequestClarification={agency.requestClarification}
        onAddInternalNote={agency.addInternalNote}
        onApproveScope={agency.approveRequestScope}
        onRejectRequest={agency.rejectRequest}
        onConvertToProject={agency.convertRequestToProject}
      />
    );
  }

  if (normalizedPath === '/app/projects') {
    return (
      <ProjectsDirectoryPage
        projects={agency.projects}
        teamMembers={agency.teamMembers}
        openRequestsCount={agency.openRequestsCount}
        onNavigate={navigateTo}
      />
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
    const matchedProject = agency.projects.find((p) => p.id === projectId);

    return (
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
    );
  }

  if (normalizedPath === '/app/tasks') {
    return (
      <AgencyTasksPage
        projects={agency.projects}
        teamMembers={agency.teamMembers}
        openRequestsCount={agency.openRequestsCount}
        onNavigate={navigateTo}
        onUpdateTaskStatus={agency.updateTaskStatus}
      />
    );
  }

  if (normalizedPath === '/app/team') {
    return (
      <AgencyTeamPlaceholderPage
        teamMembers={agency.teamMembers}
        openRequestsCount={agency.openRequestsCount}
        onNavigate={navigateTo}
      />
    );
  }

  if (normalizedPath === '/app/settings') {
    return (
      <AgencySettingsPlaceholderPage
        openRequestsCount={agency.openRequestsCount}
        onNavigate={navigateTo}
      />
    );
  }

  if (normalizedPath === '/portal') {
    const clientProjects = selectClientPortalProjects(agency.projects);
    return (
      <ClientPortalListPage projects={clientProjects} onNavigate={navigateTo} />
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
    const clientProject = selectClientPortalProjectDetail(projectId, agency.projects);

    return (
      <ClientPortalProjectPage
        project={clientProject}
        onNavigate={navigateTo}
        onAnswerClarification={agency.answerProjectClarification}
        onAddComment={agency.addClientPortalComment}
        onAddFiles={agency.addClientPortalFiles}
        onRemoveFile={agency.removeClientPortalFile}
      />
    );
  }

  if (normalizedPath === '/login') {
    return <LoginPage onNavigate={navigateTo} />;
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
    <div className="min-h-screen bg-[#070B16] text-[#F4EFE6]">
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
