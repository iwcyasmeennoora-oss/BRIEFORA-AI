export interface NavLinkItem {
  label: string;
  sectionId: string;
}

export interface WorkflowStep {
  number: string;
  title: string;
  summary: string;
  detail: string;
  iconName: 'file-text' | 'sparkles' | 'check-square' | 'layers' | 'send';
}

export interface FeatureItem {
  id: string;
  title: string;
  subtitle: string;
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
  monthlyPrice: string;
  annualPrice: string;
  periodLabel: string;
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
    summary: 'Structured client intake without endless back-and-forth.',
    detail:
      'Clients share goals, target timelines, deliverables, and reference materials through a guided intake brief tailored for agency engagements.',
    iconName: 'file-text',
  },
  {
    number: '02',
    title: 'AI Analysis',
    summary: 'Requirements distilled into clear technical and creative scope.',
    detail:
      'BRIEFORA AI parses incoming briefs to surface core objectives, hidden dependencies, open questions, and recommended delivery phases.',
    iconName: 'sparkles',
  },
  {
    number: '03',
    title: 'Review Plan',
    summary: 'Agencies refine estimates, milestones, and ownership before sign-off.',
    detail:
      'Leads adjust effort hours, refine task sequencing, and approve the structured roadmap before sharing a single line with the client.',
    iconName: 'check-square',
  },
  {
    number: '04',
    title: 'Manage Project',
    summary: 'Disciplined execution with unified tasks and client visibility.',
    detail:
      'Track sprint progress, deliverable reviews, and team handoffs in one workspace while keeping internal working notes private.',
    iconName: 'layers',
  },
  {
    number: '05',
    title: 'Deliver',
    summary: 'Confident milestone handoff and documented client approval.',
    detail:
      'Present final deliverables through the dedicated client portal, capture formal sign-off, and close every phase with clarity.',
    iconName: 'send',
  },
];

export const FEATURES: FeatureItem[] = [
  {
    id: 'ai-brief-analyst',
    title: 'AI Brief Analyst',
    subtitle: 'Requirement Clarity',
    description:
      'Transforms unstructured client documents and discovery notes into clean scope definitions, risk flags, and clarifying questions before kickoff.',
    iconName: 'brain',
    featured: true,
  },
  {
    id: 'project-management',
    title: 'Project Management',
    subtitle: 'Structured Execution',
    description:
      'Converts approved briefs directly into phased milestones, task ownership, and realistic delivery schedules built around agency workflows.',
    iconName: 'kanban',
    featured: true,
  },
  {
    id: 'client-portal',
    title: 'Client Portal',
    subtitle: 'White-Glove Visibility',
    description:
      'Gives every client a calm, branded window into active milestones, deliverable approvals, and upcoming schedule checkpoints.',
    iconName: 'globe',
  },
  {
    id: 'team-collaboration',
    title: 'Team Collaboration',
    subtitle: 'Cross-Discipline Alignment',
    description:
      'Keeps strategists, designers, and engineers aligned on the exact same requirement baseline without scattered message threads.',
    iconName: 'users',
  },
  {
    id: 'secure-reliable',
    title: 'Secure & Reliable',
    subtitle: 'Built for Agency Operations',
    description:
      'Consistent workspace availability with structured audit histories so critical client commitments and scope decisions are never lost.',
    iconName: 'shield-check',
  },
  {
    id: 'real-time-updates',
    title: 'Real-Time Updates',
    subtitle: 'Live Milestone Sync',
    description:
      'Status changes, deliverable uploads, and approval decisions reflect immediately across internal teams and client views.',
    iconName: 'activity',
  },
  {
    id: 'smart-analytics',
    title: 'Smart Analytics',
    subtitle: 'Capacity & Margin Insight',
    description:
      'Monitor phase velocity, scope changes, and delivery pacing across active retainers and fixed-bid engagements.',
    iconName: 'bar-chart',
  },
  {
    id: 'enterprise-security',
    title: 'Enterprise-Grade Security',
    subtitle: 'Governance & Isolation',
    description:
      'Granular role permissions and strict tenant separation protect sensitive client intellectual property across every engagement.',
    iconName: 'lock',
  },
];

export const PRICING_TIERS: PricingTier[] = [
  {
    id: 'studio',
    name: 'Studio',
    audience: 'For boutique creative teams & consultancies',
    monthlyPrice: '$79',
    annualPrice: '$64',
    periodLabel: 'per workspace / month',
    ctaLabel: 'Start Your Project',
    includes: [
      'Up to 10 active client workspaces',
      'Guided brief intake & AI scope structuring',
      'Client portal with milestone sign-offs',
      'Role-based team and guest permissions',
    ],
  },
  {
    id: 'agency',
    name: 'Agency',
    audience: 'For multi-disciplinary digital agencies',
    monthlyPrice: '$189',
    annualPrice: '$149',
    periodLabel: 'per workspace / month',
    ctaLabel: 'Start Your Project',
    highlighted: true,
    includes: [
      'Unlimited active client projects & portals',
      'Full AI Brief Analyst with risk & gap detection',
      'Resource pacing & delivery analytics',
      'Custom domain branding for client portals',
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    audience: 'For global agency groups & holding networks',
    monthlyPrice: 'Custom',
    annualPrice: 'Custom',
    periodLabel: 'tailored annual agreement',
    ctaLabel: 'Start Your Project',
    includes: [
      'Dedicated workspace isolation & custom SLAs',
      'Advanced access governance & audit trails',
      'Multi-office portfolio oversight',
      'Priority onboarding and solution architecture',
    ],
  },
];

export const SECURITY_PILLARS: SecurityPillar[] = [
  {
    title: 'Strict Workspace Isolation',
    description:
      'Each client engagement operates within isolated boundaries so briefs, assets, and commercial terms never cross between accounts.',
  },
  {
    title: 'Granular Access Control',
    description:
      'Separate internal agency deliberations from client-facing portals with explicit role permissions for partners, leads, contributors, and clients.',
  },
  {
    title: 'Protected Brief & Asset Storage',
    description:
      'Client files, architectural briefs, and milestone approvals are safeguarded with encryption in transit and at rest alongside full audit visibility.',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'what-is-briefora',
    question: 'What is BRIEFORA AI?',
    answer:
      'BRIEFORA AI is an intelligent client brief-to-delivery workspace purpose-built for digital agencies. It connects client requirement intake, AI-assisted scope planning, internal project management, and a transparent client portal in one cohesive platform.',
  },
  {
    id: 'how-ai-analyses-brief',
    question: 'How does AI analyse a project brief?',
    answer:
      'When a client or account lead submits a brief, BRIEFORA AI examines the objectives, constraints, deliverables, and timeline expectations to produce a structured breakdown—highlighting key milestones, missing details that need clarification, and potential delivery dependencies.',
  },
  {
    id: 'agencies-review-plans',
    question: 'Can agencies review AI-generated plans?',
    answer:
      'Yes. Agencies remain in complete control at every step. AI-generated scopes and project roadmaps are treated as structured drafts that your team can edit, re-estimate, reorder, and approve internally before anything is shared with a client.',
  },
  {
    id: 'clients-track-progress',
    question: 'Can clients track project progress?',
    answer:
      'Yes. Each engagement includes a dedicated Client Portal where stakeholders can view current milestones, inspect deliverables ready for feedback, and record approvals—without exposing internal agency drafts or private team discussions.',
  },
  {
    id: 'suitable-for-agencies',
    question: 'Is the platform suitable for digital agencies?',
    answer:
      'BRIEFORA AI is designed specifically for web, product, brand, and software agencies. Every workflow—from scoping discovery briefs to managing multi-phase retainers and formal client handoffs—reflects how modern agencies operate.',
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
