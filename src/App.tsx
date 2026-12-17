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
import { LoginPage } from './components/auth/LoginPage';
import { SignupPage } from './components/auth/SignupPage';
import { ForgotPasswordPage } from './components/auth/ForgotPasswordPage';
import { ResetPasswordPage } from './components/auth/ResetPasswordPage';
import { SubmittedBriefRecord } from './types/briefWizard';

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

  const handleBriefSubmitted = useCallback((record: SubmittedBriefRecord) => {
    setSubmittedBriefs((prev) => ({
      ...prev,
      [record.reference]: record,
    }));
  }, []);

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
