import type { AppState, PracticeAttempt, UserSetup } from "@/types/coaching";
import { generatePreparationPlan } from "@/lib/plan-generator";
import { getQuestionById } from "@/data/questions";
import { evaluateResponseWithRubric } from "@/lib/rubric-engine";

export const STORAGE_KEY = "cadence_prep_state_v1";

export function createDefaultSetup(): UserSetup {
  return {
    configured: false,
    displayName: "",
    role: "software-engineer",
    seniority: "senior",
    industry: "saas",
    interviewFormat: "full-loop",
    timelineMode: "preset",
    timelinePreset: "2-weeks",
    dailyMinutes: 35,
    timerDefaultEnabled: true,
    reducedMotionPreference: "system",
    updatedAt: new Date(0).toISOString(),
  };
}

export function createInitialAppState(): AppState {
  const setup = createDefaultSetup();
  return {
    version: 1,
    setup,
    plan: generatePreparationPlan(setup),
    attempts: [],
    bookmarks: [],
    mockSessions: [],
    drafts: {},
    isSampleData: false,
  };
}

export function createSampleWorkspaceState(): AppState {
  const now = Date.now();
  const setup: UserSetup = {
    configured: true,
    displayName: "Alex (Sample Profile)",
    role: "software-engineer",
    seniority: "senior",
    industry: "saas",
    interviewFormat: "full-loop",
    timelineMode: "preset",
    timelinePreset: "2-weeks",
    dailyMinutes: 40,
    timerDefaultEnabled: true,
    reducedMotionPreference: "system",
    updatedAt: new Date(now - 1000 * 60 * 60 * 48).toISOString(),
  };

  const plan = generatePreparationPlan(setup).map((task, idx) =>
    idx < 3
      ? {
          ...task,
          completed: true,
          completedAt: new Date(now - 1000 * 60 * 60 * (36 - idx * 10)).toISOString(),
        }
      : task
  );

  const sampleAnswers: {
    questionId: string;
    answerText: string;
    confidence: 1 | 2 | 3 | 4 | 5;
    durationSeconds: number;
    hoursAgo: number;
  }[] = [
    {
      questionId: "rs-career-narrative",
      answerText:
        "Currently I am a Senior Software Engineer leading checkout reliability on a SaaS billing platform processing 4M monthly transactions. Over the last three years I owned our migration from synchronous payment webhooks to an idempotent event-driven queue, which cut checkout timeout errors by 38% and saved 12 hours of weekly on-call triage. Next, I am looking for a team scaling multi-region financial infrastructure where reliability and clear architectural ownership directly impact customer trust.",
      confidence: 4,
      durationSeconds: 112,
      hoursAgo: 32,
    },
    {
      questionId: "beh-disagreement-data",
      answerText:
        "During a Q3 billing rewrite, our product manager pushed to ship multi-currency invoicing in the same release as our ledger migration. I understood their concern around an enterprise renewal deadline, so I mapped the concurrency and rounding edge cases in a 1-page RFC. Instead of blocking the deal, I proposed a two-phase rollout: ship the clean USD ledger first and layer currency conversion via an isolated adapter two weeks later. Both milestones shipped on time with zero reconciliation errors, and it taught me to frame technical risks around shared customer deadlines.",
      confidence: 4,
      durationSeconds: 158,
      hoursAgo: 18,
    },
    {
      questionId: "tech-rate-limiter-design",
      answerText:
        "I would clarify the latency budget (<5ms p99) and key granularity (per-tenant and per-IP). For the algorithm, I'd choose Token Bucket over Fixed Window because it prevents boundary bursts while keeping compact Redis state (tokens + last_refill). We can execute updates via atomic Lua scripts in regional Redis clusters, and batch local in-memory tokens for hot-key tenants to avoid single-shard saturation. On Redis timeout, I recommend fail-open with conservative local in-memory limits and HTTP 429 Retry-After headers rather than taking down healthy API traffic.",
      confidence: 5,
      durationSeconds: 204,
      hoursAgo: 5,
    },
  ];

  const attempts: PracticeAttempt[] = [];
  for (const item of sampleAnswers) {
    const q = getQuestionById(item.questionId);
    if (!q) continue;
    const feedback = evaluateResponseWithRubric({
      question: q,
      answerText: item.answerText,
      role: setup.role,
      seniority: setup.seniority,
      durationSeconds: item.durationSeconds,
    });
    attempts.push({
      id: `sample-${item.questionId}`,
      questionId: item.questionId,
      category: q.category,
      answerText: item.answerText,
      durationSeconds: item.durationSeconds,
      confidenceRating: item.confidence,
      hasLocalAudioNote: false,
      feedback,
      createdAt: new Date(now - 1000 * 60 * 60 * item.hoursAgo).toISOString(),
    });
  }

  return {
    version: 1,
    setup,
    plan,
    attempts,
    bookmarks: [
      {
        questionId: "tech-production-debugging",
        savedAt: new Date(now - 1000 * 60 * 60 * 14).toISOString(),
        note: "Review DB connection pool vs. thread wait symptoms before Thursday screen.",
      },
      {
        questionId: "lead-cross-team-rfc",
        savedAt: new Date(now - 1000 * 60 * 60 * 6).toISOString(),
        note: "Prep the auth SDK adoption example for leadership panel.",
      },
    ],
    mockSessions: [],
    drafts: {},
    isSampleData: true,
  };
}

export function loadAppStateFromStorage(): AppState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return validateAppState(parsed);
  } catch {
    return null;
  }
}

export function saveAppStateToStorage(state: AppState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

export function validateAppState(raw: unknown): AppState | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  if (obj.version !== 1) return null;
  if (!obj.setup || typeof obj.setup !== "object") return null;
  if (!Array.isArray(obj.plan) || !Array.isArray(obj.attempts) || !Array.isArray(obj.bookmarks)) {
    return null;
  }

  const baseSetup = createDefaultSetup();
  const rawSetup = obj.setup as Partial<UserSetup>;

  return {
    version: 1,
    setup: {
      ...baseSetup,
      ...rawSetup,
    },
    plan: obj.plan,
    attempts: obj.attempts,
    bookmarks: obj.bookmarks,
    mockSessions: Array.isArray(obj.mockSessions) ? obj.mockSessions : [],
    drafts:
      obj.drafts && typeof obj.drafts === "object"
        ? (obj.drafts as Record<string, string>)
        : {},
    isSampleData: Boolean(obj.isSampleData),
  };
}
