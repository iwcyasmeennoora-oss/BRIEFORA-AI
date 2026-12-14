/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { HowItWorksSection } from './components/HowItWorksSection';
import { FeaturesSection } from './components/FeaturesSection';
import { PricingSection } from './components/PricingSection';
import { SecuritySection } from './components/SecuritySection';
import { FaqSection } from './components/FaqSection';
import { FinalCtaSection } from './components/FinalCtaSection';
import { Footer } from './components/Footer';
import { DemoModal } from './components/DemoModal';
import { PlaceholderRouteView } from './components/PlaceholderRouteView';
import { LoginPage } from './components/auth/LoginPage';
import { SignupPage } from './components/auth/SignupPage';
import { ForgotPasswordPage } from './components/auth/ForgotPasswordPage';
import { ResetPasswordPage } from './components/auth/ResetPasswordPage';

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

  const scrollToSection = useCallback((sectionId: string) => {
    const performScroll = () => {
      if (sectionId === 'home') {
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
      <PlaceholderRouteView
        route="start-project"
        selectedPlan={params.get('plan')}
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
        <HeroSection onNavigate={navigateTo} onOpenDemo={() => setDemoOpen(true)} />
        <HowItWorksSection />
        <FeaturesSection />
        <PricingSection onNavigate={navigateTo} />
        <SecuritySection />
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
