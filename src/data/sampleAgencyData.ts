import {
  AgencyActivityEvent,
  AgencyProjectRecord,
  AgencyRequestRecord,
  ProjectMilestone,
  ProjectTask,
  TeamMember,
} from '../types/agencyWorkspace';
import {
  SAMPLE_AI_ANALYSIS,
  SAMPLE_ORIGINAL_BRIEF,
  cloneBriefAnalysisData,
} from './sampleBriefAnalysis';

export const SAMPLE_TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'tm-elena',
    name: 'Elena Vance',
    role: 'Delivery Lead',
    initials: 'EV',
    email: 'elena@briefora-demo.studio',
  },
  {
    id: 'tm-marcus',
    name: 'Marcus Chen',
    role: 'Solutions Architect',
    initials: 'MC',
    email: 'marcus@briefora-demo.studio',
  },
  {
    id: 'tm-sora',
    name: 'Sora Takahashi',
    role: 'Design Director',
    initials: 'ST',
    email: 'sora@briefora-demo.studio',
  },
  {
    id: 'tm-david',
    name: 'David Okafor',
    role: 'Lead Engineer',
    initials: 'DO',
    email: 'david@briefora-demo.studio',
  },
];

export const SAMPLE_AGENCY_REQUESTS: AgencyRequestRecord[] = [
  {
    id: 'DEMO-BRF-FIT24',
    reference: 'DEMO-BRF-FIT24',
    clientName: 'Atelier Form Fitness Studio',
    projectTitle: 'Studio Website with Online Booking & WhatsApp Enquiries',
    projectType: 'Website',
    submittedDate: '2026-12-14',
    status: 'In Review',
    assignedReviewer: 'Elena Vance',
    brief: SAMPLE_ORIGINAL_BRIEF,
    analysis: cloneBriefAnalysisData(SAMPLE_AI_ANALYSIS),
    internalNotes: [
      {
        id: 'note-fit-1',
        author: 'Elena Vance',
        createdAt: '2026-12-15 · 09:40',
        content:
          'Confirmed with discovery lead that Mindbody vs. standalone calendar sync is the primary scope question before sign-off.',
      },
    ],
  },
  {
    id: 'DEMO-BRF-RET41',
    reference: 'DEMO-BRF-RET41',
    clientName: 'Vespera Botanicals',
    projectTitle: 'Custom Skincare Storefront & Replenishment Subscriptions',
    projectType: 'E-commerce',
    submittedDate: '2026-11-12',
    status: 'Converted',
    assignedReviewer: 'Elena Vance',
    convertedProjectId: 'PRJ-VESPERA',
    brief: {
      businessName: 'Vespera Botanicals',
      industry: 'Clean Beauty & D2C Retail',
      projectTypeLabel: 'E-commerce',
      businessDescription:
        'Botanical skincare house selling small-batch serums and refillable rituals online across North America and the UK.',
      targetAudience:
        'Design-conscious skincare buyers seeking recurring refill deliveries and clear ingredient transparency.',
      whatToBuild:
        'Headless D2C storefront with custom bundle builder, recurring replenishment intervals, and editorial regimen guides.',
      problemToSolve:
        'Current template theme drops mobile checkout conversion and lacks native 30/60-day refill cadence controls.',
      objectives:
        'Lift mobile checkout completion, launch refill subscriptions before Q1 campaign, and simplify merchandising workflows.',
      selectedFeatures: [
        'Payments & Subscriptions',
        'Content Management (CMS)',
        'Search & Advanced Filtering',
        'Analytics & Reporting',
      ],
      otherFeatures: 'Refill cadence selector inside cart drawer.',
      integrations: 'Stripe Billing, Shopify Storefront API, Klaviyo',
      technicalRequirements: 'Sub-2s LCP on mobile product pages and accessible keyboard checkout.',
      budgetRange: '$35,000 – $75,000',
      preferredDeadline: '2 – 3 months',
      timelineNotes: 'Targeting late January retail campaign.',
      referenceFileNames: ['Vespera-Lookbook-2026.pdf'],
      sourceVersion: 'v1.2 · Client Intake (Sample)',
    },
    analysis: {
      briefSummary:
        'Vespera Botanicals needs a custom D2C storefront engineered around editorial storytelling and low-friction replenishment subscriptions, replacing their slow template theme ahead of their Q1 campaign.',
      businessGoal:
        'Increase mobile checkout conversion and recurring refill subscription adoption across core skincare SKUs.',
      targetUsers: [
        'First-time mobile shoppers discovering skincare routines.',
        'Repeat customers managing 30-day or 60-day refill deliveries.',
        'Merchandising editors launching seasonal bundles.',
      ],
      requirements: [
        'Mobile-first product detail pages with regimen pairing recommendations.',
        'Slide-over cart supporting one-time vs. refill subscription toggles.',
        'Unified customer subscription management portal.',
        'Automated Klaviyo replenishment reminders and lifecycle hooks.',
      ],
      clarificationQuestions: [
        'Confirm regional tax and multi-currency duties handling for UK shipments.',
      ],
      assumptions: [
        'Product photography and INCI ingredient copy will be supplied in CMS-ready CSV.',
      ],
      risks: [
        'Legacy subscriber migration requires careful token mapping during cutover.',
      ],
      dependencies: [
        'Shopify Plus API credentials and Stripe subscription webhook keys.',
      ],
      complexity: 'Medium',
      phases: [
        {
          id: 'vesp-p1',
          phaseNumber: 'Phase 01',
          name: 'Commerce Architecture & UX',
          objective: 'Validate cart subscription flows and catalog schema.',
          draftTasks: [
            'Audit existing SKU metadata and bundle logic',
            'Prototype slide-over cart subscription toggle',
          ],
          dependencyNotes: 'Requires storefront API sandbox.',
        },
        {
          id: 'vesp-p2',
          phaseNumber: 'Phase 02',
          name: 'Storefront Build & Checkout Integration',
          objective: 'Deliver responsive storefront and subscription billing.',
          draftTasks: [
            'Build product catalog and bundle builder UI',
            'Wire Stripe & Klaviyo webhook events',
          ],
          dependencyNotes: 'Depends on Phase 01 approval.',
        },
      ],
    },
    internalNotes: [
      {
        id: 'note-vesp-1',
        author: 'Marcus Chen',
        createdAt: '2026-11-16 · 14:15',
        content: 'Converted to PRJ-VESPERA after subscription scope sign-off.',
      },
    ],
  },
  {
    id: 'DEMO-BRF-HLTH18',
    reference: 'DEMO-BRF-HLTH18',
    clientName: 'Kestrel Health Portal',
    projectTitle: 'Patient Intake & Clinician Triage Workspace',
    projectType: 'Web App / SaaS',
    submittedDate: '2026-11-28',
    status: 'Approved',
    assignedReviewer: 'Marcus Chen',
    convertedProjectId: 'PRJ-KESTREL',
    brief: {
      businessName: 'Kestrel Health Clinic',
      industry: 'Outpatient Healthcare',
      projectTypeLabel: 'Web App / SaaS',
      businessDescription:
        'Multi-specialty outpatient clinic coordinating physiotherapy, diagnostics, and follow-up care plans across three regional sites.',
      targetAudience:
        'Incoming clinic patients completing pre-visit forms and triage nurses reviewing case readiness.',
      whatToBuild:
        'Guided digital intake portal paired with a clinician triage queue and automated pre-visit checklist.',
      problemToSolve:
        'Paper PDF forms cause 20-minute lobby bottlenecks and incomplete medical histories before consultations.',
      objectives:
        'Cut check-in wait times by half and surface missing referral documents 48 hours before appointments.',
      selectedFeatures: [
        'User Authentication & Roles',
        'Admin / Operations Dashboard',
        'Notifications & Email Workflows',
        'File Uploads & Document Handling',
      ],
      otherFeatures: 'Role-scoped clinician triage notes.',
      integrations: 'EHR FHIR Intake Endpoint, SendGrid',
      technicalRequirements: 'Strict role-based access boundaries and encrypted document storage.',
      budgetRange: '$75,000 – $150,000',
      preferredDeadline: '3 – 6 months',
      timelineNotes: 'Pilot launches at flagship clinic first.',
      referenceFileNames: ['Intake-Field-Matrix.pdf'],
      sourceVersion: 'v1.1 · Client Intake (Sample)',
    },
    analysis: {
      briefSummary:
        'Kestrel Health requires a role-separated patient intake portal and clinician triage dashboard to replace manual PDF check-ins and flag missing diagnostic referrals prior to appointments.',
      businessGoal:
        'Eliminate front-desk intake delays and ensure clinicians receive complete pre-visit records ahead of consultations.',
      targetUsers: [
        'Patients completing mobile pre-visit questionnaires.',
        'Triage nurses reviewing flagged submissions.',
        'Clinic administrators monitoring daily readiness.',
      ],
      requirements: [
        'Step-by-step patient intake form with save-and-resume links.',
        'Clinician triage queue sorted by appointment proximity and missing items.',
        'Secure referral document upload with format verification.',
      ],
      clarificationQuestions: [
        'Which FHIR resource version does the clinic EHR sandbox expose for patient write-back?',
      ],
      assumptions: [
        'Clinic IT will provision VPN/sandbox credentials during Discovery week 1.',
      ],
      risks: [
        'EHR vendor approval cycles can delay integration testing if credentials arrive late.',
      ],
      dependencies: ['Clinic EHR FHIR sandbox and compliance review sign-off.'],
      complexity: 'High',
      phases: [
        {
          id: 'kes-p1',
          phaseNumber: 'Phase 01',
          name: 'Architecture & Triage Forms',
          objective: 'Finalize security model and digital intake schema.',
          draftTasks: [
            'Define RBAC permissions matrix',
            'Build multi-step patient intake prototype',
          ],
          dependencyNotes: 'Requires IT security sign-off.',
        },
      ],
    },
    internalNotes: [
      {
        id: 'note-kes-1',
        author: 'Marcus Chen',
        createdAt: '2026-12-01 · 11:20',
        content: 'Scope approved for Pilot Phase 01; tracking delivery in PRJ-KESTREL.',
      },
    ],
  },
  {
    id: 'DEMO-BRF-LOG09',
    reference: 'DEMO-BRF-LOG09',
    clientName: 'Meridian Freight Ops',
    projectTitle: 'Carrier Dispatch & Customs Webhook Sync',
    projectType: 'API / Integration',
    submittedDate: '2026-12-10',
    status: 'Needs Clarification',
    assignedReviewer: 'David Okafor',
    brief: {
      businessName: 'Meridian Freight Ops',
      industry: 'Logistics & Supply Chain',
      projectTypeLabel: 'API / Integration',
      businessDescription:
        'Regional cold-chain freight forwarder coordinating port clearance and fleet handoffs.',
      targetAudience: 'Internal dispatch coordinators and customs brokers.',
      whatToBuild:
        'Event-driven middleware syncing carrier GPS pings with customs clearance milestones.',
      problemToSolve:
        'Dispatchers reconcile spreadsheet exports manually twice per day.',
      objectives: 'Automate exception alerts within 5 minutes of manifest status changes.',
      selectedFeatures: ['Admin / Operations Dashboard', 'Notifications & Email Workflows'],
      otherFeatures: 'Dead-letter queue inspector for failed carrier webhooks.',
      integrations: 'Samsara Telematics, PortNet EDI, Slack',
      technicalRequirements: 'Idempotent webhook ingestion with retry backoff.',
      budgetRange: '$15,000 – $35,000',
      preferredDeadline: '1 – 2 months',
      timelineNotes: 'Awaiting carrier API rate-limit confirmation.',
      referenceFileNames: [],
      sourceVersion: 'v1.0 · Client Intake (Sample)',
    },
    analysis: {
      ...cloneBriefAnalysisData(SAMPLE_AI_ANALYSIS),
      briefSummary:
        'Meridian Freight Ops needs reliable API orchestration bridging carrier telematics and customs status feeds into an exception-alert workflow.',
      businessGoal:
        'Replace manual spreadsheet reconciliation with near-real-time dispatch alerts.',
      complexity: 'High',
      clarificationQuestions: [
        'Does PortNet EDI expose REST webhooks or scheduled SFTP batch drops only?',
        'What maximum webhook burst volume occurs during peak port arrivals?',
      ],
    },
    internalNotes: [
      {
        id: 'note-log-1',
        author: 'David Okafor',
        createdAt: '2026-12-11 · 16:05',
        content: 'Waiting on PortNet technical spec before finalising effort estimate.',
      },
    ],
  },
  {
    id: 'DEMO-BRF-FIN52',
    reference: 'DEMO-BRF-FIN52',
    clientName: 'Alder & Co. Wealth',
    projectTitle: 'Client Onboarding Document Summarisation Workflow',
    projectType: 'AI Automation',
    submittedDate: '2026-12-15',
    status: 'Analysing',
    assignedReviewer: 'Marcus Chen',
    brief: {
      businessName: 'Alder & Co. Wealth',
      industry: 'Private Wealth Advisory',
      projectTypeLabel: 'AI Automation',
      businessDescription:
        'Independent fiduciary advisory serving founders and family trusts.',
      targetAudience: 'Client relationship managers preparing quarterly portfolio reviews.',
      whatToBuild:
        'Structured intake summarisation assistant extracting action items from client onboarding PDFs.',
      problemToSolve:
        'Advisors spend 3 hours per household manually structuring discovery meeting notes.',
      objectives: 'Standardise onboarding briefs with human-in-the-loop review before CRM entry.',
      selectedFeatures: ['AI Workflow & Summarisation', 'File Uploads & Document Handling'],
      otherFeatures: 'Side-by-side source citation view.',
      integrations: 'HubSpot, Microsoft 365',
      technicalRequirements: 'Zero external model training on client uploads.',
      budgetRange: '$35,000 – $75,000',
      preferredDeadline: '2 – 3 months',
      timelineNotes: 'Compliance review scheduled mid-January.',
      referenceFileNames: ['Onboarding-Checklist-Sample.pdf'],
      sourceVersion: 'v1.0 · Client Intake (Sample)',
    },
    analysis: {
      ...cloneBriefAnalysisData(SAMPLE_AI_ANALYSIS),
      briefSummary:
        'Alder & Co. Wealth seeks an AI-assisted onboarding brief extraction tool with mandatory advisor review prior to CRM synchronisation.',
      businessGoal: 'Reduce manual advisor prep time while preserving strict auditability.',
      complexity: 'Medium',
    },
    internalNotes: [],
  },
  {
    id: 'DEMO-BRF-ARC63',
    reference: 'DEMO-BRF-ARC63',
    clientName: 'Solstice Architecture',
    projectTitle: 'Editorial Portfolio & Project Monograph Platform',
    projectType: 'Website',
    submittedDate: '2026-12-16',
    status: 'New',
    assignedReviewer: 'Sora Takahashi',
    brief: {
      businessName: 'Solstice Architecture',
      industry: 'Architectural Practice',
      projectTypeLabel: 'Website',
      businessDescription:
        'Sustainable residential and cultural architecture practice across Melbourne and Kyoto.',
      targetAudience: 'Private residential patrons, cultural institutions, and architectural press.',
      whatToBuild:
        'Minimalist monograph showcase with discipline filtering and private press kit requests.',
      problemToSolve:
        'Existing site fails to communicate material craft and takes 6+ seconds to load high-res galleries.',
      objectives: 'Elevate studio positioning ahead of spring civic RFP submissions.',
      selectedFeatures: ['Content Management (CMS)', 'Search & Advanced Filtering'],
      otherFeatures: 'Typographic case-study layouts with print-friendly specs.',
      integrations: 'Responsive image CDN',
      technicalRequirements: 'Fluid transitions and crisp image optimization.',
      budgetRange: '$15,000 – $35,000',
      preferredDeadline: '1 – 2 months',
      timelineNotes: 'Flexible launch window.',
      referenceFileNames: [],
      sourceVersion: 'v1.0 · Client Intake (Sample)',
    },
    analysis: {
      ...cloneBriefAnalysisData(SAMPLE_AI_ANALYSIS),
      briefSummary:
        'Solstice Architecture requires an editorial portfolio website highlighting architectural monographs with responsive media optimization.',
      businessGoal: 'Attract civic and private residential commissions with refined digital presence.',
      complexity: 'Low',
    },
    internalNotes: [],
  },
  {
    id: 'DEMO-BRF-GAM77',
    reference: 'DEMO-BRF-GAM77',
    clientName: 'Pulse Arcade Concept',
    projectTitle: 'Multiplayer Trivia Mobile App MVP',
    projectType: 'Mobile App',
    submittedDate: '2026-12-03',
    status: 'Rejected',
    assignedReviewer: 'Elena Vance',
    rejectionReason:
      'Requested 3-week native iOS/Android launch with real-time multiplayer falls outside minimum quality & budget parameters.',
    brief: {
      businessName: 'Pulse Arcade Concept',
      industry: 'Consumer Entertainment',
      projectTypeLabel: 'Mobile App',
      businessDescription: 'Early-stage consumer gaming concept exploring live trivia nights.',
      targetAudience: 'Casual mobile gamers aged 18–34.',
      whatToBuild: 'Native iOS and Android real-time trivia app with in-app purchases.',
      problemToSolve: 'Launching an MVP ahead of holiday promo window.',
      objectives: 'Ship iOS + Android store builds in 21 days.',
      selectedFeatures: ['User Authentication & Roles', 'Payments & Subscriptions'],
      otherFeatures: '',
      integrations: 'Apple Pay, Google Play Billing',
      technicalRequirements: 'Sub-100ms WebSocket quiz sync.',
      budgetRange: 'Under $15,000',
      preferredDeadline: 'Within 4 weeks',
      timelineNotes: 'Hard holiday launch deadline.',
      referenceFileNames: [],
      sourceVersion: 'v1.0 · Client Intake (Sample)',
    },
    analysis: {
      ...cloneBriefAnalysisData(SAMPLE_AI_ANALYSIS),
      briefSummary:
        'Early-stage consumer mobile game requiring native dual-platform deployment and real-time multiplayer within 3 weeks.',
      complexity: 'High',
    },
    internalNotes: [
      {
        id: 'note-gam-1',
        author: 'Elena Vance',
        createdAt: '2026-12-05 · 10:15',
        content: 'Declined politely and shared realistic phased roadmap options.',
      },
    ],
  },
];

export const SAMPLE_AGENCY_PROJECTS: AgencyProjectRecord[] = [
  {
    id: 'PRJ-VESPERA',
    name: 'Vespera Botanicals Storefront',
    clientName: 'Vespera Botanicals',
    projectType: 'E-commerce',
    objective:
      'Launch a custom mobile-first D2C storefront with recurring refill subscriptions ahead of the Q1 campaign.',
    ownerId: 'tm-elena',
    currentPhase: 'Phase 02 · Storefront Build',
    health: 'On Track',
    startDate: '2026-11-18',
    targetDate: '2027-01-30',
    latestUpdate:
      'Cart subscription cadence toggle passed internal UX review; Stripe staging webhooks wired.',
    sourceRequestId: 'DEMO-BRF-RET41',
    sourceReference: 'DEMO-BRF-RET41',
    milestones: [
      {
        id: 'ms-vesp-1',
        title: 'Commerce Schema & Cart UX Sign-Off',
        description:
          'Finalize product catalog structure, subscription cadence rules, and mobile cart wireframes.',
        targetDate: '2026-12-04',
        status: 'Completed',
        completionProgress: 100,
        clientVisible: true,
      },
      {
        id: 'ms-vesp-2',
        title: 'Storefront Pages & Subscription Drawer',
        description:
          'Build responsive product pages, regimen pairings, and the interactive 30/60-day refill cart drawer.',
        targetDate: '2026-12-22',
        status: 'In Progress',
        completionProgress: 65,
        clientVisible: true,
      },
      {
        id: 'ms-vesp-3',
        title: 'Klaviyo Lifecycle & Checkout QA',
        description:
          'Verify automated replenishment emails, UK multi-currency checkout, and cross-device QA.',
        targetDate: '2027-01-12',
        status: 'Planned',
        completionProgress: 10,
        clientVisible: true,
      },
      {
        id: 'ms-vesp-4',
        title: 'Production Cutover & Launch Audit',
        description: 'Internal DevOps DNS cutover checklist and post-release monitoring.',
        targetDate: '2027-01-28',
        status: 'Planned',
        completionProgress: 0,
        clientVisible: false,
      },
    ],
    tasks: [
      {
        id: 'tsk-v-1',
        projectId: 'PRJ-VESPERA',
        title: 'Finalise mobile PDP regimen pairing layout',
        description: 'Implement responsive ingredient drawer and serum pairing cards.',
        assigneeId: 'tm-sora',
        priority: 'Medium',
        dueDate: '2026-12-12',
        status: 'Done',
        milestoneId: 'ms-vesp-1',
        comments: [
          {
            id: 'c-v-1',
            author: 'Sora Takahashi',
            createdAt: '2026-12-11 · 15:30',
            text: 'Approved by Vespera brand lead with minor spacing polish.',
          },
        ],
      },
      {
        id: 'tsk-v-2',
        projectId: 'PRJ-VESPERA',
        title: 'Wire 30/60-day refill toggle in slide-over cart',
        description: 'Persist selected billing interval in cart line-item attributes.',
        assigneeId: 'tm-david',
        priority: 'High',
        dueDate: '2026-12-19',
        status: 'In Progress',
        milestoneId: 'ms-vesp-2',
        comments: [
          {
            id: 'c-v-2',
            author: 'David Okafor',
            createdAt: '2026-12-16 · 11:05',
            text: 'Interval switching verified in staging; finishing discount label.',
          },
        ],
      },
      {
        id: 'tsk-v-3',
        projectId: 'PRJ-VESPERA',
        title: 'Validate Stripe subscription webhook retries',
        description: 'Ensure idempotent handling for invoice.payment_failed events.',
        assigneeId: 'tm-marcus',
        priority: 'High',
        dueDate: '2026-12-21',
        status: 'In Review',
        milestoneId: 'ms-vesp-2',
        comments: [],
      },
      {
        id: 'tsk-v-4',
        projectId: 'PRJ-VESPERA',
        title: 'Configure UK duties & multi-currency preview',
        description: 'Add currency switcher validation for GBP checkout test cases.',
        assigneeId: 'tm-david',
        priority: 'Medium',
        dueDate: '2026-12-28',
        status: 'To Do',
        milestoneId: 'ms-vesp-3',
        comments: [],
      },
      {
        id: 'tsk-v-5',
        projectId: 'PRJ-VESPERA',
        title: 'Draft post-launch merchant CMS guide',
        description: 'Short walkthrough doc covering seasonal bundle creation.',
        assigneeId: 'tm-elena',
        priority: 'Low',
        dueDate: '2027-01-18',
        status: 'Backlog',
        milestoneId: 'ms-vesp-4',
        comments: [],
      },
    ],
    updates: [
      {
        id: 'upd-vesp-1',
        title: 'Phase 02 Storefront Build Progress',
        message:
          'Your mobile product pages and interactive 30/60-day refill cart toggle are now running on staging. We will share a preview walkthrough link ahead of Friday review.',
        authorName: 'Elena Vance',
        publishedAt: '2026-12-16 · 14:30',
        isPublished: true,
      },
      {
        id: 'upd-vesp-2',
        title: 'Internal Billing Edge-Case Draft (Unpublished)',
        message:
          'Internal engineering draft: reviewing Stripe retry margin scenarios before publishing summary to client.',
        authorName: 'Marcus Chen',
        publishedAt: '2026-12-16 · 17:45',
        isPublished: false,
      },
      {
        id: 'upd-vesp-3',
        title: 'Commerce Schema & Cart UX Approved',
        message:
          'Thank you for signing off on the regimen pairing layouts and subscription rules. Development has moved smoothly into Phase 02.',
        authorName: 'Elena Vance',
        publishedAt: '2026-12-04 · 16:45',
        isPublished: true,
      },
    ],
    clarifications: [
      {
        id: 'clr-vesp-1',
        question:
          'For UK orders exceeding the VAT threshold, should duties be included in the displayed GBP product price or itemised at checkout?',
        askedBy: 'Elena Vance',
        askedAt: '2026-12-15 · 11:20',
        status: 'Pending',
      },
      {
        id: 'clr-vesp-2',
        question:
          'Please confirm whether first-time refill subscribers receive a 10% or 15% introductory cadence discount.',
        askedBy: 'Elena Vance',
        askedAt: '2026-12-02 · 09:15',
        status: 'Answered',
        answer: 'Confirmed at 15% off for the first two refill cycles, then 10% ongoing.',
        answeredAt: '2026-12-02 · 15:10',
      },
    ],
    portalComments: [
      {
        id: 'pcm-vesp-1',
        authorName: 'Elena Vance',
        authorRole: 'Project Team',
        createdAt: '2026-12-15 · 16:00',
        text: 'Looking forward to sharing the staging link for the refill cart drawer later this week.',
        isClientVisible: true,
      },
      {
        id: 'pcm-vesp-2',
        authorName: 'Claire Bennett (Client)',
        authorRole: 'Client',
        createdAt: '2026-12-16 · 09:20',
        text: 'Thank you! Our merchandising team also finalised the Q1 serum bundle copy whenever you are ready.',
        isClientVisible: true,
      },
      {
        id: 'pcm-vesp-3',
        authorName: 'David Okafor',
        authorRole: 'Project Team',
        createdAt: '2026-12-16 · 12:10',
        text: 'INTERNAL STAFF NOTE: Holding Shopify rate-limit stress test until Marcus finishes webhook retries.',
        isClientVisible: false,
      },
    ],
    sharedFiles: [
      {
        id: 'file-vesp-1',
        name: 'Vespera-Lookbook-2026.pdf',
        size: 2450120,
        extension: 'PDF',
        uploadedAt: '2026-11-18',
        accessLabel: 'Shared with Delivery Team (Demo)',
      },
      {
        id: 'file-vesp-2',
        name: 'Refill-Packaging-Assets.png',
        size: 940200,
        extension: 'PNG',
        uploadedAt: '2026-12-05',
        accessLabel: 'Shared with Delivery Team (Demo)',
      },
    ],
  },
  {
    id: 'PRJ-KESTREL',
    name: 'Kestrel Health Intake Portal',
    clientName: 'Kestrel Health Clinic',
    projectType: 'Web App / SaaS',
    objective:
      'Replace paper pre-visit PDFs with a guided patient intake portal and clinician triage queue.',
    ownerId: 'tm-marcus',
    currentPhase: 'Phase 01 · Architecture & Triage Forms',
    health: 'At Risk',
    startDate: '2026-12-02',
    targetDate: '2027-02-20',
    latestUpdate:
      'Waiting on clinic IT to confirm FHIR sandbox credentials; intake UI running ahead of schedule.',
    sourceRequestId: 'DEMO-BRF-HLTH18',
    sourceReference: 'DEMO-BRF-HLTH18',
    milestones: [
      {
        id: 'ms-kes-1',
        title: 'RBAC Matrix & EHR Sandbox Access',
        description:
          'Verify clinician role boundaries and establish test connectivity with clinic EHR sandbox.',
        targetDate: '2026-12-20',
        status: 'Delayed',
        completionProgress: 45,
        clientVisible: true,
      },
      {
        id: 'ms-kes-2',
        title: 'Patient Multi-Step Intake Flow',
        description:
          'Deliver mobile-friendly pre-visit questionnaire with save-and-resume patient access.',
        targetDate: '2027-01-15',
        status: 'In Progress',
        completionProgress: 50,
        clientVisible: true,
      },
    ],
    tasks: [
      {
        id: 'tsk-k-1',
        projectId: 'PRJ-KESTREL',
        title: 'Confirm EHR FHIR sandbox token scopes',
        description: 'Follow up with clinic IT director for OAuth test credentials.',
        assigneeId: 'tm-marcus',
        priority: 'High',
        dueDate: '2026-12-15',
        status: 'In Progress',
        milestoneId: 'ms-kes-1',
        comments: [
          {
            id: 'c-k-1',
            author: 'Marcus Chen',
            createdAt: '2026-12-16 · 17:10',
            text: 'Clinic IT promised sandbox keys by Friday morning.',
          },
        ],
      },
      {
        id: 'tsk-k-2',
        projectId: 'PRJ-KESTREL',
        title: 'Design clinician triage readiness badges',
        description: 'High-contrast indicator states for missing referral PDFs.',
        assigneeId: 'tm-sora',
        priority: 'Medium',
        dueDate: '2026-12-24',
        status: 'To Do',
        milestoneId: 'ms-kes-2',
        comments: [],
      },
      {
        id: 'tsk-k-3',
        projectId: 'PRJ-KESTREL',
        title: 'Set up patient save-and-resume draft flow',
        description: 'Allow multi-step intake completion across mobile sessions.',
        assigneeId: 'tm-david',
        priority: 'Low',
        dueDate: '2027-01-09',
        status: 'Backlog',
        milestoneId: 'ms-kes-2',
        comments: [],
      },
    ],
    updates: [
      {
        id: 'upd-kes-1',
        title: 'Patient Intake Flow Milestone Progress',
        message:
          'Patient intake screens are progressing smoothly. We are coordinating with your IT team on sandbox credentials so integration testing can begin next week.',
        authorName: 'Marcus Chen',
        publishedAt: '2026-12-15 · 17:20',
        isPublished: true,
      },
      {
        id: 'upd-kes-2',
        title: 'Internal Risk Assessment Draft',
        message:
          'INTERNAL ONLY: Potential 1-week buffer needed if EHR sandbox firewall whitelist is delayed.',
        authorName: 'Marcus Chen',
        publishedAt: '2026-12-16 · 08:50',
        isPublished: false,
      },
    ],
    clarifications: [
      {
        id: 'clr-kes-1',
        question:
          'Which FHIR resource version (R4 or STU3) does your clinic EHR sandbox expose for patient intake write-back?',
        askedBy: 'Marcus Chen',
        askedAt: '2026-12-14 · 10:05',
        status: 'Pending',
      },
    ],
    portalComments: [
      {
        id: 'pcm-kes-1',
        authorName: 'Marcus Chen',
        authorRole: 'Project Team',
        createdAt: '2026-12-14 · 10:15',
        text: 'Please let us know once your IT contact has generated the FHIR test credentials.',
        isClientVisible: true,
      },
      {
        id: 'pcm-kes-2',
        authorName: 'Marcus Chen',
        authorRole: 'Project Team',
        createdAt: '2026-12-16 · 17:15',
        text: 'INTERNAL STAFF ONLY: Escalate sandbox delay in Monday standup if keys are not received.',
        isClientVisible: false,
      },
    ],
    sharedFiles: [
      {
        id: 'file-kes-1',
        name: 'Intake-Field-Matrix.pdf',
        size: 620400,
        extension: 'PDF',
        uploadedAt: '2026-12-02',
        accessLabel: 'Shared with Delivery Team (Demo)',
      },
    ],
  },
];

export const SAMPLE_ACTIVITY_TIMELINE: AgencyActivityEvent[] = [
  {
    id: 'act-1',
    requestId: 'DEMO-BRF-FIT24',
    type: 'Request submitted',
    summary: 'Atelier Form Fitness Studio submitted project brief DEMO-BRF-FIT24 (Website).',
    actor: 'Client Intake',
    timestamp: '2026-12-14 · 10:15',
    isSample: true,
  },
  {
    id: 'act-2',
    requestId: 'DEMO-BRF-FIT24',
    type: 'AI plan generated',
    summary: 'Draft scope, 4 delivery phases, and clarification questions prepared for DEMO-BRF-FIT24.',
    actor: 'AI Brief Analyst (Sample)',
    timestamp: '2026-12-14 · 10:16',
    isSample: true,
  },
  {
    id: 'act-3',
    projectId: 'PRJ-VESPERA',
    requestId: 'DEMO-BRF-RET41',
    type: 'Scope approved',
    summary: 'Vespera Botanicals scope approved and converted to active project PRJ-VESPERA.',
    actor: 'Elena Vance',
    timestamp: '2026-11-16 · 14:15',
    isSample: true,
  },
  {
    id: 'act-4',
    projectId: 'PRJ-VESPERA',
    type: 'Milestone updated',
    summary: 'Milestone "Commerce Schema & Cart UX Sign-Off" marked Completed on PRJ-VESPERA.',
    actor: 'Elena Vance',
    timestamp: '2026-12-04 · 16:40',
    isSample: true,
  },
  {
    id: 'act-5',
    projectId: 'PRJ-VESPERA',
    type: 'Task status changed',
    summary: 'Task "Validate Stripe subscription webhook retries" moved to In Review.',
    actor: 'Marcus Chen',
    timestamp: '2026-12-16 · 13:20',
    isSample: true,
  },
  {
    id: 'act-6',
    projectId: 'PRJ-KESTREL',
    type: 'Milestone updated',
    summary: 'Milestone "RBAC Matrix & EHR Sandbox Access" flagged Delayed pending IT keys.',
    actor: 'Marcus Chen',
    timestamp: '2026-12-16 · 17:12',
    isSample: true,
  },
];

export function formatCurrentTimestamp(): string {
  const now = new Date();
  const datePart = now.toISOString().slice(0, 10);
  const timePart = now.toTimeString().slice(0, 5);
  return `${datePart} · ${timePart}`;
}

export function buildProjectFromRequest(
  request: AgencyRequestRecord,
  existingProjectCount: number
): AgencyProjectRecord {
  const shortSuffix = request.reference.replace(/^DEMO-BRF-/i, '').slice(0, 8) || `${existingProjectCount + 1}`;
  const projectId = `PRJ-${shortSuffix}`;
  const startDate = new Date().toISOString().slice(0, 10);
  const targetObj = new Date();
  targetObj.setDate(targetObj.getDate() + 56);
  const targetDate = targetObj.toISOString().slice(0, 10);

  const milestones: ProjectMilestone[] = request.analysis.phases.map((phase, idx) => {
    const msDate = new Date();
    msDate.setDate(msDate.getDate() + (idx + 1) * 14);
    return {
      id: `ms-${projectId.toLowerCase()}-${idx + 1}`,
      title: `${phase.phaseNumber}: ${phase.name}`,
      description: phase.objective,
      targetDate: msDate.toISOString().slice(0, 10),
      status: idx === 0 ? 'In Progress' : 'Planned',
      completionProgress: idx === 0 ? 20 : 0,
      clientVisible: true,
    };
  });

  const tasks: ProjectTask[] = [];
  request.analysis.phases.forEach((phase, phaseIdx) => {
    const ms = milestones[phaseIdx];
    phase.draftTasks.forEach((taskTitle, taskIdx) => {
      const due = new Date();
      due.setDate(due.getDate() + phaseIdx * 14 + (taskIdx + 1) * 4);
      const assignee =
        SAMPLE_TEAM_MEMBERS[(phaseIdx + taskIdx) % SAMPLE_TEAM_MEMBERS.length];
      tasks.push({
        id: `tsk-${projectId.toLowerCase()}-${phaseIdx + 1}-${taskIdx + 1}`,
        projectId,
        title: taskTitle,
        description: `Generated from ${phase.phaseNumber} (${phase.name}): ${phase.objective}`,
        assigneeId: assignee.id,
        priority: taskIdx === 0 ? 'High' : 'Medium',
        dueDate: due.toISOString().slice(0, 10),
        status: phaseIdx === 0 && taskIdx === 0 ? 'To Do' : 'Backlog',
        milestoneId: ms?.id,
        comments: [],
      });
    });
  });

  const firstPhase = request.analysis.phases[0];
  const nowTimestamp = formatCurrentTimestamp();

  return {
    id: projectId,
    name: `${request.clientName} — ${request.projectType}`,
    clientName: request.clientName,
    projectType: request.projectType,
    objective: request.analysis.businessGoal || request.brief.objectives,
    ownerId: SAMPLE_TEAM_MEMBERS[0].id,
    currentPhase: firstPhase
      ? `${firstPhase.phaseNumber} · ${firstPhase.name}`
      : 'Phase 01 · Discovery',
    health: 'On Track',
    startDate,
    targetDate,
    latestUpdate: `Kickoff prepared from approved brief ${request.reference}.`,
    sourceRequestId: request.id,
    sourceReference: request.reference,
    milestones,
    tasks,
    updates: [
      {
        id: `upd-${projectId.toLowerCase()}-1`,
        title: 'Project Kickoff & Scope Confirmed',
        message: `Welcome to your ${request.clientName} workspace. Your approved scope is organised into ${milestones.length} milestones and Phase 01 discovery is now underway.`,
        authorName: SAMPLE_TEAM_MEMBERS[0].name,
        publishedAt: nowTimestamp,
        isPublished: true,
      },
    ],
    clarifications: request.analysis.clarificationQuestions.map((question, idx) => ({
      id: `clr-${projectId.toLowerCase()}-${idx + 1}`,
      question,
      askedBy: SAMPLE_TEAM_MEMBERS[0].name,
      askedAt: nowTimestamp,
      status: 'Pending',
    })),
    portalComments: [],
    sharedFiles: request.brief.referenceFileNames.map((fileName, idx) => ({
      id: `file-${projectId.toLowerCase()}-${idx + 1}`,
      name: fileName,
      size: 512000,
      extension: fileName.split('.').pop()?.toUpperCase() || 'PDF',
      uploadedAt: startDate,
      accessLabel: 'Shared from Client Intake (Demo)',
    })),
  };
}
