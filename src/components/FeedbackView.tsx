"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarPlus,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Info,
  Lightbulb,
  RotateCcw,
} from "lucide-react";
import type { QuestionItem, ResponseFeedback } from "@/types/coaching";
import { ProgressBar } from "@/components/MotionPrimitives";

interface FeedbackViewProps {
  question: QuestionItem;
  feedback: ResponseFeedback;
  onRetry: () => void;
  onAddFollowUpTask: () => void;
}

export function FeedbackView({
  question,
  feedback,
  onRetry,
  onAddFollowUpTask,
}: FeedbackViewProps) {
  const [showSample, setShowSample] = useState(false);

  return (
    <section
      aria-label="Response feedback"
      className="motion-enter space-y-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)] sm:p-6"
    >
      {/* Honest Source Banner */}
      <div className="flex flex-col gap-3 border-b border-[var(--border-hairline)] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-subtle)] px-2.5 py-1 text-[11px] font-semibold text-[var(--ink-primary)]">
            <Info
              className="h-3.5 w-3.5 text-[var(--accent-primary)]"
              aria-hidden="true"
            />
            <span>{feedback.sourceLabel}</span>
          </div>
          <h2 className="text-lg font-semibold text-[var(--ink-primary)]">
            Rubric Evaluation Summary
          </h2>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <span className="block text-[11px] font-medium uppercase tracking-wider text-[var(--ink-muted)]">
              Rubric Score
            </span>
            <span className="tabular-nums text-2xl font-semibold text-[var(--accent-primary)]">
              {feedback.overallScore}%
            </span>
          </div>
          <div className="h-8 w-px bg-[var(--border-hairline)]" />
          <div className="text-right">
            <span className="block text-[11px] font-medium uppercase tracking-wider text-[var(--ink-muted)]">
              Length
            </span>
            <span className="tabular-nums text-sm font-semibold text-[var(--ink-primary)]">
              {feedback.wordCount} words
            </span>
          </div>
        </div>
      </div>

      {/* Transparent Disclaimer */}
      <p className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/70 px-3.5 py-2.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
        {feedback.disclaimer}
      </p>

      {/* Rubric Dimensions */}
      <div className="grid gap-3.5 sm:grid-cols-2">
        {feedback.dimensions.map((dim) => (
          <div
            key={dim.name}
            className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/50 p-3.5"
          >
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="font-semibold text-[var(--ink-primary)]">
                {dim.name}
              </span>
              <span className="tabular-nums font-semibold text-[var(--accent-primary)]">
                {dim.score}%
              </span>
            </div>
            <ProgressBar
              value={dim.score}
              label={`${dim.name} score`}
              tone={dim.score >= 75 ? "teal" : "amber"}
            />
            <p className="mt-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
              {dim.note}
            </p>
          </div>
        ))}
      </div>

      {/* Strengths & Areas to Improve */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-emerald-200/80 bg-[var(--accent-primary-soft)]/45 p-4">
          <h3 className="flex items-center gap-1.5 text-sm font-semibold text-[var(--ink-primary)]">
            <CheckCircle2
              className="h-4 w-4 text-[var(--accent-primary)]"
              aria-hidden="true"
            />
            <span>Strengths Detected</span>
          </h3>
          <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
            {feedback.strengths.map((s, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span
                  aria-hidden="true"
                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-primary)]"
                />
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-amber-200/80 bg-[var(--accent-amber-soft)]/55 p-4">
          <h3 className="flex items-center gap-1.5 text-sm font-semibold text-[var(--ink-primary)]">
            <Lightbulb
              className="h-4 w-4 text-[var(--accent-amber)]"
              aria-hidden="true"
            />
            <span>Areas to Improve</span>
          </h3>
          <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
            {feedback.improvements.map((imp, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span
                  aria-hidden="true"
                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-amber)]"
                />
                <span>{imp}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Suggested Answer Structure */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/60 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Suggested Answer Structure
            </span>
            <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
              {feedback.suggestedStructure.framework}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setShowSample((prev) => !prev)}
            aria-expanded={showSample}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
          >
            <span>{showSample ? "Hide" : "View"} Sample Reference Outline</span>
            {showSample ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>

        <ol className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {feedback.suggestedStructure.steps.map((step, i) => (
            <li
              key={step.label}
              className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3"
            >
              <span className="text-[11px] font-semibold text-[var(--accent-primary)]">
                Step {i + 1} · {step.label}
              </span>
              <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
                {step.guidance}
              </p>
            </li>
          ))}
        </ol>

        {showSample ? (
          <div className="motion-fade mt-3 rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] p-3.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
            {question.sampleOutline}
          </div>
        ) : null}
      </div>

      {/* Concrete Next Steps */}
      <div className="space-y-2.5 pt-1">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
          Concrete Next Steps
        </h3>
        <div className="grid gap-3 sm:grid-cols-3">
          {feedback.nextSteps.map((step) => {
            if (step.actionType === "retry") {
              return (
                <button
                  key={step.label}
                  type="button"
                  onClick={onRetry}
                  className="surface-card-interactive flex flex-col justify-between p-3.5 text-left"
                >
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)]">
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{step.label}</span>
                    </span>
                    <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                      {step.description}
                    </p>
                  </div>
                </button>
              );
            }

            if (step.actionType === "add-plan-task") {
              return (
                <button
                  key={step.label}
                  type="button"
                  onClick={onAddFollowUpTask}
                  className="surface-card-interactive flex flex-col justify-between p-3.5 text-left"
                >
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-primary)]">
                      <CalendarPlus
                        className="h-3.5 w-3.5 text-[var(--accent-primary)]"
                        aria-hidden="true"
                      />
                      <span>{step.label}</span>
                    </span>
                    <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                      {step.description}
                    </p>
                  </div>
                </button>
              );
            }

            const href =
              step.actionType === "next-question" && step.targetId
                ? `/practice/${step.targetId}`
                : "/questions";

            return (
              <Link
                key={step.label}
                href={href}
                className="surface-card-interactive flex flex-col justify-between p-3.5 text-left"
              >
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-primary)]">
                    <span>{step.label}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                    {step.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
