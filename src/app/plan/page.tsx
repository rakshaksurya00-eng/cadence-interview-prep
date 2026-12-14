"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Circle,
  Clock,
  Play,
  Plus,
  RefreshCw,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import { useCoach } from "@/context/CoachContext";
import {
  computeDaysUntilInterview,
  getCategoryMeta,
  getFormatMeta,
  getRelevantCategories,
  getRoleMeta,
  getSeniorityMeta,
} from "@/data/taxonomy";
import type { CategoryId } from "@/types/coaching";
import {
  ConfirmDialog,
  PageHeader,
  ProgressBar,
} from "@/components/MotionPrimitives";

export default function PlanPage() {
  const {
    state,
    readiness,
    togglePlanTask,
    addCustomPlanTask,
    removePlanTask,
    regeneratePlan,
    pushToast,
  } = useCoach();

  const [filter, setFilter] = useState<"all" | "remaining" | "completed">("all");
  const [showAddForm, setShowAddForm] = useState(false);
  const [confirmRegenerate, setConfirmRegenerate] = useState(false);

  const [customTitle, setCustomTitle] = useState("");
  const [customDescription, setCustomDescription] = useState("");
  const [customDay, setCustomDay] = useState(1);
  const [customMinutes, setCustomMinutes] = useState(20);
  const [customCategory, setCustomCategory] = useState<CategoryId | "">("");
  const [formError, setFormError] = useState<string | null>(null);

  const { setup, plan } = state;
  const roleMeta = getRoleMeta(setup.role);
  const seniorityMeta = getSeniorityMeta(setup.seniority);
  const formatMeta = getFormatMeta(setup.interviewFormat);
  const totalDays = computeDaysUntilInterview(
    setup.timelineMode,
    setup.timelinePreset,
    setup.interviewDate
  );
  const { categories: relevantCategories } = getRelevantCategories(
    setup.role,
    setup.interviewFormat
  );

  const filteredTasks = useMemo(() => {
    if (filter === "remaining") return plan.filter((t) => !t.completed);
    if (filter === "completed") return plan.filter((t) => t.completed);
    return plan;
  }, [plan, filter]);

  const groupedPhases = useMemo(() => {
    const groups = new Map<string, typeof filteredTasks>();
    for (const task of filteredTasks) {
      const list = groups.get(task.phase) ?? [];
      list.push(task);
      groups.set(task.phase, list);
    }
    return Array.from(groups.entries());
  }, [filteredTasks]);

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (customTitle.trim().length < 3) {
      setFormError("Please enter a task title (at least 3 characters).");
      return;
    }
    setFormError(null);
    addCustomPlanTask({
      title: customTitle,
      description:
        customDescription.trim() || "Self-scheduled preparation exercise.",
      dayIndex: customDay,
      estimatedMinutes: customMinutes,
      category: customCategory || undefined,
    });
    setCustomTitle("");
    setCustomDescription("");
    setShowAddForm(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={`${seniorityMeta.shortLabel} ${roleMeta.label} · ${formatMeta.label}`}
        title="Structured Preparation Plan"
        description={`${totalDays}-day sequence calibrated to ${setup.dailyMinutes} minutes per day. Check off milestones or jump straight into linked practice questions.`}
        actions={
          <>
            <Link
              href="/setup"
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              <span>Adjust Setup</span>
            </Link>
            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-3.5 py-2 text-sm font-medium text-white hover:bg-[var(--accent-primary-hover)]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Task</span>
            </button>
          </>
        }
      />

      {/* Overall Plan Progress Bar + Filter Controls */}
      <section className="motion-enter surface-card p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-[var(--ink-primary)]">
                Plan Completion
              </span>
              <span className="tabular-nums font-semibold text-[var(--accent-primary)]">
                {readiness.planCompletedCount} of {readiness.planTotalCount} tasks
                ({readiness.planCompletionPct}%)
              </span>
            </div>
            <ProgressBar
              value={readiness.planCompletedCount}
              max={Math.max(readiness.planTotalCount, 1)}
              label="Preparation plan completion"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Filter plan tasks"
              className="inline-flex rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-1"
            >
              {(["all", "remaining", "completed"] as const).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilter(key)}
                  aria-pressed={filter === key}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold capitalize transition ${
                    filter === key
                      ? "bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs"
                      : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  {key}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                if (readiness.planCompletedCount > 0) {
                  setConfirmRegenerate(true);
                } else {
                  regeneratePlan();
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Rebuild Plan</span>
            </button>
          </div>
        </div>
      </section>

      {/* Inline Custom Task Creator */}
      {showAddForm ? (
        <form
          onSubmit={handleAddTask}
          className="motion-dialog surface-card space-y-4 border-[var(--accent-primary)]/40 p-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
              Add Custom Study Task
            </h2>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
            >
              Cancel
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="custom-task-title"
                className="block text-xs font-medium text-[var(--ink-secondary)]"
              >
                Task Title
              </label>
              <input
                id="custom-task-title"
                type="text"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="e.g., Review observability trade-offs from last role"
                className="mt-1 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)]"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="custom-task-desc"
                className="block text-xs font-medium text-[var(--ink-secondary)]"
              >
                Notes / Focus Goal
              </label>
              <input
                id="custom-task-desc"
                type="text"
                value={customDescription}
                onChange={(e) => setCustomDescription(e.target.value)}
                placeholder="Optional details or concrete deliverable"
                className="mt-1 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)]"
              />
            </div>

            <div>
              <label
                htmlFor="custom-task-day"
                className="block text-xs font-medium text-[var(--ink-secondary)]"
              >
                Target Day (1–{totalDays})
              </label>
              <input
                id="custom-task-day"
                type="number"
                min={1}
                max={90}
                value={customDay}
                onChange={(e) => setCustomDay(Number(e.target.value) || 1)}
                className="mt-1 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="custom-task-mins"
                  className="block text-xs font-medium text-[var(--ink-secondary)]"
                >
                  Minutes
                </label>
                <input
                  id="custom-task-mins"
                  type="number"
                  min={5}
                  max={180}
                  step={5}
                  value={customMinutes}
                  onChange={(e) => setCustomMinutes(Number(e.target.value) || 15)}
                  className="mt-1 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)]"
                />
              </div>
              <div>
                <label
                  htmlFor="custom-task-cat"
                  className="block text-xs font-medium text-[var(--ink-secondary)]"
                >
                  Category
                </label>
                <select
                  id="custom-task-cat"
                  value={customCategory}
                  onChange={(e) =>
                    setCustomCategory(e.target.value as CategoryId | "")
                  }
                  className="mt-1 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-2 text-sm text-[var(--ink-primary)]"
                >
                  <option value="">General</option>
                  {relevantCategories.map((catId) => (
                    <option key={catId} value={catId}>
                      {getCategoryMeta(catId).shortLabel}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {formError ? (
            <p role="alert" className="text-xs font-medium text-[var(--accent-danger)]">
              {formError}
            </p>
          ) : null}

          <div className="flex justify-end">
            <button
              type="submit"
              className="rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--accent-primary-hover)]"
            >
              Add to Plan
            </button>
          </div>
        </form>
      ) : null}

      {/* Phase Groups */}
      {groupedPhases.length === 0 ? (
        <div className="surface-card p-8 text-center">
          <p className="text-sm font-semibold text-[var(--ink-primary)]">
            No tasks match the &ldquo;{filter}&rdquo; filter.
          </p>
          <button
            type="button"
            onClick={() => setFilter("all")}
            className="mt-2 text-xs font-semibold text-[var(--accent-primary)] hover:underline"
          >
            Show all plan tasks
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {groupedPhases.map(([phaseName, tasks]) => (
            <section
              key={phaseName}
              className="motion-enter-d1 surface-card overflow-hidden"
            >
              <div className="flex items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)]/70 px-5 py-3">
                <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
                  {phaseName}
                </h2>
                <span className="tabular-nums text-xs font-medium text-[var(--ink-muted)]">
                  {tasks.filter((t) => t.completed).length}/{tasks.length} done
                </span>
              </div>

              <ul className="divide-y divide-[var(--border-hairline)]">
                {tasks.map((task) => {
                  const catMeta = task.category
                    ? getCategoryMeta(task.category)
                    : null;
                  return (
                    <li
                      key={task.id}
                      className={`flex flex-col gap-3 p-4 transition sm:flex-row sm:items-center sm:justify-between sm:px-5 ${
                        task.completed ? "bg-[var(--bg-subtle)]/35" : ""
                      }`}
                    >
                      <div className="flex items-start gap-3.5">
                        <button
                          type="button"
                          onClick={() => {
                            togglePlanTask(task.id);
                            pushToast(
                              task.completed
                                ? "Task moved back to remaining."
                                : "Task completed!"
                            );
                          }}
                          aria-label={
                            task.completed
                              ? `Mark "${task.title}" incomplete`
                              : `Mark "${task.title}" complete`
                          }
                          className="mt-0.5 rounded-full text-[var(--ink-muted)] transition hover:text-[var(--accent-primary)]"
                        >
                          {task.completed ? (
                            <CheckCircle2
                              className="h-5 w-5 text-[var(--accent-primary)]"
                              aria-hidden="true"
                            />
                          ) : (
                            <Circle className="h-5 w-5" aria-hidden="true" />
                          )}
                        </button>

                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="tabular-nums rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] font-semibold text-[var(--ink-secondary)]">
                              Day {task.dayIndex}
                            </span>
                            {catMeta ? (
                              <span className="rounded-md bg-[var(--accent-primary-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent-primary)]">
                                {catMeta.shortLabel}
                              </span>
                            ) : null}
                            <span className="inline-flex items-center gap-1 text-[11px] text-[var(--ink-muted)]">
                              <Clock className="h-3 w-3" aria-hidden="true" />
                              <span className="tabular-nums">
                                {task.estimatedMinutes} min
                              </span>
                            </span>
                          </div>
                          <p
                            className={`text-sm font-semibold ${
                              task.completed
                                ? "text-[var(--ink-muted)] line-through"
                                : "text-[var(--ink-primary)]"
                            }`}
                          >
                            {task.title}
                          </p>
                          <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                            {task.description}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2 pl-8 sm:pl-0">
                        {task.questionId ? (
                          <Link
                            href={`/practice/${task.questionId}`}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-primary)] transition hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)]"
                          >
                            <Play className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                            <span>Practice</span>
                          </Link>
                        ) : task.category ? (
                          <Link
                            href={`/practice?category=${task.category}`}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-primary)] transition hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)]"
                          >
                            <Play className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                            <span>Open Category</span>
                          </Link>
                        ) : null}

                        {task.custom ? (
                          <button
                            type="button"
                            onClick={() => {
                              removePlanTask(task.id);
                              pushToast("Removed custom task.", "info");
                            }}
                            aria-label={`Delete custom task "${task.title}"`}
                            className="rounded-lg p-1.5 text-[var(--ink-muted)] hover:bg-[var(--accent-danger-soft)] hover:text-[var(--accent-danger)]"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={confirmRegenerate}
        title="Rebuild preparation plan?"
        description="Rebuilding resets checked statuses on generated tasks to match your latest Target Setup. Your custom tasks, practice history, and bookmarks will be preserved."
        confirmLabel="Rebuild Plan"
        onConfirm={() => {
          setConfirmRegenerate(false);
          regeneratePlan();
        }}
        onCancel={() => setConfirmRegenerate(false)}
      />
    </div>
  );
}
