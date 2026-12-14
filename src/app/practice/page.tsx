"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Bookmark,
  BookmarkCheck,
  Clock,
  Play,
  SlidersHorizontal,
} from "lucide-react";
import { useCoach } from "@/context/CoachContext";
import { QUESTION_BANK } from "@/data/questions";
import {
  getCategoryMeta,
  getFormatMeta,
  getRelevantCategories,
  getRoleMeta,
  getSeniorityMeta,
} from "@/data/taxonomy";
import type { CategoryId } from "@/types/coaching";
import { PageHeader } from "@/components/MotionPrimitives";

function PracticeHubContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { state, toggleBookmark, pushToast } = useCoach();
  const { setup, attempts, bookmarks } = state;

  const { categories: relevantCategories, filterNote } = getRelevantCategories(
    setup.role,
    setup.interviewFormat
  );

  const paramCat = searchParams.get("category") as CategoryId | null;
  const [manualCategory, setManualCategory] = useState<CategoryId | null>(null);

  const selectedCategory: CategoryId =
    paramCat && relevantCategories.includes(paramCat)
      ? paramCat
      : manualCategory && relevantCategories.includes(manualCategory)
      ? manualCategory
      : relevantCategories[0];

  const handleSelectCategory = (catId: CategoryId) => {
    setManualCategory(catId);
    router.replace(`/practice?category=${catId}`, { scroll: false });
  };

  const roleMeta = getRoleMeta(setup.role);
  const seniorityMeta = getSeniorityMeta(setup.seniority);
  const formatMeta = getFormatMeta(setup.interviewFormat);

  const categoryQuestions = QUESTION_BANK.filter(
    (q) => q.category === selectedCategory && q.roles.includes(setup.role)
  );

  const activeCatMeta = getCategoryMeta(selectedCategory);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={`${seniorityMeta.shortLabel} ${roleMeta.label} · ${formatMeta.label}`}
        title="Role-Calibrated Practice Studio"
        description={filterNote}
        actions={
          <Link
            href="/setup"
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            <span>Change Role / Format</span>
          </Link>
        }
      />

      {/* Relevant Category Selector Tabs */}
      <div
        role="tablist"
        aria-label="Relevant interview categories"
        className="motion-enter flex flex-wrap gap-2"
      >
        {relevantCategories.map((catId) => {
          const meta = getCategoryMeta(catId);
          const count = QUESTION_BANK.filter(
            (q) => q.category === catId && q.roles.includes(setup.role)
          ).length;
          const active = selectedCategory === catId;

          return (
            <button
              key={catId}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleSelectCategory(catId)}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold transition ${
                active
                  ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white shadow-xs"
                  : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
              }`}
            >
              <span>{meta.label}</span>
              <span
                className={`tabular-nums rounded-full px-2 py-0.5 text-xs ${
                  active
                    ? "bg-white/20 text-white"
                    : "bg-[var(--bg-subtle)] text-[var(--ink-muted)]"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Category Overview Banner */}
      <section className="motion-enter-d1 surface-card flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold text-[var(--ink-primary)]">
              {activeCatMeta.label}
            </h2>
            <span className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--ink-secondary)]">
              Framework: {activeCatMeta.frameworkName}
            </span>
          </div>
          <p className="text-xs text-[var(--ink-secondary)]">
            {activeCatMeta.description}
          </p>
        </div>

        {categoryQuestions[0] ? (
          <Link
            href={`/practice/${categoryQuestions[0].id}`}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--accent-primary-hover)]"
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            <span>Start Next Prompt</span>
          </Link>
        ) : null}
      </section>

      {/* Questions in Selected Category */}
      {categoryQuestions.length === 0 ? (
        <div className="surface-card p-8 text-center">
          <p className="text-sm font-semibold text-[var(--ink-primary)]">
            No role-specific prompts in this category yet.
          </p>
          <Link
            href="/questions"
            className="mt-2 inline-block text-xs font-semibold text-[var(--accent-primary)] hover:underline"
          >
            Browse full Question Bank →
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {categoryQuestions.map((q) => {
            const qAttempts = attempts.filter((a) => a.questionId === q.id);
            const lastAttempt = qAttempts[0];
            const saved = bookmarks.some((b) => b.questionId === q.id);

            return (
              <article
                key={q.id}
                className="motion-enter-d2 surface-card-interactive flex flex-col justify-between p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] font-semibold text-[var(--ink-secondary)]">
                        {q.difficulty}
                      </span>
                      <span className="text-xs font-medium text-[var(--ink-muted)]">
                        {q.topic}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const nowSaved = toggleBookmark(q.id);
                        pushToast(
                          nowSaved
                            ? "Saved to bookmarks."
                            : "Removed from bookmarks.",
                          "info"
                        );
                      }}
                      aria-label={
                        saved ? `Remove ${q.title} bookmark` : `Save ${q.title}`
                      }
                      aria-pressed={saved}
                      className="rounded-lg p-1.5 text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--accent-primary)]"
                    >
                      {saved ? (
                        <BookmarkCheck
                          className="h-4 w-4 text-[var(--accent-primary)]"
                          aria-hidden="true"
                        />
                      ) : (
                        <Bookmark className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>

                  <h3 className="mt-2.5 text-base font-semibold text-[var(--ink-primary)]">
                    {q.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {q.prompt}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[var(--border-hairline)] pt-3">
                  <div className="flex items-center gap-3 text-xs text-[var(--ink-muted)]">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>~{q.estimatedMinutes} min</span>
                    </span>
                    {lastAttempt ? (
                      <span className="tabular-nums font-medium text-[var(--accent-primary)]">
                        Last: {lastAttempt.feedback.overallScore}% (
                        {lastAttempt.confidenceRating}/5)
                      </span>
                    ) : (
                      <span>Not practiced</span>
                    )}
                  </div>

                  <Link
                    href={`/practice/${q.id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-primary-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-primary)] transition hover:bg-[var(--accent-primary)] hover:text-white"
                  >
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{lastAttempt ? "Practice Again" : "Start"}</span>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function PracticeHubPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4" aria-busy="true">
          <div className="h-20 animate-pulse rounded-2xl bg-[var(--bg-muted)]" />
          <div className="h-56 animate-pulse rounded-2xl bg-[var(--bg-muted)]" />
        </div>
      }
    >
      <PracticeHubContent />
    </Suspense>
  );
}
