export type RoleId =
  | "software-engineer"
  | "product-manager"
  | "data-scientist"
  | "engineering-manager"
  | "product-designer"
  | "solutions-architect";

export type SeniorityId = "junior" | "mid" | "senior" | "staff" | "manager";

export type IndustryId =
  | "saas"
  | "fintech"
  | "healthcare"
  | "ecommerce"
  | "enterprise"
  | "general";

export type InterviewFormatId =
  | "recruiter-screen"
  | "behavioral-loop"
  | "technical-design"
  | "case-product"
  | "leadership-panel"
  | "full-loop";

export type TimelinePresetId = "1-week" | "2-weeks" | "4-weeks" | "8-weeks";

export type CategoryId =
  | "recruiter-screen"
  | "behavioral"
  | "technical"
  | "situational"
  | "leadership"
  | "case";

export type Difficulty = "Foundational" | "Intermediate" | "Advanced";

export type ConfidenceLevel = 1 | 2 | 3 | 4 | 5;

export interface UserSetup {
  configured: boolean;
  displayName: string;
  role: RoleId;
  seniority: SeniorityId;
  industry: IndustryId;
  interviewFormat: InterviewFormatId;
  timelineMode: "preset" | "date";
  timelinePreset: TimelinePresetId;
  interviewDate?: string;
  dailyMinutes: number;
  timerDefaultEnabled: boolean;
  reducedMotionPreference: "system" | "reduce";
  updatedAt: string;
}

export interface StructureStep {
  label: string;
  guidance: string;
}

export interface RubricCriterion {
  id: string;
  criterion: string;
  description: string;
  keywords: string[];
  weight: number;
}

export interface QuestionItem {
  id: string;
  title: string;
  prompt: string;
  category: CategoryId;
  roles: RoleId[];
  seniorities: SeniorityId[];
  difficulty: Difficulty;
  topic: string;
  estimatedMinutes: number;
  recommendedSeconds: number;
  whyAsked: string;
  instructions: string[];
  suggestedStructure: {
    framework: string;
    steps: StructureStep[];
  };
  rubric: RubricCriterion[];
  sampleOutline: string;
  followUps: string[];
}

export interface PlanTask {
  id: string;
  dayIndex: number;
  phase: string;
  title: string;
  description: string;
  category?: CategoryId;
  questionId?: string;
  estimatedMinutes: number;
  completed: boolean;
  completedAt?: string;
  custom?: boolean;
}

export interface FeedbackDimension {
  name: string;
  score: number;
  note: string;
}

export interface NextStepAction {
  label: string;
  actionType: "retry" | "next-question" | "add-plan-task" | "review-questions";
  targetId?: string;
  description: string;
}

export interface ResponseFeedback {
  source: "local-rubric" | "ai-server";
  sourceLabel: string;
  overallScore: number;
  wordCount: number;
  dimensions: FeedbackDimension[];
  strengths: string[];
  improvements: string[];
  suggestedStructure: {
    framework: string;
    steps: StructureStep[];
  };
  nextSteps: NextStepAction[];
  disclaimer: string;
}

export interface PracticeAttempt {
  id: string;
  questionId: string;
  category: CategoryId;
  answerText: string;
  durationSeconds: number;
  confidenceRating: ConfidenceLevel;
  hasLocalAudioNote: boolean;
  audioDurationSeconds?: number;
  feedback: ResponseFeedback;
  createdAt: string;
}

export interface SavedBookmark {
  questionId: string;
  savedAt: string;
  note: string;
}

export interface MockInterviewTurn {
  questionId: string;
  questionTitle: string;
  interviewerPrompt: string;
  candidateAnswer: string;
  interviewerReaction: string;
  score: number;
  durationSeconds: number;
  wpm: number;
  fillerCount: number;
}

export interface MockInterviewSession {
  id: string;
  role: RoleId;
  seniority: SeniorityId;
  industry: IndustryId;
  interviewFormat: InterviewFormatId;
  status: "passed" | "needs-prep" | "failed-integrity";
  integrityStatus: "clean" | "violated";
  violationReason?: string;
  violationTimestamp?: string;
  engineSource: "ai-server" | "local-adaptive";
  engineLabel: string;
  overallScore: number;
  turns: MockInterviewTurn[];
  summaryStrengths: string[];
  summaryImprovements: string[];
  durationSeconds: number;
  createdAt: string;
}

export interface AppState {
  version: 1;
  setup: UserSetup;
  plan: PlanTask[];
  attempts: PracticeAttempt[];
  bookmarks: SavedBookmark[];
  mockSessions: MockInterviewSession[];
  drafts: Record<string, string>;
  isSampleData?: boolean;
}
