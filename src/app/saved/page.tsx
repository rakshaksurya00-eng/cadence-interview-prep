"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Bookmark, Library, Play, Trash2 } from "lucide-react";
import { useCoach } from "@/context/CoachContext";
import { getQuestionById } from "@/data/questions";
import { getCategoryMeta } from "@/data/taxonomy";
import type { CategoryId } from "@/types/coaching";
import { PageHeader } from "@/components/MotionPrimitives";

export default function SavedQuestionsPage() {
  const {
    state,
    toggleBookmark,
    updateBookmarkNote,
    pushToast,
  } = useCoach();
  const [catFilter, setCatFilter] = useState<CategoryId | "all">("all");

  const savedItems = useMemo(() => {
    return state.bookmarks
      .map((b) => {
        const question = getQuestionById(b.questionId);
        if (!question) return null;
        return { bookmark: b, question };
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null)
      .filter(
        (entry) =>
          catFilter === "all" || entry.question.category === catFilter
      );
  }, [state.bookmarks, catFilter]);

  const availableCategories = useMemo(() => {
    const set = new Set<CategoryId>();
    for (const b of state.bookmarks) {
      const q = getQuestionById(b.questionId);
      if (q) set.add(q.category);
    }
    return Array.from(set);
  }, [state.bookmarks]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Personal Queue"
        title="Saved Questions & Notes"
        description="Keep high-priority prompts bookmarked with short prep reminders so you can drill weak areas before interview day."
        actions={
          <Link
            href="/questions"
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
          >
            <Library className="h-4 w-4" aria-hidden="true" />
            <span>Browse Question Bank</span>
          </Link>
        }
      />

      {state.bookmarks.length === 0 ? (
        <div className="motion-enter surface-card p-10 text-center">
          <Bookmark
            className="mx-auto h-7 w-7 text-[var(--ink-muted)]"
            aria-hidden="true"
          />
          <h2 className="mt-3 text-base font-semibold text-[var(--ink-primary)]">
            No saved questions yet
          </h2>
          <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-[var(--ink-secondary)]">
            Bookmark prompts from the Practice Studio or Question Bank to build
            a focused review queue with your own notes.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <Link
              href="/questions"
              className="rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)]"
            >
              Explore Question Bank
            </Link>
            <Link
              href="/practice"
              className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
            >
              Open Practice Studio
            </Link>
          </div>
        </div>
      ) : (
        <>
          {availableCategories.length > 1 ? (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setCatFilter("all")}
                aria-pressed={catFilter === "all"}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                  catFilter === "all"
                    ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white"
                    : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]"
                }`}
              >
                All Saved ({state.bookmarks.length})
              </button>
              {availableCategories.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCatFilter(c)}
                  aria-pressed={catFilter === c}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                    catFilter === c
                      ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white"
                      : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]"
                  }`}
                >
                  {getCategoryMeta(c).label}
                </button>
              ))}
            </div>
          ) : null}

          <div className="space-y-4">
            {savedItems.map(({ bookmark, question }) => {
              const catMeta = getCategoryMeta(question.category);
              const lastAttempt = state.attempts.find(
                (a) => a.questionId === question.id
              );

              return (
                <article
                  key={question.id}
                  className="motion-enter-d1 surface-card space-y-3 p-5"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-[var(--accent-primary-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent-primary)]">
                          {catMeta.label}
                        </span>
                        <span className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--ink-secondary)]">
                          {question.difficulty}
                        </span>
                        {lastAttempt ? (
                          <span className="tabular-nums text-xs font-semibold text-[var(--accent-primary)]">
                            Last: {lastAttempt.feedback.overallScore}% (
                            {lastAttempt.confidenceRating}/5)
                          </span>
                        ) : (
                          <span className="text-xs text-[var(--ink-muted)]">
                            Not practiced yet
                          </span>
                        )}
                      </div>
                      <h2 className="text-base font-semibold text-[var(--ink-primary)]">
                        {question.title}
                      </h2>
                      <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                        {question.prompt}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <Link
                        href={`/practice/${question.id}`}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)]"
                      >
                        <Play className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Practice</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          toggleBookmark(question.id);
                          pushToast("Removed from saved questions.", "info");
                        }}
                        aria-label={`Remove ${question.title} from saved`}
                        className="rounded-xl border border-[var(--border-hairline)] p-2 text-[var(--ink-muted)] hover:bg-[var(--accent-danger-soft)] hover:text-[var(--accent-danger)]"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="border-t border-[var(--border-hairline)] pt-3">
                    <label
                      htmlFor={`note-${question.id}`}
                      className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]"
                    >
                      Your Study Note
                    </label>
                    <input
                      id={`note-${question.id}`}
                      type="text"
                      value={bookmark.note}
                      onChange={(e) =>
                        updateBookmarkNote(question.id, e.target.value)
                      }
                      placeholder="Add a reminder (e.g., 'Use Q3 billing RFC story, include 38% metric')..."
                      className="mt-1.5 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/60 px-3 py-2 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] focus:outline-none"
                    />
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
