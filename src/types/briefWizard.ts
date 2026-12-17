export type ProjectTypeId =
  | 'website'
  | 'web-app-saas'
  | 'mobile-app'
  | 'ai-automation'
  | 'ecommerce'
  | 'api-integration'
  | 'other';

export interface ProjectTypeOption {
  id: ProjectTypeId;
  label: string;
  description: string;
}

export interface SelectedBriefFile {
  id: string;
  name: string;
  size: number;
  type: string;
  extension: string;
}

export interface BriefFormData {
  // Step 1
  projectType: ProjectTypeId | '';
  // Step 2
  businessName: string;
  industry: string;
  targetAudience: string;
  businessDescription: string;
  // Step 3
  whatToBuild: string;
  problemToSolve: string;
  objectives: string;
  // Step 4
  requiredFeatures: string[];
  otherFeatures: string;
  requiredIntegrations: string;
  technicalRequirements: string;
  // Step 5
  budgetRange: string;
  preferredDeadline: string;
  timelineNotes: string;
  // Step 6
  referenceFiles: SelectedBriefFile[];
}

export type ClientRequestStatus =
  | 'New'
  | 'Analysing'
  | 'Needs Clarification'
  | 'In Review'
  | 'Approved'
  | 'Rejected'
  | 'Converted';

export interface PersistedClientRequest {
  id: string;
  agencyId: string;
  clientUserId: string | null;
  referenceCode: string;
  projectType: ProjectTypeId;
  businessName: string;
  industry: string;
  targetAudience: string;
  businessDescription: string;
  whatToBuild: string;
  problemToSolve: string;
  objectives: string;
  requiredFeatures: string[];
  otherFeatures: string;
  requiredIntegrations: string;
  technicalRequirements: string;
  budgetRange: string;
  preferredDeadline: string;
  timelineNotes: string;
  selectedPlan: string | null;
  status: ClientRequestStatus;
  rejectionReason: string | null;
  submittedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface SubmittedBriefRecord {
  reference: string;
  submittedAt: string;
  selectedPlan: string | null;
  data: BriefFormData;
}

export interface WizardStepMeta {
  number: number;
  shortLabel: string;
  title: string;
  subtitle: string;
}

export const WIZARD_STEPS: WizardStepMeta[] = [
  {
    number: 1,
    shortLabel: 'Project Type',
    title: 'Select your project type',
    subtitle: 'Choose the primary format that best represents what you are building.',
  },
  {
    number: 2,
    shortLabel: 'Business',
    title: 'Business information',
    subtitle: 'Share concise context about your organisation and the audience you serve.',
  },
  {
    number: 3,
    shortLabel: 'Goals',
    title: 'Project goals',
    subtitle: 'Define what we are building together and the outcomes that matter most.',
  },
  {
    number: 4,
    shortLabel: 'Features',
    title: 'Features & requirements',
    subtitle: 'Select core capabilities, integrations, and any technical parameters.',
  },
  {
    number: 5,
    shortLabel: 'Budget & Timeline',
    title: 'Budget & timeline',
    subtitle: 'Provide indicative investment expectations and your preferred delivery window.',
  },
  {
    number: 6,
    shortLabel: 'Reference Files',
    title: 'Reference files',
    subtitle: 'Optionally attach supporting briefs, wireframes, or visual references.',
  },
  {
    number: 7,
    shortLabel: 'Review',
    title: 'Final review',
    subtitle: 'Verify every detail of your project brief before submitting.',
  },
];

export const PROJECT_TYPES: ProjectTypeOption[] = [
  {
    id: 'website',
    label: 'Website',
    description: 'Editorial marketing site, brand flagship, or conversion-focused web presence.',
  },
  {
    id: 'web-app-saas',
    label: 'Web App / SaaS',
    description: 'Interactive software product, multi-user platform, or client portal.',
  },
  {
    id: 'mobile-app',
    label: 'Mobile App',
    description: 'Native or cross-platform iOS and Android experience.',
  },
  {
    id: 'ai-automation',
    label: 'AI Automation',
    description: 'Intelligent workflows, document pipelines, or decision support tools.',
  },
  {
    id: 'ecommerce',
    label: 'E-commerce',
    description: 'Custom storefront, digital catalog, and tailored checkout experience.',
  },
  {
    id: 'api-integration',
    label: 'API / Integration',
    description: 'System architecture, data synchronization, or third-party service orchestration.',
  },
  {
    id: 'other',
    label: 'Other',
    description: 'Bespoke digital initiative, discovery sprint, or hybrid engagement.',
  },
];

export const FEATURE_OPTIONS: string[] = [
  'User Authentication & Roles',
  'Admin / Operations Dashboard',
  'Client Portal & Approvals',
  'Payments & Subscriptions',
  'AI Workflow & Summarisation',
  'Content Management (CMS)',
  'Search & Advanced Filtering',
  'Notifications & Email Workflows',
  'Analytics & Reporting',
  'File Uploads & Document Handling',
];

export const BUDGET_RANGES: string[] = [
  'Prefer not to say / Flexible',
  'Under $15,000',
  '$15,000 – $35,000',
  '$35,000 – $75,000',
  '$75,000 – $150,000',
  '$150,000+',
];

export const DEADLINE_OPTIONS: string[] = [
  'Within 4 weeks',
  '1 – 2 months',
  '2 – 3 months',
  '3 – 6 months',
  'Flexible / Phased rollout',
];

export const INITIAL_BRIEF_FORM_DATA: BriefFormData = {
  projectType: '',
  businessName: '',
  industry: '',
  targetAudience: '',
  businessDescription: '',
  whatToBuild: '',
  problemToSolve: '',
  objectives: '',
  requiredFeatures: [],
  otherFeatures: '',
  requiredIntegrations: '',
  technicalRequirements: '',
  budgetRange: '',
  preferredDeadline: '',
  timelineNotes: '',
  referenceFiles: [],
};
