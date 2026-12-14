"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  Compass,
  Play,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { useCoach } from "@/context/CoachContext";
import {
  computeDaysUntilInterview,
  getCategoryMeta,
  getFormatMeta,
  getIndustryMeta,
  getRelevantCategories,
  getRoleMeta,
  getSeniorityMeta,
} from "@/data/taxonomy";
import { getQuestionById, QUESTION_BANK } from "@/data/questions";
import {
  PageHeader,
  ProgressBar,
  ReadinessRing,
} from "@/components/MotionPrimitives";

function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Recently";
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function DashboardPage() {
  const {
    state,
    readiness,
    togglePlanTask,
    loadSampleWorkspace,
    pushToast,
  } = useCoach();

  const { setup, plan, attempts, bookmarks } = state;
  const roleMeta = getRoleMeta(setup.role);
  const seniorityMeta = getSeniorityMeta(setup.seniority);
  const industryMeta = getIndustryMeta(setup.industry);
  const formatMeta = getFormatMeta(setup.interviewFormat);
  const daysRemaining = computeDaysUntilInterview(
    setup.timelineMode,
    setup.timelinePreset,
    setup.interviewDate
  );

  const { categories: relevantCategories, filterNote } = getRelevantCategories(
    setup.role,
    setup.interviewFormat
  );

  const upcomingTasks = plan.filter((t) => !t.completed).slice(0, 4);
  const nextTask = upcomingTasks[0];
  const recentAttempts = attempts.slice(0, 4);

  const recommendedQuestionId =
    nextTask?.questionId ??
    QUESTION_BANK.find(
      (q) =>
        relevantCategories.includes(q.category) && q.roles.includes(setup.role)
    )?.id ??
    QUESTION_BANK[0].id;

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow={
          setup.configured
            ? `${seniorityMeta.label} · ${roleMeta.label} · ${industryMeta.shortLabel}`
            : "Welcome to Cadence"
        }
        title={
          setup.displayName
            ? `Good to see you, ${setup.displayName}`
            : setup.configured
            ? "Your Interview Preparation Studio"
            : "Prepare deliberately for your next interview"
        }
        description={
          setup.configured
            ? `${formatMeta.label} track · ${daysRemaining} ${
                daysRemaining === 1 ? "day" : "days"
              } in your active timeline · ${setup.dailyMinutes} min/day cadence.`
            : "Set your target role, seniority, timeline, and interview format to generate a structured daily plan and role-calibrated practice studio."
        }
        actions={
          <>
            <Link
              href="/setup"
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-medium text-[var(--ink-primary)] transition hover:bg-[var(--bg-subtle)]"
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              <span>{setup.configured ? "Edit Target" : "Run Target Setup"}</span>
            </Link>
            <Link
              href="/mock"
              prefetch={false}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--accent-primary-soft)] px-4 py-2.5 text-sm font-semibold text-[var(--accent-primary)] transition hover:bg-[var(--accent-primary)] hover:text-white"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>3D Mock Interview</span>
            </Link>
            <Link
              href={`/practice/${recommendedQuestionId}`}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-[var(--accent-primary-hover)]"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>Start Next Practice</span>
            </Link>
          </>
        }
      />

      {/* First-run setup callout if user hasn't configured their target yet */}
      {!setup.configured ? (
        <section
          aria-label="Getting started"
          className="motion-enter surface-card border-[var(--accent-primary)]/30 bg-gradient-to-br from-[var(--bg-surface)] to-[var(--accent-primary-soft)]/50 p-6"
        >
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-2">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-primary-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent-primary)]">
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Step 1 · Calibrate Your Loop</span>
              </div>
              <h2 className="text-lg font-semibold text-[var(--ink-primary)]">
                Tailor Cadence to your exact role and interview date
              </h2>
              <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                Right now you are seeing the default Senior Software Engineer
                starter template with 0 completed sessions. Run Target Setup to
                customize your categories and timeline, or load a clearly
                labeled sample workspace to explore populated analytics.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/setup"
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--accent-primary-hover)]"
              >
                <span>Configure My Target</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <button
                type="button"
                onClick={loadSampleWorkspace}
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-medium text-[var(--ink-primary)] transition hover:bg-[var(--bg-subtle)]"
              >
                <Sparkles className="h-4 w-4 text-[var(--accent-amber)]" aria-hidden="true" />
                <span>Preview Sample Workspace</span>
              </button>
            </div>
          </div>
        </section>
      ) : null}

      {/* Top Grid: Next Step & Readiness Summary */}
      <div className="grid gap-5 lg:grid-cols-3">
        {/* Recommended Next Step */}
        <section
          aria-labelledby="next-step-heading"
          className="motion-enter-d1 surface-card flex flex-col justify-between p-6 lg:col-span-2"
        >
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
                Recommended Next Step
              </span>
              {nextTask ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--ink-secondary)]">
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    Day {nextTask.dayIndex} · ~{nextTask.estimatedMinutes} min
                  </span>
                </span>
              ) : null}
            </div>

            {nextTask ? (
              <>
                <h2
                  id="next-step-heading"
                  className="text-xl font-semibold tracking-tight text-[var(--ink-primary)]"
                >
                  {nextTask.title}
                </h2>
                <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {nextTask.description}
                </p>
              </>
            ) : (
              <>
                <h2
                  id="next-step-heading"
                  className="text-xl font-semibold tracking-tight text-[var(--ink-primary)]"
                >
                  All scheduled plan tasks are complete
                </h2>
                <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                  Review your lowest-confidence prompts in Progress, add custom
                  refinement drills, or explore new scenarios in the Question Bank.
                </p>
              </>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[var(--border-hairline)] pt-4">
            {nextTask?.questionId ? (
              <Link
                href={`/practice/${nextTask.questionId}`}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-sm font-medium text-white transition hover:bg-[var(--accent-primary-hover)]"
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                <span>Open Guided Question</span>
              </Link>
            ) : (
              <Link
                href="/practice"
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-sm font-medium text-white transition hover:bg-[var(--accent-primary-hover)]"
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                <span>Open Practice Studio</span>
              </Link>
            )}

            {nextTask ? (
              <button
                type="button"
                onClick={() => {
                  togglePlanTask(nextTask.id);
                  pushToast("Marked task complete.");
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-medium text-[var(--ink-primary)] transition hover:bg-[var(--bg-subtle)]"
              >
                <CheckCircle2 className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
                <span>Mark Complete</span>
              </button>
            ) : null}

            <Link
              href="/plan"
              className="ml-auto inline-flex items-center gap-1.5 text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            >
              <span>Full Prep Plan</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>

        {/* Readiness Summary Card */}
        <section
          aria-labelledby="readiness-heading"
          className="motion-enter-d2 surface-card flex flex-col justify-between p-6"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2
                id="readiness-heading"
                className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]"
              >
                Interview Readiness
              </h2>
              <p className="mt-1 text-lg font-semibold text-[var(--ink-primary)]">
                {readiness.readinessBand}
              </p>
              <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                Based on completed tasks, rubric scores, and confidence.
              </p>
            </div>
            <ReadinessRing score={readiness.overallReadiness} size={82} />
          </div>

          <div className="mt-5 space-y-3 border-t border-[var(--border-hairline)] pt-4 text-sm">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[var(--ink-secondary)]">Plan Tasks</span>
                <span className="tabular-nums font-semibold text-[var(--ink-primary)]">
                  {readiness.planCompletedCount}/{readiness.planTotalCount}
                </span>
              </div>
              <ProgressBar
                value={readiness.planCompletedCount}
                max={Math.max(readiness.planTotalCount, 1)}
                label="Preparation plan completion"
              />
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1 text-center">
              <div className="rounded-lg bg-[var(--bg-subtle)] p-2">
                <span className="tabular-nums block text-base font-semibold text-[var(--ink-primary)]">
                  {readiness.attemptsCount}
                </span>
                <span className="block text-[11px] text-[var(--ink-muted)]">
                  Practiced
                </span>
              </div>
              <div className="rounded-lg bg-[var(--bg-subtle)] p-2">
                <span className="tabular-nums block text-base font-semibold text-[var(--ink-primary)]">
                  {readiness.averageRubricScore !== null
                    ? `${readiness.averageRubricScore}%`
                    : "—"}
                </span>
                <span className="block text-[11px] text-[var(--ink-muted)]">
                  Avg Rubric
                </span>
              </div>
              <div className="rounded-lg bg-[var(--bg-subtle)] p-2">
                <span className="tabular-nums block text-base font-semibold text-[var(--ink-primary)]">
                  {readiness.averageConfidence !== null
                    ? `${readiness.averageConfidence}/5`
                    : "—"}
                </span>
                <span className="block text-[11px] text-[var(--ink-muted)]">
                  Confidence
                </span>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Role-Specific Practice Categories */}
      <section aria-labelledby="categories-heading" className="motion-enter-d2 space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2
              id="categories-heading"
              className="text-base font-semibold text-[var(--ink-primary)]"
            >
              Practice Categories for Your Track
            </h2>
            <p className="text-xs text-[var(--ink-secondary)]">{filterNote}</p>
          </div>
          <Link
            href="/practice"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] hover:underline"
          >
            <span>Open Practice Hub</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {relevantCategories.map((catId) => {
            const catMeta = getCategoryMeta(catId);
            const catStat = readiness.categoryBreakdown.find(
              (c) => c.category === catId
            );
            const availableCount = QUESTION_BANK.filter(
              (q) => q.category === catId && q.roles.includes(setup.role)
            ).length;

            return (
              <Link
                key={catId}
                href={`/practice?category=${catId}`}
                prefetch={false}
                className="surface-card-interactive flex flex-col justify-between p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[var(--ink-primary)]">
                      {catMeta.label}
                    </span>
                    <span className="tabular-nums rounded-full bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--ink-secondary)]">
                      {availableCount} prompts
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {catMeta.description}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[var(--border-hairline)] pt-2.5 text-xs">
                  <span className="text-[var(--ink-muted)]">
                    {catStat && catStat.attemptCount > 0
                      ? `${catStat.attemptCount} completed · ${catStat.averageScore}% avg`
                      : "Not practiced yet"}
                  </span>
                  <span className="font-semibold text-[var(--accent-primary)]">
                    Practice →
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Bottom Two-Column Grid: Upcoming Plan & Recent Activity */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Upcoming Practice Plan */}
        <section
          aria-labelledby="upcoming-plan-heading"
          className="motion-enter-d3 surface-card p-6"
        >
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2
                id="upcoming-plan-heading"
                className="text-base font-semibold text-[var(--ink-primary)]"
              >
                Upcoming Plan Tasks
              </h2>
              <p className="text-xs text-[var(--ink-secondary)]">
                Check off tasks as you finish them or open linked prompts.
              </p>
            </div>
            <Link
              href="/plan"
              className="text-xs font-semibold text-[var(--accent-primary)] hover:underline"
            >
              View all ({plan.length})
            </Link>
          </div>

          {upcomingTasks.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--border-hairline)] bg-[var(--bg-subtle)]/60 p-5 text-center">
              <p className="text-sm font-medium text-[var(--ink-primary)]">
                All current plan tasks are complete
              </p>
              <Link
                href="/plan"
                className="mt-2 inline-block text-xs font-semibold text-[var(--accent-primary)] hover:underline"
              >
                Review completed plan or add custom drills
              </Link>
            </div>
          ) : (
            <ul className="space-y-2.5">
              {upcomingTasks.map((task) => (
                <li
                  key={task.id}
                  className="flex items-start gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/50 p-3 transition hover:border-[var(--border-strong)]"
                >
                  <button
                    type="button"
                    onClick={() => {
                      togglePlanTask(task.id);
                      pushToast("Task completed.");
                    }}
                    aria-label={`Mark "${task.title}" complete`}
                    className="mt-0.5 rounded-full text-[var(--ink-muted)] transition hover:text-[var(--accent-primary)]"
                  >
                    <Circle className="h-4.5 w-4.5" aria-hidden="true" />
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="tabular-nums text-[11px] font-semibold text-[var(--accent-primary)]">
                        Day {task.dayIndex}
                      </span>
                      <span className="text-[11px] text-[var(--ink-muted)]">
                        · {task.estimatedMinutes} min
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm font-medium text-[var(--ink-primary)]">
                      {task.title}
                    </p>
                  </div>
                  {task.questionId ? (
                    <Link
                      href={`/practice/${task.questionId}`}
                      className="shrink-0 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                    >
                      Practice
                    </Link>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Recent Activity & Bookmarks */}
        <section
          aria-labelledby="recent-activity-heading"
          className="motion-enter-d3 surface-card flex flex-col justify-between p-6"
        >
          <div>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2
                  id="recent-activity-heading"
                  className="text-base font-semibold text-[var(--ink-primary)]"
                >
                  Recent Practice Activity
                </h2>
                <p className="text-xs text-[var(--ink-secondary)]">
                  Your latest submitted responses and self-confidence ratings.
                </p>
              </div>
              <Link
                href="/progress"
                className="text-xs font-semibold text-[var(--accent-primary)] hover:underline"
              >
                Progress →
              </Link>
            </div>

            {recentAttempts.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[var(--border-hairline)] bg-[var(--bg-subtle)]/60 p-5 text-center">
                <Clock
                  className="mx-auto h-5 w-5 text-[var(--ink-muted)]"
                  aria-hidden="true"
                />
                <p className="mt-2 text-sm font-medium text-[var(--ink-primary)]">
                  No practice responses recorded yet
                </p>
                <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                  Complete your first question in the Practice Studio to see
                  rubric feedback and confidence trends here.
                </p>
                <Link
                  href={`/practice/${recommendedQuestionId}`}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)]"
                >
                  <span>Try First Question</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            ) : (
              <ul className="space-y-2.5">
                {recentAttempts.map((attempt) => {
                  const q = getQuestionById(attempt.questionId);
                  const catMeta = getCategoryMeta(attempt.category);
                  return (
                    <li key={attempt.id}>
                      <Link
                        href={`/practice/${attempt.questionId}`}
                        className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/50 p-3 transition hover:border-[var(--border-strong)]"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-[var(--ink-primary)]">
                            {q?.title ?? attempt.questionId}
                          </p>
                          <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                            {catMeta.shortLabel} ·{" "}
                            {formatShortDate(attempt.createdAt)} ·{" "}
                            {attempt.feedback.wordCount} words
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2 text-xs">
                          <span className="tabular-nums rounded-md bg-[var(--accent-primary-soft)] px-2 py-0.5 font-semibold text-[var(--accent-primary)]">
                            {attempt.feedback.overallScore}%
                          </span>
                          <span className="tabular-nums rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 font-medium text-[var(--ink-secondary)]">
                            {attempt.confidenceRating}/5
                          </span>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-[var(--border-hairline)] pt-3.5 text-xs">
            <span className="flex items-center gap-1.5 text-[var(--ink-secondary)]">
              <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {bookmarks.length}{" "}
                {bookmarks.length === 1 ? "saved question" : "saved questions"}
              </span>
            </span>
            <Link
              href="/saved"
              className="font-semibold text-[var(--accent-primary)] hover:underline"
            >
              Review Bookmarks →
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
