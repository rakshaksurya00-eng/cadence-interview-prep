import type { AppState, CategoryId } from "@/types/coaching";
import { getCategoryMeta, getRelevantCategories } from "@/data/taxonomy";

export interface CategoryReadiness {
  category: CategoryId;
  label: string;
  attemptCount: number;
  averageScore: number | null;
  averageConfidence: number | null;
  readiness: number;
}

export interface ReadinessSummary {
  overallReadiness: number;
  readinessBand: string;
  planCompletedCount: number;
  planTotalCount: number;
  planCompletionPct: number;
  attemptsCount: number;
  uniqueQuestionsPracticed: number;
  averageRubricScore: number | null;
  averageConfidence: number | null;
  categoryBreakdown: CategoryReadiness[];
  topStrengths: { text: string; count: number }[];
  topImprovements: { text: string; count: number }[];
  confidenceSeries: {
    attemptId: string;
    label: string;
    confidence: number;
    score: number;
    createdAt: string;
  }[];
}

export function computeReadinessSummary(state: AppState): ReadinessSummary {
  const { setup, plan, attempts } = state;
  const { categories: relevantCategories } = getRelevantCategories(
    setup.role,
    setup.interviewFormat
  );

  const planTotalCount = plan.length;
  const planCompletedCount = plan.filter((t) => t.completed).length;
  const planCompletionPct =
    planTotalCount > 0 ? Math.round((planCompletedCount / planTotalCount) * 100) : 0;

  const attemptsCount = attempts.length;
  const uniqueQuestionsPracticed = new Set(attempts.map((a) => a.questionId)).size;

  const averageRubricScore =
    attemptsCount > 0
      ? Math.round(
          attempts.reduce((sum, a) => sum + a.feedback.overallScore, 0) /
            attemptsCount
        )
      : null;

  const averageConfidence =
    attemptsCount > 0
      ? Number(
          (
            attempts.reduce((sum, a) => sum + a.confidenceRating, 0) /
            attemptsCount
          ).toFixed(1)
        )
      : null;

  const categoryBreakdown: CategoryReadiness[] = relevantCategories.map((cat) => {
    const catAttempts = attempts.filter((a) => a.category === cat);
    const meta = getCategoryMeta(cat);

    if (catAttempts.length === 0) {
      return {
        category: cat,
        label: meta.label,
        attemptCount: 0,
        averageScore: null,
        averageConfidence: null,
        readiness: 0,
      };
    }

    const avgScore = Math.round(
      catAttempts.reduce((s, a) => s + a.feedback.overallScore, 0) /
        catAttempts.length
    );
    const avgConf = Number(
      (
        catAttempts.reduce((s, a) => s + a.confidenceRating, 0) /
        catAttempts.length
      ).toFixed(1)
    );
    const practiceVolumeBonus = Math.min(catAttempts.length * 8, 20);
    const readiness = Math.min(
      100,
      Math.round(avgScore * 0.65 + (avgConf / 5) * 100 * 0.2 + practiceVolumeBonus * 0.75)
    );

    return {
      category: cat,
      label: meta.label,
      attemptCount: catAttempts.length,
      averageScore: avgScore,
      averageConfidence: avgConf,
      readiness,
    };
  });

  // Overall readiness strictly reflects actual work completed
  let overallReadiness = 0;
  if (planCompletedCount > 0 || attemptsCount > 0) {
    const practicedCategoriesCount = categoryBreakdown.filter(
      (c) => c.attemptCount > 0
    ).length;
    const coveragePct =
      relevantCategories.length > 0
        ? (practicedCategoriesCount / relevantCategories.length) * 100
        : 0;

    const rubricComponent = averageRubricScore ?? 0;
    const confidenceComponent = averageConfidence ? (averageConfidence / 5) * 100 : 0;

    overallReadiness = Math.round(
      planCompletionPct * 0.3 +
        coveragePct * 0.25 +
        rubricComponent * 0.3 +
        confidenceComponent * 0.15
    );
  }

  let readinessBand = "Not Started";
  if (overallReadiness >= 80) readinessBand = "Interview Ready";
  else if (overallReadiness >= 55) readinessBand = "Progressing Well";
  else if (overallReadiness >= 25) readinessBand = "Building Foundation";
  else if (overallReadiness > 0) readinessBand = "Getting Started";

  // Aggregate recurring strengths & improvements
  const strengthCounts = new Map<string, number>();
  const improvementCounts = new Map<string, number>();

  for (const attempt of attempts) {
    for (const s of attempt.feedback.strengths) {
      strengthCounts.set(s, (strengthCounts.get(s) ?? 0) + 1);
    }
    for (const imp of attempt.feedback.improvements) {
      improvementCounts.set(imp, (improvementCounts.get(imp) ?? 0) + 1);
    }
  }

  const topStrengths = Array.from(strengthCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([text, count]) => ({ text, count }));

  const topImprovements = Array.from(improvementCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([text, count]) => ({ text, count }));

  const sortedAttempts = [...attempts].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );

  const confidenceSeries = sortedAttempts.slice(-12).map((a, idx) => ({
    attemptId: a.id,
    label: `#${idx + 1}`,
    confidence: a.confidenceRating,
    score: a.feedback.overallScore,
    createdAt: a.createdAt,
  }));

  return {
    overallReadiness,
    readinessBand,
    planCompletedCount,
    planTotalCount,
    planCompletionPct,
    attemptsCount,
    uniqueQuestionsPracticed,
    averageRubricScore,
    averageConfidence,
    categoryBreakdown,
    topStrengths,
    topImprovements,
    confidenceSeries,
  };
}
