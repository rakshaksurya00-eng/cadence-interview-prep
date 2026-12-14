import type {
  CategoryId,
  IndustryId,
  InterviewFormatId,
  RoleId,
  SeniorityId,
  TimelinePresetId,
} from "@/types/coaching";

export interface OptionMeta<T extends string> {
  id: T;
  label: string;
  shortLabel: string;
  description: string;
}

export const ROLES: (OptionMeta<RoleId> & {
  relevantCategories: CategoryId[];
  focusSummary: string;
})[] = [
  {
    id: "software-engineer",
    label: "Software Engineer",
    shortLabel: "SWE",
    description: "Backend, frontend, full-stack, and distributed systems engineering.",
    relevantCategories: [
      "recruiter-screen",
      "behavioral",
      "technical",
      "situational",
      "leadership",
    ],
    focusSummary:
      "Emphasizes system trade-offs, debugging depth, ownership stories, and cross-team execution.",
  },
  {
    id: "product-manager",
    label: "Product Manager",
    shortLabel: "PM",
    description: "Product strategy, discovery, prioritization, metrics, and execution.",
    relevantCategories: [
      "recruiter-screen",
      "behavioral",
      "case",
      "situational",
      "leadership",
    ],
    focusSummary:
      "Emphasizes product sense, KPI trade-offs, customer discovery, and stakeholder alignment.",
  },
  {
    id: "data-scientist",
    label: "Data Scientist",
    shortLabel: "Data Sci",
    description: "Experimentation, modeling, causal inference, and business impact.",
    relevantCategories: [
      "recruiter-screen",
      "behavioral",
      "technical",
      "case",
      "situational",
    ],
    focusSummary:
      "Emphasizes experimental rigor, metric design, modeling trade-offs, and communicating ambiguity.",
  },
  {
    id: "engineering-manager",
    label: "Engineering Manager",
    shortLabel: "EM",
    description: "People leadership, delivery cadence, technical direction, and org health.",
    relevantCategories: [
      "recruiter-screen",
      "behavioral",
      "leadership",
      "technical",
      "situational",
    ],
    focusSummary:
      "Emphasizes coaching, performance calibration, architectural judgment, and navigating conflict.",
  },
  {
    id: "product-designer",
    label: "Product Designer",
    shortLabel: "Design",
    description: "Interaction design, research synthesis, critique, and design systems.",
    relevantCategories: [
      "recruiter-screen",
      "behavioral",
      "case",
      "situational",
      "leadership",
    ],
    focusSummary:
      "Emphasizes problem framing, design critique defense, accessibility, and PM/eng collaboration.",
  },
  {
    id: "solutions-architect",
    label: "Solutions Architect",
    shortLabel: "Architect",
    description: "Enterprise architecture, technical discovery, security, and customer adoption.",
    relevantCategories: [
      "recruiter-screen",
      "behavioral",
      "technical",
      "case",
      "situational",
    ],
    focusSummary:
      "Emphasizes customer discovery, cloud integration trade-offs, risk mitigation, and executive clarity.",
  },
];

export const SENIORITIES: OptionMeta<SeniorityId>[] = [
  {
    id: "junior",
    label: "Junior / Early Career",
    shortLabel: "Junior",
    description: "0–2 years. Focus on fundamentals, coachability, and clear execution.",
  },
  {
    id: "mid",
    label: "Mid-Level",
    shortLabel: "Mid",
    description: "2–5 years. Focus on independent delivery, trade-offs, and collaboration.",
  },
  {
    id: "senior",
    label: "Senior",
    shortLabel: "Senior",
    description: "5–8+ years. Focus on ambiguity, system ownership, and team-level impact.",
  },
  {
    id: "staff",
    label: "Staff / Principal",
    shortLabel: "Staff+",
    description: "Cross-org technical leverage, multi-quarter strategy, and risk calibration.",
  },
  {
    id: "manager",
    label: "Manager / Lead",
    shortLabel: "Lead / Mgr",
    description: "People growth, hiring bar, roadmap trade-offs, and organizational alignment.",
  },
];

export const INDUSTRIES: OptionMeta<IndustryId>[] = [
  {
    id: "saas",
    label: "Technology & SaaS",
    shortLabel: "Tech / SaaS",
    description: "Cloud software, developer platforms, and subscription B2B/B2C products.",
  },
  {
    id: "fintech",
    label: "FinTech & Banking",
    shortLabel: "FinTech",
    description: "Payments, ledgers, compliance constraints, and high-reliability workflows.",
  },
  {
    id: "healthcare",
    label: "Healthcare & Bio",
    shortLabel: "HealthTech",
    description: "Clinical workflows, data privacy, safety validation, and patient outcomes.",
  },
  {
    id: "ecommerce",
    label: "E-Commerce & Marketplace",
    shortLabel: "Marketplace",
    description: "Conversion funnels, supply/demand balance, search, and logistics.",
  },
  {
    id: "enterprise",
    label: "Enterprise & Infrastructure",
    shortLabel: "Enterprise",
    description: "Multi-tenant security, SLAs, procurement cycles, and legacy migration.",
  },
  {
    id: "general",
    label: "General / Cross-Industry",
    shortLabel: "General",
    description: "Transferable examples applicable across company stages and domains.",
  },
];

export const INTERVIEW_FORMATS: (OptionMeta<InterviewFormatId> & {
  categories: CategoryId[];
})[] = [
  {
    id: "full-loop",
    label: "Full Onsite / Final Loop",
    shortLabel: "Full Loop",
    description: "Balanced mix covering screen, role depth, behavioral, and situational rounds.",
    categories: [
      "recruiter-screen",
      "behavioral",
      "technical",
      "case",
      "situational",
      "leadership",
    ],
  },
  {
    id: "recruiter-screen",
    label: "Recruiter / Hiring Manager Screen",
    shortLabel: "Initial Screen",
    description: "30-minute career narrative, motivation, scope check, and core fit.",
    categories: ["recruiter-screen", "behavioral"],
  },
  {
    id: "behavioral-loop",
    label: "Behavioral & Values Loop",
    shortLabel: "Behavioral",
    description: "Structured past-experience interviews using STAR and reflection follow-ups.",
    categories: ["behavioral", "situational", "leadership"],
  },
  {
    id: "technical-design",
    label: "Technical & Architecture Round",
    shortLabel: "Technical",
    description: "System design, debugging, data modeling, and engineering trade-offs.",
    categories: ["technical", "situational"],
  },
  {
    id: "case-product",
    label: "Case & Product Sense Round",
    shortLabel: "Case Study",
    description: "Open-ended product design, metric diagnosis, experimentation, and strategy.",
    categories: ["case", "situational"],
  },
  {
    id: "leadership-panel",
    label: "Leadership & Executive Panel",
    shortLabel: "Leadership",
    description: "Org influence, stakeholder conflict, coaching, and multi-team prioritization.",
    categories: ["leadership", "behavioral", "situational"],
  },
];

export const TIMELINE_PRESETS: (OptionMeta<TimelinePresetId> & {
  days: number;
  taskCount: number;
})[] = [
  {
    id: "1-week",
    label: "1-Week Sprint (7 days)",
    shortLabel: "7 Days",
    description: "High-leverage essentials for an interview coming up within a week.",
    days: 7,
    taskCount: 7,
  },
  {
    id: "2-weeks",
    label: "2-Week Focused Plan (14 days)",
    shortLabel: "14 Days",
    description: "Structured daily cadence across core stories and role-specific drills.",
    days: 14,
    taskCount: 10,
  },
  {
    id: "4-weeks",
    label: "4-Week Comprehensive (28 days)",
    shortLabel: "28 Days",
    description: "Full preparation arc from calibration through timed simulation.",
    days: 28,
    taskCount: 14,
  },
  {
    id: "8-weeks",
    label: "8-Week Deep Prep (56 days)",
    shortLabel: "56 Days",
    description: "Gradual mastery with repeated spaced practice and gap remediation.",
    days: 56,
    taskCount: 16,
  },
];

export const CATEGORIES: (OptionMeta<CategoryId> & {
  frameworkName: string;
  accentToken: string;
})[] = [
  {
    id: "recruiter-screen",
    label: "Recruiter Screen",
    shortLabel: "Screen",
    description: "Concise positioning, motivation, scope clarity, and role alignment.",
    frameworkName: "Present–Past–Future (PPF)",
    accentToken: "teal",
  },
  {
    id: "behavioral",
    label: "Behavioral",
    shortLabel: "Behavioral",
    description: "Past ownership, collaboration, conflict resolution, and measurable outcomes.",
    frameworkName: "STAR + Reflection",
    accentToken: "emerald",
  },
  {
    id: "technical",
    label: "Technical & Systems",
    shortLabel: "Technical",
    description: "Architecture decisions, scalability, reliability, debugging, and trade-offs.",
    frameworkName: "Requirements → Architecture → Trade-offs",
    accentToken: "indigo",
  },
  {
    id: "case",
    label: "Case & Product Sense",
    shortLabel: "Case",
    description: "Structured problem framing, user segments, prioritization, and success metrics.",
    frameworkName: "Goal → Users → Solutions → Metrics",
    accentToken: "amber",
  },
  {
    id: "situational",
    label: "Situational Judgment",
    shortLabel: "Situational",
    description: "Navigating ambiguity, competing priorities, incidents, and stakeholder tension.",
    frameworkName: "Triage → Align → Act → Prevent",
    accentToken: "slate",
  },
  {
    id: "leadership",
    label: "Leadership & Influence",
    shortLabel: "Leadership",
    description: "Cross-team alignment, mentorship, performance moments, and strategic pushback.",
    frameworkName: "Context → Decision → Alignment → Impact",
    accentToken: "rose",
  },
];

export function getRoleMeta(roleId: RoleId) {
  return ROLES.find((r) => r.id === roleId) ?? ROLES[0];
}

export function getSeniorityMeta(seniorityId: SeniorityId) {
  return SENIORITIES.find((s) => s.id === seniorityId) ?? SENIORITIES[2];
}

export function getIndustryMeta(industryId: IndustryId) {
  return INDUSTRIES.find((i) => i.id === industryId) ?? INDUSTRIES[0];
}

export function getFormatMeta(formatId: InterviewFormatId) {
  return (
    INTERVIEW_FORMATS.find((f) => f.id === formatId) ?? INTERVIEW_FORMATS[0]
  );
}

export function getCategoryMeta(categoryId: CategoryId) {
  return CATEGORIES.find((c) => c.id === categoryId) ?? CATEGORIES[1];
}

/**
 * Returns only categories relevant to BOTH the selected role and interview format.
 * Falls back cleanly to the role's primary categories if a format-role intersection is empty.
 */
export function getRelevantCategories(
  roleId: RoleId,
  formatId: InterviewFormatId
): { categories: CategoryId[]; filterNote: string } {
  const roleMeta = getRoleMeta(roleId);
  const formatMeta = getFormatMeta(formatId);

  const intersection = roleMeta.relevantCategories.filter((cat) =>
    formatMeta.categories.includes(cat)
  );

  if (intersection.length > 0) {
    return {
      categories: intersection,
      filterNote: `Showing ${intersection.length} ${
        intersection.length === 1 ? "category" : "categories"
      } tailored for ${roleMeta.label} (${formatMeta.shortLabel}).`,
    };
  }

  // E.g. Software Engineer + Case Study format -> show Technical & Situational
  const fallback = roleMeta.relevantCategories.filter((cat) =>
    ["technical", "situational", "behavioral"].includes(cat)
  );

  return {
    categories: fallback,
    filterNote: `${roleMeta.label} interviews typically replace standalone consulting/product cases with ${fallback
      .map((c) => getCategoryMeta(c).shortLabel)
      .join(" & ")} rounds.`,
  };
}

export function computeDaysUntilInterview(
  timelineMode: "preset" | "date",
  timelinePreset: TimelinePresetId,
  interviewDate?: string
): number {
  if (timelineMode === "date" && interviewDate) {
    const target = new Date(`${interviewDate}T09:00:00`);
    const now = new Date();
    const diffMs = target.getTime() - now.getTime();
    const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    if (!Number.isNaN(days) && days > 0) {
      return Math.min(days, 90);
    }
    return 1;
  }

  const preset = TIMELINE_PRESETS.find((p) => p.id === timelinePreset);
  return preset ? preset.days : 14;
}
