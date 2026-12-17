export type AnalysisComplexity = 'Low' | 'Medium' | 'High';

export type AnalysisReviewStatus = 'Draft Ready for Review' | 'Demo approval completed';

export interface AnalysisPhase {
  id: string;
  phaseNumber: string;
  name: string;
  objective: string;
  draftTasks: string[];
  dependencyNotes: string;
}

export interface BriefAnalysisData {
  briefSummary: string;
  businessGoal: string;
  targetUsers: string[];
  requirements: string[];
  clarificationQuestions: string[];
  assumptions: string[];
  risks: string[];
  dependencies: string[];
  complexity: AnalysisComplexity;
  phases: AnalysisPhase[];
}

export interface OriginalBriefOverviewData {
  businessName: string;
  industry: string;
  projectTypeLabel: string;
  businessDescription: string;
  targetAudience: string;
  whatToBuild: string;
  problemToSolve: string;
  objectives: string;
  selectedFeatures: string[];
  otherFeatures: string;
  integrations: string;
  technicalRequirements: string;
  budgetRange: string;
  preferredDeadline: string;
  timelineNotes: string;
  referenceFileNames: string[];
  sourceVersion: string;
}
