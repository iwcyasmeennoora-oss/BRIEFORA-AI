import { BriefAnalysisData, OriginalBriefOverviewData } from '../types/briefAnalysis';
import { SubmittedBriefRecord } from '../types/briefWizard';
import { getProjectTypeLabel } from '../utils/briefValidation';

export const SAMPLE_ORIGINAL_BRIEF: OriginalBriefOverviewData = {
  businessName: 'Atelier Form Fitness Studio',
  industry: 'Boutique Fitness & Wellness',
  projectTypeLabel: 'Website',
  businessDescription:
    'A neighborhood boutique Pilates, strength conditioning, and recovery studio offering small-group sessions and 1-on-1 personal training for busy local professionals.',
  targetAudience:
    'Local adults aged 24–52 seeking structured small-group fitness classes, beginner-friendly assessments, and flexible weekly scheduling.',
  whatToBuild:
    'A modern studio website with live class & trainer booking, mobile-friendly schedule filtering, and direct WhatsApp enquiry flows for trial packs and private coaching.',
  problemToSolve:
    'Prospective members currently message the studio on Instagram or wait for manual callbacks to check class availability, causing missed trial bookings and front-desk bottlenecks.',
  objectives:
    'Increase first-time trial bookings by making class availability visible online, route bespoke coaching enquiries straight to WhatsApp with pre-filled context, and give studio staff an organised daily booking overview.',
  selectedFeatures: [
    'Class & Session Online Booking',
    'WhatsApp Quick Enquiry Integration',
    'Content Management (CMS)',
    'Notifications & Email Workflows',
    'Client Portal & Approvals',
    'Search & Advanced Filtering',
  ],
  otherFeatures:
    'Instructor bios with specialty tags, intro-pack highlight section, and studio location map with parking notes.',
  integrations: 'WhatsApp Business click-to-chat, Google Calendar / studio booking feed, Stripe (optional deposit for intro packs)',
  technicalRequirements:
    'Fast mobile load performance for commuters, clean SEO metadata for local search, GDPR-compliant enquiry consent checkbox.',
  budgetRange: '$15,000 – $35,000',
  preferredDeadline: '1 – 2 months',
  timelineNotes:
    'Studio is launching a new morning Reformer schedule in 8 weeks and would like the booking flow live ahead of local outreach.',
  referenceFileNames: ['Atelier-Form-Brand-Palette.pdf', 'Class-Schedule-Matrix.docx'],
  sourceVersion: 'v1.0 · Client Intake (Sample)',
};

export const SAMPLE_AI_ANALYSIS: BriefAnalysisData = {
  briefSummary:
    'Atelier Form Fitness Studio requires a responsive, mobile-first business website focused on converting local visitors into booked trial members. The core experience combines an editorial brand showcase, an interactive class and personal-training booking schedule, and context-aware WhatsApp enquiry buttons so prospects can immediately ask questions or reserve intro sessions without front-desk delays.',
  businessGoal:
    'Reduce manual scheduling friction at the front desk while increasing weekly trial pass bookings and high-intent private coaching enquiries ahead of the studio’s upcoming Reformer schedule launch.',
  targetUsers: [
    'Prospective local members comparing class formats, pricing packs, and intro trial offers on mobile devices.',
    'Returning studio clients checking weekly class availability, instructor schedules, and studio updates.',
    'Studio front-desk coordinators and trainers reviewing incoming bookings and responding to WhatsApp enquiries.',
  ],
  requirements: [
    'Editorial homepage showcasing studio philosophy, class disciplines, trainer profiles, and intro trial offers.',
    'Interactive weekly schedule view with filters by class type, trainer, and time of day.',
    'Online class and 1-on-1 assessment booking flow with automated email confirmation and calendar invite.',
    'Pre-filled WhatsApp Business enquiry triggers positioned on key pages (Trial Offer, Private Coaching, Schedule).',
    'Lightweight CMS so studio managers can update class descriptions, trainer bios, and seasonal timetables without developer help.',
    'Privacy-compliant contact and booking consent capture aligned with local data protection standards.',
  ],
  clarificationQuestions: [
    'Do you already use a studio management platform (e.g. Mindbody, Momence, ClassPass, or Mariana Tek) that should sync availability, or do you need a standalone booking tool?',
    'Should online booking collect payment or a refundable deposit upfront for trial sessions, or confirm reservations as pay-at-studio?',
    'Which WhatsApp Business number will receive enquiries, and do different enquiry types (group classes vs. private PT) route to the same desk?',
    'Will photography and instructor copy be ready before design sprint week 2, or should the scope include a local studio photography brief?',
  ],
  assumptions: [
    'Brand guidelines, logo files, and baseline photography are available from the client prior to visual design sign-off.',
    'Booking confirmations will be handled via standard email notifications rather than paid SMS gateways in Phase 1.',
    'The studio requires English-only copy for the initial public launch.',
    'No native iOS or Android mobile app is required; a fast responsive web experience covers mobile visitors.',
  ],
  risks: [
    'Third-party booking widget styling constraints could clash with the studio’s editorial aesthetic if an embedded iframe is mandatory.',
    'Delayed delivery of final class timetables and trainer photography could compress QA time ahead of the 8-week schedule launch.',
    'Unclear rules around cancellation windows and waitlists may cause edge-case disputes once self-serve booking goes live.',
  ],
  dependencies: [
    'Client selection and API/embed credentials for the chosen booking engine or calendar sync provider.',
    'Verified WhatsApp Business phone number and approved pre-filled message templates.',
    'Payment processor account (e.g. Stripe) if upfront deposits are confirmed for trial packs.',
    'Domain DNS access and studio email sender verification (SPF/DKIM) for reliable booking confirmations.',
  ],
  complexity: 'Medium',
  phases: [
    {
      id: 'phase-1',
      phaseNumber: 'Phase 01',
      name: 'Discovery, Booking Architecture & UX Wireframes',
      objective:
        'Confirm booking provider integration approach, finalize sitemap, and validate mobile booking & WhatsApp user journeys.',
      draftTasks: [
        'Run technical discovery on client booking tool vs. lightweight native scheduling integration',
        'Map mobile-first user flows for trial booking and WhatsApp enquiry routing',
        'Deliver low-fidelity wireframes for Home, Schedule, Trainers, and Trial Booking pages',
      ],
      dependencyNotes:
        'Requires client confirmation on existing booking software and payment deposit policy.',
    },
    {
      id: 'phase-2',
      phaseNumber: 'Phase 02',
      name: 'Editorial Design System & Core Website Build',
      objective:
        'Craft the studio’s visual identity in code and build CMS-managed pages for classes, trainers, and pricing.',
      draftTasks: [
        'Establish responsive typography, colour tokens, and reusable editorial page sections',
        'Build Home, Class Disciplines, Trainer Directory, and Intro Offer pages',
        'Configure CMS collections so studio staff can manage timetables and trainer bios',
      ],
      dependencyNotes:
        'Depends on Phase 01 wireframe sign-off and receipt of brand photography & copy.',
    },
    {
      id: 'phase-3',
      phaseNumber: 'Phase 03',
      name: 'Online Booking & WhatsApp Enquiry Integration',
      objective:
        'Connect live class reservation flows, confirmation emails, and context-rich WhatsApp handoffs.',
      draftTasks: [
        'Implement interactive timetable filters and real-time slot selection states',
        'Wire contextual WhatsApp click-to-chat triggers with pre-populated enquiry details',
        'Set up automated booking confirmation emails and calendar (.ics) attachments',
      ],
      dependencyNotes:
        'Requires verified WhatsApp Business number, booking API credentials, and DNS email setup.',
    },
    {
      id: 'phase-4',
      phaseNumber: 'Phase 04',
      name: 'QA Testing, Local SEO & Launch Readiness',
      objective:
        'Verify end-to-end mobile booking reliability, local search readiness, and smooth studio handover.',
      draftTasks: [
        'Execute cross-device mobile testing across booking, form validation, and WhatsApp deep links',
        'Configure local studio structured data, OpenGraph tags, and Lighthouse performance audit',
        'Conduct CMS handover walkthrough with studio front-desk staff prior to launch',
      ],
      dependencyNotes:
        'Depends on Phase 03 integration completion and domain DNS cutover window.',
    },
  ],
};

export function createOverviewFromSubmittedBrief(
  record: SubmittedBriefRecord
): OriginalBriefOverviewData {
  const { data } = record;
  return {
    businessName: data.businessName,
    industry: data.industry,
    projectTypeLabel: getProjectTypeLabel(data.projectType),
    businessDescription: data.businessDescription,
    targetAudience: data.targetAudience,
    whatToBuild: data.whatToBuild,
    problemToSolve: data.problemToSolve,
    objectives: data.objectives,
    selectedFeatures: data.requiredFeatures,
    otherFeatures: data.otherFeatures,
    integrations: data.requiredIntegrations,
    technicalRequirements: data.technicalRequirements,
    budgetRange: data.budgetRange || 'Not specified',
    preferredDeadline: data.preferredDeadline,
    timelineNotes: data.timelineNotes,
    referenceFileNames: data.referenceFiles.map((file) => file.name),
    sourceVersion: 'v1.0 · Client Intake (Session)',
  };
}

export function cloneBriefAnalysisData(source: BriefAnalysisData): BriefAnalysisData {
  return {
    ...source,
    targetUsers: [...source.targetUsers],
    requirements: [...source.requirements],
    clarificationQuestions: [...source.clarificationQuestions],
    assumptions: [...source.assumptions],
    risks: [...source.risks],
    dependencies: [...source.dependencies],
    phases: source.phases.map((phase) => ({
      ...phase,
      draftTasks: [...phase.draftTasks],
    })),
  };
}
