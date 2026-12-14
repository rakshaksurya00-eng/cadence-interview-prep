import type { QuestionItem, RoleId, SeniorityId } from "@/types/coaching";
import { getQuestionById, QUESTION_BANK } from "@/data/questions";

export interface MockRoundSpec {
  roundNumber: number;
  roundTitle: string;
  interviewerName: string;
  interviewerTitle: string;
  focusNote: string;
  question: QuestionItem;
}

const ROLE_INTERVIEWERS: Record<
  RoleId,
  {
    screenLead: { name: string; title: string };
    craftLead: { name: string; title: string };
    behLead: { name: string; title: string };
    barRaiser: { name: string; title: string };
    round2Id: string;
    round3Id: string;
    round4Id: string;
  }
> = {
  "software-engineer": {
    screenLead: { name: "Jordan Ellis", title: "Technical Recruiter & Screening Lead" },
    craftLead: { name: "Alex Rivera", title: "Staff Distributed Systems Engineer" },
    behLead: { name: "Priya Nair", title: "Senior Engineering Manager" },
    barRaiser: { name: "David Park", title: "Principal Engineer · Bar Raiser" },
    round2Id: "tech-rate-limiter-design",
    round3Id: "beh-disagreement-data",
    round4Id: "tech-production-debugging",
  },
  "product-manager": {
    screenLead: { name: "Jordan Ellis", title: "Product Recruiting Lead" },
    craftLead: { name: "Maya Chen", title: "Director of Product Management" },
    behLead: { name: "Elena Vance", title: "Group Product Manager" },
    barRaiser: { name: "Marcus Holt", title: "VP of Product · Bar Raiser" },
    round2Id: "case-activation-drop",
    round3Id: "beh-ambiguity-delivery",
    round4Id: "sit-conflicting-exec-priorities",
  },
  "data-scientist": {
    screenLead: { name: "Jordan Ellis", title: "Data Recruiting Lead" },
    craftLead: { name: "Dr. Samira Patel", title: "Staff Applied Data Scientist" },
    behLead: { name: "Lucas Meyer", title: "Head of Analytics" },
    barRaiser: { name: "Claire Okafor", title: "Principal ML Scientist · Bar Raiser" },
    round2Id: "tech-experiment-metric-paradox",
    round3Id: "tech-data-leakage-modeling",
    round4Id: "sit-model-ethics-bias",
  },
  "engineering-manager": {
    screenLead: { name: "Jordan Ellis", title: "Leadership Recruiting Lead" },
    craftLead: { name: "Devon Brooks", title: "VP of Engineering" },
    behLead: { name: "Priya Nair", title: "Director of Engineering" },
    barRaiser: { name: "David Park", title: "Senior Director · Bar Raiser" },
    round2Id: "lead-underperforming-peer-report",
    round3Id: "lead-tech-debt-investment",
    round4Id: "lead-incident-postmortem-culture",
  },
  "product-designer": {
    screenLead: { name: "Jordan Ellis", title: "Design Recruiting Lead" },
    craftLead: { name: "Nadia Kim", title: "Staff Product Designer" },
    behLead: { name: "Elena Vance", title: "Design Systems Lead" },
    barRaiser: { name: "Julian Ross", title: "Head of Design · Bar Raiser" },
    round2Id: "case-design-critique-accessibility",
    round3Id: "beh-user-research-surprise",
    round4Id: "sit-unclear-design-handoff",
  },
  "solutions-architect": {
    screenLead: { name: "Jordan Ellis", title: "Field Engineering Lead" },
    craftLead: { name: "Omar Hassan", title: "Principal Cloud Architect" },
    behLead: { name: "Rachel Lin", title: "Enterprise Delivery Director" },
    barRaiser: { name: "Marcus Holt", title: "Field CTO · Bar Raiser" },
    round2Id: "tech-enterprise-migration-arch",
    round3Id: "case-enterprise-discovery",
    round4Id: "sit-scope-creep-client",
  },
};

export function buildProfessionalMockRounds(
  role: RoleId,
  seniority: SeniorityId
): MockRoundSpec[] {
  const config = ROLE_INTERVIEWERS[role] ?? ROLE_INTERVIEWERS["software-engineer"];
  const r1Q =
    (seniority === "junior"
      ? getQuestionById("rs-career-narrative")
      : getQuestionById("rs-recent-impact")) ??
    getQuestionById("rs-career-narrative") ??
    QUESTION_BANK[0];
  const r2Q = getQuestionById(config.round2Id) ?? QUESTION_BANK[1];
  const r3Q = getQuestionById(config.round3Id) ?? QUESTION_BANK[2];
  const r4Q = getQuestionById(config.round4Id) ?? QUESTION_BANK[3];

  return [
    {
      roundNumber: 1,
      roundTitle: "Round 1 · Calibration & Scope",
      interviewerName: config.screenLead.name,
      interviewerTitle: config.screenLead.title,
      focusNote: "Assesses clarity, trajectory fit, and role-level ownership.",
      question: r1Q,
    },
    {
      roundNumber: 2,
      roundTitle: "Round 2 · Core Role Craft",
      interviewerName: config.craftLead.name,
      interviewerTitle: config.craftLead.title,
      focusNote: "Deep-dive domain execution, methodology, and trade-offs.",
      question: r2Q,
    },
    {
      roundNumber: 3,
      roundTitle: "Round 3 · Behavioral & Collaboration",
      interviewerName: config.behLead.name,
      interviewerTitle: config.behLead.title,
      focusNote: "Structured evidence of conflict resolution, ownership, and impact.",
      question: r3Q,
    },
    {
      roundNumber: 4,
      roundTitle: "Round 4 · Bar-Raiser Judgment",
      interviewerName: config.barRaiser.name,
      interviewerTitle: config.barRaiser.title,
      focusNote: "High-ambiguity pressure scenario testing senior decision quality.",
      question: r4Q,
    },
  ];
}
