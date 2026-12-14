export interface NavLinkItem {
  label: string;
  sectionId: string;
}

export interface WorkflowStep {
  number: string;
  title: string;
  summary: string;
  iconName: 'file-text' | 'sparkles' | 'check-square' | 'layers' | 'send';
}

export interface FeatureItem {
  id: string;
  title: string;
  description: string;
  iconName:
    | 'brain'
    | 'kanban'
    | 'globe'
    | 'users'
    | 'shield-check'
    | 'activity'
    | 'bar-chart'
    | 'lock';
  featured?: boolean;
}

export interface PricingTier {
  id: string;
  name: string;
  audience: string;
  tierLabel: string;
  ctaLabel: string;
  highlighted?: boolean;
  includes: string[];
}

export interface SecurityPillar {
  title: string;
  description: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface DemoChapter {
  id: string;
  step: string;
  title: string;
  duration: string;
  caption: string;
  highlights: string[];
}

export const NAV_LINKS: NavLinkItem[] = [
  { label: 'Home', sectionId: 'home' },
  { label: 'Features', sectionId: 'features' },
  { label: 'How It Works', sectionId: 'how-it-works' },
  { label: 'Pricing', sectionId: 'pricing' },
  { label: 'FAQ', sectionId: 'faq' },
];

export const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    number: '01',
    title: 'Submit Brief',
    summary: 'Capture client goals, timelines, and assets in one place.',
    iconName: 'file-text',
  },
  {
    number: '02',
    title: 'AI Analysis',
    summary: 'Extract requirements, project phases, and key questions automatically.',
    iconName: 'sparkles',
  },
  {
    number: '03',
    title: 'Review Plan',
    summary: 'Refine effort estimates and milestones before client sharing.',
    iconName: 'check-square',
  },
  {
    number: '04',
    title: 'Manage Project',
    summary: 'Coordinate delivery tasks while keeping internal notes private.',
    iconName: 'layers',
  },
  {
    number: '05',
    title: 'Deliver',
    summary: 'Present final work and record client approval smoothly.',
    iconName: 'send',
  },
];

export const FEATURES: FeatureItem[] = [
  {
    id: 'ai-brief-analyst',
    title: 'AI Brief Analyst',
    description: 'Turn client briefs into structured requirements and clear scope.',
    iconName: 'brain',
    featured: true,
  },
  {
    id: 'project-management',
    title: 'Project Management',
    description: 'Organize phases, owners, and deadlines in one calm workspace.',
    iconName: 'kanban',
    featured: true,
  },
  {
    id: 'client-portal',
    title: 'Client Portal',
    description: 'Share milestone progress and capture formal client approvals cleanly.',
    iconName: 'globe',
  },
  {
    id: 'team-collaboration',
    title: 'Team Collaboration',
    description: 'Align strategists, designers, and engineers on every deliverable.',
    iconName: 'users',
  },
  {
    id: 'secure-reliable',
    title: 'Secure & Reliable',
    description: 'Dependable workspace infrastructure built for continuous agency delivery.',
    iconName: 'shield-check',
  },
  {
    id: 'real-time-updates',
    title: 'Real-Time Updates',
    description: 'Keep teams and stakeholders synced on every status change.',
    iconName: 'activity',
  },
  {
    id: 'smart-analytics',
    title: 'Smart Analytics',
    description: 'Track delivery pacing, effort, and milestone velocity cleanly.',
    iconName: 'bar-chart',
  },
  {
    id: 'enterprise-security',
    title: 'Enterprise-Grade Security',
    description: 'Protect client intellectual property with strict role-based boundaries.',
    iconName: 'lock',
  },
];

export const PRICING_TIERS: PricingTier[] = [
  {
    id: 'studio',
    name: 'Studio',
    audience: 'Boutique teams & independent consultancies',
    tierLabel: 'Core Workspace',
    ctaLabel: 'Start Your Project',
    includes: [
      'Guided brief intake & AI analysis',
      'Milestone planning & task tracking',
      'Dedicated client approval portal',
    ],
  },
  {
    id: 'agency',
    name: 'Agency',
    audience: 'Growing multi-disciplinary digital agencies',
    tierLabel: 'Full Delivery Suite',
    ctaLabel: 'Start Your Project',
    highlighted: true,
    includes: [
      'Everything in Studio, scaled for teams',
      'Branded client portals & custom views',
      'Delivery pacing & capacity analytics',
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    audience: 'Global agency groups & partner networks',
    tierLabel: 'Tailored Deployment',
    ctaLabel: 'Start Your Project',
    includes: [
      'Workspace isolation & access governance',
      'Multi-team portfolio oversight',
      'Custom onboarding & priority support',
    ],
  },
];

export const SECURITY_PILLARS: SecurityPillar[] = [
  {
    title: 'Strict Workspace Isolation',
    description: 'Each client engagement stays cleanly separated across accounts.',
  },
  {
    title: 'Role-Based Access Control',
    description: 'Keep internal agency drafts private from client-facing portals.',
  },
  {
    title: 'Protected Brief & Asset Storage',
    description: 'Safeguard client files and approvals with controlled permissions.',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'what-is-briefora',
    question: 'What is BRIEFORA AI?',
    answer:
      'BRIEFORA AI is a brief-to-delivery workspace for digital agencies, connecting client intake, AI scope planning, project management, and client portals.',
  },
  {
    id: 'how-ai-analyses-brief',
    question: 'How does AI analyse a project brief?',
    answer:
      'It reviews incoming objectives, timelines, and deliverables to structure clear requirements, phases, and open clarification questions.',
  },
  {
    id: 'agencies-review-plans',
    question: 'Can agencies review AI-generated plans?',
    answer:
      'Yes. Every AI-generated plan is an editable draft that your team refines and approves before sharing with clients.',
  },
  {
    id: 'clients-track-progress',
    question: 'Can clients track project progress?',
    answer:
      'Yes. Clients can view shared milestones and approve deliverables in a dedicated portal without seeing internal agency notes.',
  },
  {
    id: 'suitable-for-agencies',
    question: 'Is the platform suitable for digital agencies?',
    answer:
      'Yes. Every stage is designed specifically around web, product, brand, and software agency delivery workflows.',
  },
];

export const DEMO_CHAPTERS: DemoChapter[] = [
  {
    id: 'intake',
    step: '01',
    title: 'Structured Client Brief Intake',
    duration: '0:45',
    caption:
      'Clients complete a calm, guided brief capturing business goals, target launch window, and brand assets.',
    highlights: [
      'Automatic extraction of deliverables and constraints',
      'Ambiguity flags surfaced before discovery calls',
      'Centralized reference links and stakeholder contacts',
    ],
  },
  {
    id: 'plan',
    step: '02',
    title: 'Agency Plan Review & Estimation',
    duration: '1:15',
    caption:
      'Leads inspect the AI-structured roadmap, adjust effort hours, and lock milestone dependencies.',
    highlights: [
      'Editable phases, sprint cadence, and role allocations',
      'Side-by-side comparison against original brief requirements',
      'One-click transition from approved draft to live schedule',
    ],
  },
  {
    id: 'portal',
    step: '03',
    title: 'White-Glove Client Delivery Portal',
    duration: '0:55',
    caption:
      'Clients see clear milestone status, review deliverables, and sign off without chasing email threads.',
    highlights: [
      'Private internal notes separated from client updates',
      'Timestamped deliverable sign-offs and version clarity',
      'Predictable cadence from kickoff to final handoff',
    ],
  },
];
