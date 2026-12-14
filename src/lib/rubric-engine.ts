import type {
  FeedbackDimension,
  NextStepAction,
  QuestionItem,
  ResponseFeedback,
  RoleId,
  SeniorityId,
} from "@/types/coaching";
import { getRoleMeta, getSeniorityMeta } from "@/data/taxonomy";
import { QUESTION_BANK } from "@/data/questions";

function countWords(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).length;
}

function hasAnyPattern(textLower: string, patterns: string[]): boolean {
  return patterns.some((p) => textLower.includes(p.toLowerCase()));
}

function countMatchedPatterns(textLower: string, patterns: string[]): number {
  return patterns.filter((p) => textLower.includes(p.toLowerCase())).length;
}

function detectMetrics(text: string): boolean {
  return /\b\d+(\.\d+)?\s*(%|percent|ms|s|sec|seconds|min|minutes|hours|days|weeks|x|k|m|b|\$|usd|rps|qps|users|customers|teams)\b/i.test(
    text
  ) || /[%$]\d+/.test(text);
}

function clampScore(value: number): number {
  return Math.max(25, Math.min(96, Math.round(value)));
}

/**
 * Deterministic, transparent local rubric analyzer.
 * Evaluates user text against question-specific rubric criteria, structure cues,
 * measurable evidence, and conciseness—never impersonating a human coach or LLM.
 */
export function evaluateResponseWithRubric(params: {
  question: QuestionItem;
  answerText: string;
  role: RoleId;
  seniority: SeniorityId;
  durationSeconds?: number;
}): ResponseFeedback {
  const { question, answerText, role, seniority } = params;
  const trimmed = answerText.trim();
  const lower = trimmed.toLowerCase();
  const wordCount = countWords(trimmed);

  // 1. Structure & Clarity
  const sentenceCount = trimmed
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 4).length;

  const hasContextCues = hasAnyPattern(lower, [
    "when",
    "context",
    "situation",
    "previously",
    "currently",
    "goal",
    "first",
    "problem",
  ]);
  const hasActionCues = hasAnyPattern(lower, [
    "i ",
    "i'd ",
    "i would",
    "designed",
    "built",
    "proposed",
    "aligned",
    "analyzed",
    "decided",
    "led",
    "verified",
    "tested",
  ]);
  const hasOutcomeCues = hasAnyPattern(lower, [
    "result",
    "outcome",
    "impact",
    "learned",
    "therefore",
    "so that",
    "prevent",
    "finally",
    "next",
  ]);

  let structureScore = 38;
  if (sentenceCount >= 3) structureScore += 14;
  if (sentenceCount >= 5) structureScore += 8;
  if (hasContextCues) structureScore += 12;
  if (hasActionCues) structureScore += 14;
  if (hasOutcomeCues) structureScore += 12;
  if (wordCount < 35) structureScore -= 18;
  structureScore = clampScore(structureScore);

  // 2. Evidence & Specificity
  const hasNumbers = detectMetrics(trimmed);
  const hasTradeoffLanguage = hasAnyPattern(lower, [
    "trade-off",
    "tradeoff",
    "instead",
    "however",
    "risk",
    "constraint",
    "because",
    "alternative",
    "guardrail",
    "fallback",
  ]);
  const hasConcreteOwnership = hasAnyPattern(lower, [
    "i led",
    "i built",
    "i designed",
    "i proposed",
    "i audited",
    "i wrote",
    "i aligned",
    "i measured",
    "i'd start",
    "i would",
  ]);

  let evidenceScore = 35;
  if (hasNumbers) evidenceScore += 24;
  if (hasTradeoffLanguage) evidenceScore += 20;
  if (hasConcreteOwnership) evidenceScore += 15;
  if (wordCount < 45) evidenceScore -= 15;
  evidenceScore = clampScore(evidenceScore);

  // 3. Question Rubric Alignment
  let earnedWeight = 0;
  let totalWeight = 0;
  const coveredCriteria: string[] = [];
  const missedCriteria: { criterion: string; description: string }[] = [];

  for (const item of question.rubric) {
    totalWeight += item.weight;
    const matches = countMatchedPatterns(lower, item.keywords);
    if (matches >= 2) {
      earnedWeight += item.weight;
      coveredCriteria.push(item.criterion);
    } else if (matches === 1) {
      earnedWeight += item.weight * 0.65;
      coveredCriteria.push(`${item.criterion} (partial)`);
    } else {
      missedCriteria.push({
        criterion: item.criterion,
        description: item.description,
      });
    }
  }

  const rubricRatio = totalWeight > 0 ? earnedWeight / totalWeight : 0.5;
  const alignmentScore = clampScore(32 + rubricRatio * 62);

  // 4. Conciseness & Pacing (target ~95-260 words for written spoken-draft)
  let concisenessScore = 50;
  if (wordCount >= 80 && wordCount <= 260) {
    concisenessScore = 90;
  } else if (wordCount >= 55 && wordCount < 80) {
    concisenessScore = 72;
  } else if (wordCount > 260 && wordCount <= 360) {
    concisenessScore = 76;
  } else if (wordCount > 360) {
    concisenessScore = 58;
  } else {
    concisenessScore = 40;
  }

  const dimensions: FeedbackDimension[] = [
    {
      name: "Structure & Flow",
      score: structureScore,
      note:
        structureScore >= 75
          ? "Clear progression from setup to actions and resolution."
          : "Add explicit framing at the start and a clear closing takeaway.",
    },
    {
      name: "Evidence & Specificity",
      score: evidenceScore,
      note: hasNumbers
        ? "Includes concrete quantities or measurable outcomes."
        : "Include specific metrics, latency/conversion numbers, or concrete constraints.",
    },
    {
      name: "Rubric Alignment",
      score: alignmentScore,
      note:
        coveredCriteria.length > 0
          ? `Touched on: ${coveredCriteria.slice(0, 2).join(", ")}.`
          : "Address the core evaluation criteria for this prompt directly.",
    },
    {
      name: "Conciseness & Pacing",
      score: concisenessScore,
      note:
        wordCount < 60
          ? `Brief (${wordCount} words) — expand with concrete details.`
          : wordCount > 300
          ? `Detailed (${wordCount} words) — consider trimming into a 2-minute spoken summary.`
          : `Well-paced (${wordCount} words for ~${Math.round(wordCount / 2.2)}s spoken delivery).`,
    },
  ];

  const overallScore = Math.round(
    dimensions.reduce((acc, d) => acc + d.score, 0) / dimensions.length
  );

  // Build strengths
  const strengths: string[] = [];
  if (coveredCriteria.length > 0) {
    strengths.push(
      `Addressed key rubric areas: ${coveredCriteria.join(", ")}.`
    );
  }
  if (hasNumbers) {
    strengths.push(
      "Grounded the response with measurable numbers or concrete timeframes, making impact easy to verify."
    );
  }
  if (hasTradeoffLanguage) {
    strengths.push(
      "Explicitly reasoned about trade-offs, constraints, or alternatives rather than describing an idealized path."
    );
  }
  if (hasConcreteOwnership) {
    strengths.push(
      "Used clear first-person ownership language so your individual contribution stands out."
    );
  }
  if (wordCount >= 80 && wordCount <= 260) {
    strengths.push(
      `Strong response length (${wordCount} words), roughly matching a crisp 90–140 second spoken answer.`
    );
  }
  if (strengths.length === 0) {
    strengths.push(
      "Captured an initial draft response—you now have a concrete baseline to refine against the rubric."
    );
  }

  // Build improvements
  const improvements: string[] = [];
  if (wordCount < 65) {
    improvements.push(
      `Expand past ${wordCount} words: interviewers at the ${getSeniorityMeta(seniority).shortLabel} ${getRoleMeta(role).shortLabel} level expect context, explicit decision reasoning, and a concrete outcome.`
    );
  } else if (wordCount > 320) {
    improvements.push(
      `Tighten from ${wordCount} words toward ~180–240 words so your key point lands within ${Math.round(question.recommendedSeconds / 60)}–3 minutes.`
    );
  }
  if (!hasNumbers) {
    improvements.push(
      "Add at least one concrete metric or before/after indicator (e.g., % lift, ms latency, hours saved, or team adoption)."
    );
  }
  if (!hasTradeoffLanguage) {
    improvements.push(
      "Name a constraint, risk, or alternative you rejected—and explain why your chosen path made sense."
    );
  }
  for (const miss of missedCriteria.slice(0, 2)) {
    improvements.push(`${miss.criterion}: ${miss.description}`);
  }
  if (!hasOutcomeCues && (question.category === "behavioral" || question.category === "leadership")) {
    improvements.push(
      "Close with an explicit Outcome + Reflection sentence: what changed afterward and what you would repeat or adjust."
    );
  }

  // Build concrete next steps
  const siblingQuestion = QUESTION_BANK.find(
    (q) =>
      q.id !== question.id &&
      q.category === question.category &&
      q.roles.includes(role)
  );

  const nextSteps: NextStepAction[] = [
    {
      label: "Revise & Retry This Question",
      actionType: "retry",
      description:
        "Apply the top improvement above while keeping your answer structured around the suggested framework.",
    },
    {
      label: "Add Follow-Up Drill to Prep Plan",
      actionType: "add-plan-task",
      targetId: question.id,
      description: `Schedule a 15-minute refinement task for "${question.title}" in your preparation plan.`,
    },
  ];

  if (siblingQuestion) {
    nextSteps.push({
      label: `Practice Next: ${siblingQuestion.title}`,
      actionType: "next-question",
      targetId: siblingQuestion.id,
      description: `Continue in ${question.category} with another ${getRoleMeta(role).shortLabel}-relevant scenario.`,
    });
  } else {
    nextSteps.push({
      label: "Browse Related Questions",
      actionType: "review-questions",
      description: "Filter the Question Bank by topic or difficulty to cover remaining gaps.",
    });
  }

  return {
    source: "local-rubric",
    sourceLabel: "Automated Rubric Feedback (Local)",
    overallScore,
    wordCount,
    dimensions,
    strengths: strengths.slice(0, 4),
    improvements: improvements.slice(0, 4),
    suggestedStructure: question.suggestedStructure,
    nextSteps,
    disclaimer:
      "Generated locally using deterministic rubric checks (structural cues, measurable metrics, word-count pacing, and topic keywords). No external AI model or human coach reviewed this response.",
  };
}
