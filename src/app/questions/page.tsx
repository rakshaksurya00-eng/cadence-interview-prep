"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  ChevronUp,
  Clock,
  Play,
  RotateCcw,
  Search,
} from "lucide-react";
import { useCoach } from "@/context/CoachContext";
import { QUESTION_BANK, QUESTION_TOPICS } from "@/data/questions";
import {
  CATEGORIES,
  getCategoryMeta,
  getRoleMeta,
  ROLES,
} from "@/data/taxonomy";
import type { CategoryId, Difficulty, RoleId } from "@/types/coaching";
import { PageHeader } from "@/components/MotionPrimitives";

export default function QuestionBankPage() {
  const { state, toggleBookmark, pushToast } = useCoach();

  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleId | "all">("all");
  const [categoryFilter, setCategoryFilter] = useState<CategoryId | "all">("all");
  const [difficultyFilter, setDifficultyFilter] = useState<Difficulty | "all">("all");
  const [topicFilter, setTopicFilter] = useState<string>("all");
  const [savedOnly, setSavedOnly] = useState(false);
  const [expandedRubricId, setExpandedRubricId] = useState<string | null>(null);

  const filteredQuestions = useMemo(() => {
    const qLower = query.trim().toLowerCase();
    return QUESTION_BANK.filter((item) => {
      if (roleFilter !== "all" && !item.roles.includes(roleFilter)) return false;
      if (categoryFilter !== "all" && item.category !== categoryFilter)
        return false;
      if (difficultyFilter !== "all" && item.difficulty !== difficultyFilter)
        return false;
      if (topicFilter !== "all" && item.topic !== topicFilter) return false;
      if (
        savedOnly &&
        !state.bookmarks.some((b) => b.questionId === item.id)
      ) {
        return false;
      }
      if (qLower) {
        const haystack =
          `${item.title} ${item.prompt} ${item.topic} ${item.whyAsked}`.toLowerCase();
        if (!haystack.includes(qLower)) return false;
      }
      return true;
    });
  }, [
    query,
    roleFilter,
    categoryFilter,
    difficultyFilter,
    topicFilter,
    savedOnly,
    state.bookmarks,
  ]);

  const hasActiveFilters =
    query.trim() !== "" ||
    roleFilter !== "all" ||
    categoryFilter !== "all" ||
    difficultyFilter !== "all" ||
    topicFilter !== "all" ||
    savedOnly;

  const resetFilters = () => {
    setQuery("");
    setRoleFilter("all");
    setCategoryFilter("all");
    setDifficultyFilter("all");
    setTopicFilter("all");
    setSavedOnly(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Curated Library"
        title="Question Bank"
        description="Search and filter across all curated prompts, evaluation rubrics, and follow-up drills."
        actions={
          <button
            type="button"
            onClick={() => setRoleFilter(state.setup.role)}
            className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
          >
            Filter to My Target ({getRoleMeta(state.setup.role).shortLabel})
          </button>
        }
      />

      {/* Search & Multi-Facet Filter Bar */}
      <section
        aria-label="Filter questions"
        className="motion-enter surface-card space-y-4 p-4 sm:p-5"
      >
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Search questions by title, prompt, or topic"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search prompts, topics, or keywords (e.g., latency, disagreement, onboarding)..."
            className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/60 py-2.5 pl-10 pr-4 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] focus:outline-none"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label
              htmlFor="filter-role"
              className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]"
            >
              Role
            </label>
            <select
              id="filter-role"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as RoleId | "all")}
              className="mt-1 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--ink-primary)]"
            >
              <option value="all">All Roles</option>
              {ROLES.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-category"
              className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]"
            >
              Category
            </label>
            <select
              id="filter-category"
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(e.target.value as CategoryId | "all")
              }
              className="mt-1 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--ink-primary)]"
            >
              <option value="all">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-difficulty"
              className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]"
            >
              Difficulty
            </label>
            <select
              id="filter-difficulty"
              value={difficultyFilter}
              onChange={(e) =>
                setDifficultyFilter(e.target.value as Difficulty | "all")
              }
              className="mt-1 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--ink-primary)]"
            >
              <option value="all">All Difficulties</option>
              <option value="Foundational">Foundational</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-topic"
              className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]"
            >
              Topic
            </label>
            <select
              id="filter-topic"
              value={topicFilter}
              onChange={(e) => setTopicFilter(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--ink-primary)]"
            >
              <option value="all">All Topics</option>
              {QUESTION_TOPICS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-3 text-xs">
          <div className="flex items-center gap-3">
            <span className="tabular-nums font-medium text-[var(--ink-secondary)]">
              Showing {filteredQuestions.length} of {QUESTION_BANK.length}{" "}
              questions
            </span>
            <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-[var(--ink-primary)]">
              <input
                type="checkbox"
                checked={savedOnly}
                onChange={(e) => setSavedOnly(e.target.checked)}
                className="h-4 w-4 rounded accent-[var(--accent-primary)]"
              />
              <span>Saved only</span>
            </label>
          </div>

          {hasActiveFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 font-semibold text-[var(--accent-primary)] hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Filters</span>
            </button>
          ) : null}
        </div>
      </section>

      {/* Results List */}
      {filteredQuestions.length === 0 ? (
        <div className="surface-card p-10 text-center">
          <p className="text-base font-semibold text-[var(--ink-primary)]">
            No questions match your current filters
          </p>
          <p className="mt-1 text-xs text-[var(--ink-secondary)]">
            Try clearing one or more filters or broadening your search query.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)]"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredQuestions.map((q) => {
            const catMeta = getCategoryMeta(q.category);
            const saved = state.bookmarks.some((b) => b.questionId === q.id);
            const qAttempts = state.attempts.filter((a) => a.questionId === q.id);
            const lastAttempt = qAttempts[0];
            const rubricOpen = expandedRubricId === q.id;

            return (
              <article
                key={q.id}
                className="motion-enter-d1 surface-card p-5 transition hover:border-[var(--border-strong)]"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-[var(--accent-primary-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent-primary)]">
                        {catMeta.label}
                      </span>
                      <span className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--ink-secondary)]">
                        {q.difficulty}
                      </span>
                      <span className="text-xs font-medium text-[var(--ink-muted)]">
                        {q.topic}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-[var(--ink-muted)]">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        <span>~{q.estimatedMinutes} min</span>
                      </span>
                    </div>

                    <h2 className="text-base font-semibold text-[var(--ink-primary)]">
                      {q.title}
                    </h2>
                    <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                      {q.prompt}
                    </p>

                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      {q.roles.map((rId) => (
                        <span
                          key={rId}
                          className="rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2 py-0.5 text-[11px] text-[var(--ink-secondary)]"
                        >
                          {getRoleMeta(rId).shortLabel}
                        </span>
                      ))}
                      {lastAttempt ? (
                        <span className="ml-1 tabular-nums text-xs font-semibold text-[var(--accent-primary)]">
                          · Practiced ({lastAttempt.feedback.overallScore}%,{" "}
                          {lastAttempt.confidenceRating}/5)
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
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
                        saved ? `Unsave ${q.title}` : `Save ${q.title}`
                      }
                      aria-pressed={saved}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                        saved
                          ? "border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]"
                          : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]"
                      }`}
                    >
                      {saved ? (
                        <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Bookmark className="h-4 w-4" aria-hidden="true" />
                      )}
                      <span>{saved ? "Saved" : "Save"}</span>
                    </button>

                    <Link
                      href={`/practice/${q.id}`}
                      prefetch={false}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)]"
                    >
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Practice</span>
                    </Link>
                  </div>
                </div>

                {/* Expandable Rubric Preview */}
                <div className="mt-3 border-t border-[var(--border-hairline)] pt-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedRubricId(rubricOpen ? null : q.id)
                    }
                    aria-expanded={rubricOpen}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  >
                    <span>
                      {rubricOpen ? "Hide" : "Preview"} evaluation rubric &
                      framework
                    </span>
                    {rubricOpen ? (
                      <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>

                  {rubricOpen ? (
                    <div className="motion-fade mt-3 grid gap-3 rounded-xl bg-[var(--bg-subtle)]/60 p-3.5 text-xs sm:grid-cols-2">
                      <div>
                        <p className="font-semibold text-[var(--ink-primary)]">
                          Rubric Focus ({q.suggestedStructure.framework})
                        </p>
                        <ul className="mt-1.5 space-y-1 text-[var(--ink-secondary)]">
                          {q.rubric.map((r) => (
                            <li key={r.id}>
                              <strong className="text-[var(--ink-primary)]">
                                {r.criterion}:
                              </strong>{" "}
                              {r.description}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="font-semibold text-[var(--ink-primary)]">
                          Why Interviewers Ask This
                        </p>
                        <p className="mt-1.5 leading-relaxed text-[var(--ink-secondary)]">
                          {q.whyAsked}
                        </p>
                      </div>
                    </div>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
