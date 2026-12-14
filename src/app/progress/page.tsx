"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  Play,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { useCoach } from "@/context/CoachContext";
import { getQuestionById } from "@/data/questions";
import { getCategoryMeta } from "@/data/taxonomy";
import {
  PageHeader,
  ProgressBar,
  ReadinessRing,
} from "@/components/MotionPrimitives";

export default function ProgressPage() {
  const { state, readiness } = useCoach();
  const [expandedAttemptId, setExpandedAttemptId] = useState<string | null>(null);

  const series = readiness.confidenceSeries;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Readiness & Trends"
        title="Progress Tracking"
        description="Track completed practices, self-rated confidence over time, category coverage, and recurring coaching themes."
        actions={
          <Link
            href="/practice"
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--accent-primary-hover)]"
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            <span>Practice Session</span>
          </Link>
        }
      />

      {/* Top KPI Cards */}
      <section className="motion-enter grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="surface-card flex items-center justify-between p-4">
          <div>
            <p className="text-xs font-medium text-[var(--ink-muted)]">
              Readiness Score
            </p>
            <p className="mt-1 text-lg font-semibold text-[var(--ink-primary)]">
              {readiness.readinessBand}
            </p>
          </div>
          <ReadinessRing score={readiness.overallReadiness} size={64} strokeWidth={6} />
        </div>

        <div className="surface-card p-4">
          <p className="text-xs font-medium text-[var(--ink-muted)]">
            Completed Practices
          </p>
          <p className="tabular-nums mt-1.5 text-2xl font-semibold text-[var(--ink-primary)]">
            {readiness.attemptsCount}
          </p>
          <p className="mt-1 text-xs text-[var(--ink-secondary)]">
            {readiness.uniqueQuestionsPracticed} unique prompts covered
          </p>
        </div>

        <div className="surface-card p-4">
          <p className="text-xs font-medium text-[var(--ink-muted)]">
            Average Confidence
          </p>
          <p className="tabular-nums mt-1.5 text-2xl font-semibold text-[var(--ink-primary)]">
            {readiness.averageConfidence !== null
              ? `${readiness.averageConfidence} / 5`
              : "—"}
          </p>
          <p className="mt-1 text-xs text-[var(--ink-secondary)]">
            Self-reported across attempts
          </p>
        </div>

        <div className="surface-card p-4">
          <p className="text-xs font-medium text-[var(--ink-muted)]">
            Average Rubric Score
          </p>
          <p className="tabular-nums mt-1.5 text-2xl font-semibold text-[var(--accent-primary)]">
            {readiness.averageRubricScore !== null
              ? `${readiness.averageRubricScore}%`
              : "—"}
          </p>
          <p className="mt-1 text-xs text-[var(--ink-secondary)]">
            Plan: {readiness.planCompletedCount}/{readiness.planTotalCount} tasks
          </p>
        </div>
      </section>

      {state.attempts.length === 0 && state.mockSessions.length === 0 ? (
        <section className="motion-enter-d1 surface-card p-10 text-center">
          <BarChart3
            className="mx-auto h-7 w-7 text-[var(--ink-muted)]"
            aria-hidden="true"
          />
          <h2 className="mt-3 text-base font-semibold text-[var(--ink-primary)]">
            No practice sessions recorded yet
          </h2>
          <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-[var(--ink-secondary)]">
            Submit your first answer in the Practice Studio or run a 3D Mock
            Interview to start charting confidence trends and scores.
          </p>
          <Link
            href="/practice"
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)]"
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Start Practicing</span>
          </Link>
        </section>
      ) : null}

      {state.attempts.length > 0 ? (
        <>
          {/* Trend Chart + Category Readiness */}
          <div className="grid gap-5 lg:grid-cols-2">
            <section className="motion-enter-d1 surface-card p-5">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="flex items-center gap-2 text-base font-semibold text-[var(--ink-primary)]">
                    <TrendingUp
                      className="h-4 w-4 text-[var(--accent-primary)]"
                      aria-hidden="true"
                    />
                    <span>Score & Confidence Over Time</span>
                  </h2>
                  <p className="text-xs text-[var(--ink-secondary)]">
                    Last {series.length} practice attempts (chronological).
                  </p>
                </div>
              </div>

              {/* Clean SVG Chart */}
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/60 p-4">
                <div className="flex h-44 items-end gap-2">
                  {series.map((pt) => (
                    <div
                      key={pt.attemptId}
                      className="flex flex-1 flex-col items-center gap-1.5"
                    >
                      <div className="flex h-32 w-full items-end justify-center gap-1">
                        <div
                          title={`Rubric Score: ${pt.score}%`}
                          className="w-3 rounded-t bg-[var(--accent-primary)] transition-all"
                          style={{ height: `${Math.max(12, pt.score)}%` }}
                        />
                        <div
                          title={`Confidence: ${pt.confidence}/5`}
                          className="w-3 rounded-t bg-[var(--accent-amber)] transition-all"
                          style={{
                            height: `${Math.max(12, (pt.confidence / 5) * 100)}%`,
                          }}
                        />
                      </div>
                      <span className="tabular-nums text-[10px] font-medium text-[var(--ink-muted)]">
                        {pt.label}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-3 flex items-center justify-center gap-5 border-t border-[var(--border-hairline)] pt-2.5 text-xs text-[var(--ink-secondary)]">
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-xs bg-[var(--accent-primary)]" />
                    <span>Rubric Score (%)</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-xs bg-[var(--accent-amber)]" />
                    <span>Confidence (1–5)</span>
                  </span>
                </div>
              </div>
            </section>

            {/* Category Readiness */}
            <section className="motion-enter-d1 surface-card p-5">
              <h2 className="text-base font-semibold text-[var(--ink-primary)]">
                Readiness by Category
              </h2>
              <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                Covers categories relevant to your active role and format.
              </p>

              <div className="mt-4 space-y-3.5">
                {readiness.categoryBreakdown.map((cat) => (
                  <div key={cat.category} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <Link
                        href={`/practice?category=${cat.category}`}
                        className="font-semibold text-[var(--ink-primary)] hover:text-[var(--accent-primary)] hover:underline"
                      >
                        {cat.label}
                      </Link>
                      <span className="tabular-nums text-[var(--ink-secondary)]">
                        {cat.attemptCount > 0
                          ? `${cat.attemptCount}x · ${cat.averageScore}% avg · ${cat.averageConfidence}/5 conf`
                          : "Not practiced"}
                      </span>
                    </div>
                    <ProgressBar
                      value={cat.readiness}
                      label={`${cat.label} readiness`}
                      tone={cat.readiness >= 70 ? "teal" : "amber"}
                    />
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Recurring Strengths & Improvement Themes */}
          <div className="motion-enter-d2 grid gap-5 md:grid-cols-2">
            <section className="surface-card p-5">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--ink-primary)]">
                <CheckCircle2
                  className="h-4 w-4 text-[var(--accent-primary)]"
                  aria-hidden="true"
                />
                <span>Consistent Strengths</span>
              </h2>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
                {readiness.topStrengths.map((item) => (
                  <li
                    key={item.text}
                    className="flex items-start justify-between gap-3 rounded-lg bg-[var(--accent-primary-soft)]/45 p-2.5"
                  >
                    <span>{item.text}</span>
                    <span className="tabular-nums shrink-0 rounded bg-[var(--bg-surface)] px-1.5 py-0.5 text-[11px] font-semibold text-[var(--accent-primary)]">
                      {item.count}x
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="surface-card p-5">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--ink-primary)]">
                <Lightbulb
                  className="h-4 w-4 text-[var(--accent-amber)]"
                  aria-hidden="true"
                />
                <span>Priority Improvement Themes</span>
              </h2>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
                {readiness.topImprovements.map((item) => (
                  <li
                    key={item.text}
                    className="flex items-start justify-between gap-3 rounded-lg bg-[var(--accent-amber-soft)]/55 p-2.5"
                  >
                    <span>{item.text}</span>
                    <span className="tabular-nums shrink-0 rounded bg-[var(--bg-surface)] px-1.5 py-0.5 text-[11px] font-semibold text-[var(--accent-amber)]">
                      {item.count}x
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {/* Detailed Attempt Log */}
          <section className="motion-enter-d3 surface-card overflow-hidden">
            <div className="border-b border-[var(--border-hairline)] px-5 py-4">
              <h2 className="text-base font-semibold text-[var(--ink-primary)]">
                Completed Practice Log ({state.attempts.length})
              </h2>
              <p className="text-xs text-[var(--ink-secondary)]">
                Expand any entry to review your submitted draft and rubric notes.
              </p>
            </div>

            <ul className="divide-y divide-[var(--border-hairline)]">
              {state.attempts.map((attempt) => {
                const q = getQuestionById(attempt.questionId);
                const catMeta = getCategoryMeta(attempt.category);
                const expanded = expandedAttemptId === attempt.id;

                return (
                  <li key={attempt.id} className="p-4 sm:px-5">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] font-semibold text-[var(--ink-secondary)]">
                            {catMeta.shortLabel}
                          </span>
                          <span className="text-xs text-[var(--ink-muted)]">
                            {new Date(attempt.createdAt).toLocaleString(
                              undefined,
                              {
                                month: "short",
                                day: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              }
                            )}
                          </span>
                        </div>
                        <p className="mt-1 text-sm font-semibold text-[var(--ink-primary)]">
                          {q?.title ?? attempt.questionId}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="tabular-nums rounded-md bg-[var(--accent-primary-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--accent-primary)]">
                          {attempt.feedback.overallScore}%
                        </span>
                        <span className="tabular-nums rounded-md bg-[var(--bg-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--ink-secondary)]">
                          Conf {attempt.confidenceRating}/5
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedAttemptId(expanded ? null : attempt.id)
                          }
                          aria-expanded={expanded}
                          className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] px-2.5 py-1 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                        >
                          <span>{expanded ? "Hide" : "Review"}</span>
                          {expanded ? (
                            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </div>

                    {expanded ? (
                      <div className="motion-fade mt-3 space-y-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/70 p-4 text-xs">
                        <div>
                          <p className="font-semibold text-[var(--ink-primary)]">
                            Your Response ({attempt.feedback.wordCount} words)
                          </p>
                          <p className="mt-1 whitespace-pre-wrap leading-relaxed text-[var(--ink-secondary)]">
                            {attempt.answerText}
                          </p>
                        </div>
                        <div className="grid gap-3 border-t border-[var(--border-hairline)] pt-3 sm:grid-cols-2">
                          <div>
                            <p className="font-semibold text-[var(--accent-primary)]">
                              Strengths ({attempt.feedback.sourceLabel})
                            </p>
                            <ul className="mt-1 list-disc space-y-1 pl-4 text-[var(--ink-secondary)]">
                              {attempt.feedback.strengths.map((s, idx) => (
                                <li key={idx}>{s}</li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <p className="font-semibold text-[var(--accent-amber)]">
                              Areas to Improve
                            </p>
                            <ul className="mt-1 list-disc space-y-1 pl-4 text-[var(--ink-secondary)]">
                              {attempt.feedback.improvements.map((imp, idx) => (
                                <li key={idx}>{imp}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                        <div className="flex justify-end">
                          <Link
                            href={`/practice/${attempt.questionId}`}
                            className="font-semibold text-[var(--accent-primary)] hover:underline"
                          >
                            Re-practice this question →
                          </Link>
                        </div>
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </section>
        </>
      ) : null}

      {/* Proctored 3D Mock Interview History */}
      {state.mockSessions.length > 0 ? (
        <section className="motion-enter-d3 surface-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-5 py-4">
            <div>
              <h2 className="text-base font-semibold text-[var(--ink-primary)]">
                3D Proctored Mock Interviews ({state.mockSessions.length})
              </h2>
              <p className="text-xs text-[var(--ink-secondary)]">
                Includes passed rounds, rubric scores, and any tab-switch integrity lockouts.
              </p>
            </div>
            <Link
              href="/mock"
              prefetch={false}
              className="text-xs font-semibold text-[var(--accent-primary)] hover:underline"
            >
              Launch Mock Room →
            </Link>
          </div>
          <ul className="divide-y divide-[var(--border-hairline)]">
            {state.mockSessions.map((ms) => {
              const failedIntegrity = ms.status === "failed-integrity";
              return (
                <li
                  key={ms.id}
                  className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-semibold ${
                          failedIntegrity
                            ? "bg-[var(--accent-danger-soft)] text-[var(--accent-danger)]"
                            : ms.status === "passed"
                            ? "bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]"
                            : "bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]"
                        }`}
                      >
                        {failedIntegrity ? (
                          <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                        ) : (
                          <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                        )}
                        <span>
                          {failedIntegrity
                            ? "FAILED (Integrity Violation)"
                            : ms.status === "passed"
                            ? "Passed"
                            : "Needs Prep"}
                        </span>
                      </span>
                      <span className="text-xs text-[var(--ink-muted)]">
                        {new Date(ms.createdAt).toLocaleString(undefined, {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--ink-secondary)]">
                      {failedIntegrity
                        ? ms.violationReason
                        : `${ms.turns.length} turns · ${ms.engineLabel}`}
                    </p>
                  </div>
                  <div className="tabular-nums text-sm font-semibold text-[var(--ink-primary)]">
                    {failedIntegrity ? "0% (Locked)" : `${ms.overallScore}%`}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
