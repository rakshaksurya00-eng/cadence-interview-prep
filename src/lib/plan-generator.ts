import type { CategoryId, PlanTask, UserSetup } from "@/types/coaching";
import {
  computeDaysUntilInterview,
  getCategoryMeta,
  getFormatMeta,
  getIndustryMeta,
  getRelevantCategories,
  getRoleMeta,
  getSeniorityMeta,
} from "@/data/taxonomy";
import { QUESTION_BANK } from "@/data/questions";

function pickQuestionForCategory(
  category: CategoryId,
  setup: UserSetup,
  usedIds: Set<string>
) {
  const roleMatches = QUESTION_BANK.filter(
    (q) =>
      q.category === category &&
      q.roles.includes(setup.role) &&
      !usedIds.has(q.id)
  );
  const seniorityPreferred = roleMatches.filter((q) =>
    q.seniorities.includes(setup.seniority)
  );
  const picked = seniorityPreferred[0] ?? roleMatches[0];
  if (picked) {
    usedIds.add(picked.id);
    return picked;
  }
  return undefined;
}

export function generatePreparationPlan(setup: UserSetup): PlanTask[] {
  const totalDays = computeDaysUntilInterview(
    setup.timelineMode,
    setup.timelinePreset,
    setup.interviewDate
  );

  const { categories } = getRelevantCategories(setup.role, setup.interviewFormat);
  const roleMeta = getRoleMeta(setup.role);
  const seniorityMeta = getSeniorityMeta(setup.seniority);
  const industryMeta = getIndustryMeta(setup.industry);
  const formatMeta = getFormatMeta(setup.interviewFormat);

  const desiredTaskCount =
    totalDays <= 7 ? 7 : totalDays <= 14 ? 10 : totalDays <= 30 ? 14 : 16;

  const usedQuestionIds = new Set<string>();
  const tasks: PlanTask[] = [];

  const getPhaseName = (day: number): string => {
    const ratio = day / Math.max(totalDays, 1);
    if (ratio <= 0.25) return "Phase 1 · Calibration & Narrative";
    if (ratio <= 0.65) return "Phase 2 · Core Category Depth";
    if (ratio <= 0.88) return "Phase 3 · Timed Simulation & Weak Spots";
    return "Phase 4 · Final Polish & Logistics";
  };

  const dayForIndex = (idx: number) => {
    if (desiredTaskCount <= 1) return 1;
    const raw = Math.round((idx / (desiredTaskCount - 1)) * (totalDays - 1)) + 1;
    return Math.max(1, Math.min(totalDays, raw));
  };

  // Task 1: Career narrative / calibration
  const introQuestion =
    pickQuestionForCategory("recruiter-screen", setup, usedQuestionIds) ??
    pickQuestionForCategory(categories[0], setup, usedQuestionIds);

  tasks.push({
    id: "plan-task-1",
    dayIndex: 1,
    phase: getPhaseName(1),
    title: `Anchor your ${seniorityMeta.shortLabel} ${roleMeta.shortLabel} positioning`,
    description: `Draft a crisp 2-minute narrative tailored to ${industryMeta.label} and ${formatMeta.label}.`,
    category: introQuestion?.category ?? categories[0],
    questionId: introQuestion?.id,
    estimatedMinutes: Math.min(setup.dailyMinutes, 25),
    completed: false,
  });

  // Task 2: Story Inventory
  tasks.push({
    id: "plan-task-2",
    dayIndex: dayForIndex(1),
    phase: getPhaseName(dayForIndex(1)),
    title: "Build a 5-story evidence matrix",
    description: `Select 5 high-impact projects covering conflict, failure recovery, ambiguity, and ${roleMeta.shortLabel} scope.`,
    category: categories.includes("behavioral") ? "behavioral" : categories[0],
    estimatedMinutes: Math.min(setup.dailyMinutes, 30),
    completed: false,
  });

  // Middle Tasks: Cycle through role/format-relevant categories with real linked questions
  let catCursor = 0;
  for (let i = 2; i < desiredTaskCount - 2; i++) {
    const day = dayForIndex(i);
    const category = categories[catCursor % categories.length];
    catCursor++;
    const catMeta = getCategoryMeta(category);
    const q = pickQuestionForCategory(category, setup, usedQuestionIds);

    const isTimedPhase = day / Math.max(totalDays, 1) > 0.65;
    tasks.push({
      id: `plan-task-${i + 1}`,
      dayIndex: day,
      phase: getPhaseName(day),
      title: q
        ? `${isTimedPhase ? "Timed Drill" : "Practice"}: ${q.title}`
        : `${catMeta.label} structured practice`,
      description: q
        ? `Complete "${q.title}" (${q.difficulty}) using the ${q.suggestedStructure.framework} structure${isTimedPhase ? " with the response timer active" : ""}.`
        : `Practice one ${catMeta.label} prompt and review rubric alignment.`,
      category,
      questionId: q?.id,
      estimatedMinutes: q ? Math.max(15, q.estimatedMinutes * 3) : 25,
      completed: false,
    });
  }

  // Penultimate task: Review weak spots & bookmarks
  const penultimateDay = dayForIndex(desiredTaskCount - 2);
  tasks.push({
    id: `plan-task-${desiredTaskCount - 1}`,
    dayIndex: penultimateDay,
    phase: getPhaseName(penultimateDay),
    title: "Re-practice lowest-confidence & bookmarked prompts",
    description:
      "Open your Progress & Saved views, pick two prompts rated 3/5 or below in confidence, and tighten metrics and trade-offs.",
    estimatedMinutes: Math.min(setup.dailyMinutes, 35),
    completed: false,
  });

  // Final task: Pre-interview calm checklist
  tasks.push({
    id: `plan-task-${desiredTaskCount}`,
    dayIndex: totalDays,
    phase: getPhaseName(totalDays),
    title: "Final questions-to-ask & logistics check",
    description: `Prepare 3 thoughtful questions for ${industryMeta.shortLabel} interviewers and do a light 10-minute warm-up rather than cramming.`,
    estimatedMinutes: 20,
    completed: false,
  });

  return tasks;
}
