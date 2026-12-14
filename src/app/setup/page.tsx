"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar, Check, Clock, Sparkles } from "lucide-react";
import { useCoach } from "@/context/CoachContext";
import {
  computeDaysUntilInterview,
  getCategoryMeta,
  getFormatMeta,
  getRelevantCategories,
  getRoleMeta,
  getSeniorityMeta,
  INDUSTRIES,
  INTERVIEW_FORMATS,
  ROLES,
  SENIORITIES,
  TIMELINE_PRESETS,
} from "@/data/taxonomy";
import type { UserSetup } from "@/types/coaching";
import { PageHeader } from "@/components/MotionPrimitives";

function SetupForm({ initialSetup }: { initialSetup: UserSetup }) {
  const router = useRouter();
  const { updateSetup, pushToast } = useCoach();
  const [draft, setDraft] = useState<UserSetup>(initialSetup);
  const [dateError, setDateError] = useState<string | null>(null);

  const roleMeta = getRoleMeta(draft.role);
  const seniorityMeta = getSeniorityMeta(draft.seniority);
  const formatMeta = getFormatMeta(draft.interviewFormat);
  const { categories: previewCategories, filterNote } = getRelevantCategories(
    draft.role,
    draft.interviewFormat
  );
  const previewDays = computeDaysUntilInterview(
    draft.timelineMode,
    draft.timelinePreset,
    draft.interviewDate
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setDateError(null);

    if (draft.timelineMode === "date") {
      if (!draft.interviewDate) {
        setDateError(
          "Please choose a target interview date or switch to a preset timeline."
        );
        return;
      }
      const chosen = new Date(`${draft.interviewDate}T23:59:59`);
      if (
        Number.isNaN(chosen.getTime()) ||
        chosen.getTime() < Date.now() - 86_400_000
      ) {
        setDateError("Target interview date cannot be in the past.");
        return;
      }
    }

    updateSetup(draft, true);
    pushToast(
      `Tailored plan created for ${seniorityMeta.shortLabel} ${roleMeta.label}.`
    );
    router.push("/plan");
  };

  return (
    <form
      onSubmit={handleSave}
      className="grid gap-6 lg:grid-cols-3 lg:items-start"
    >
      <div className="space-y-6 lg:col-span-2">
        {/* 1. Target Role */}
        <section className="motion-enter surface-card p-5 sm:p-6">
          <h2 className="text-base font-semibold text-[var(--ink-primary)]">
            1. Target Role
          </h2>
          <p className="mt-1 text-xs text-[var(--ink-secondary)]">
            Determines available practice categories, rubrics, and plan drills.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {ROLES.map((role) => {
              const selected = draft.role === role.id;
              return (
                <button
                  key={role.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() =>
                    setDraft((prev) => ({ ...prev, role: role.id }))
                  }
                  className={`rounded-xl border p-3.5 text-left transition ${
                    selected
                      ? "border-[var(--accent-primary)] bg-[var(--accent-primary-soft)]/60 ring-1 ring-[var(--accent-primary)]"
                      : "border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[var(--ink-primary)]">
                      {role.label}
                    </span>
                    {selected ? (
                      <Check
                        className="h-4 w-4 text-[var(--accent-primary)]"
                        aria-hidden="true"
                      />
                    ) : null}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {role.description}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* 2. Seniority & Industry */}
        <section className="motion-enter-d1 surface-card space-y-5 p-5 sm:p-6">
          <div>
            <h2 className="text-base font-semibold text-[var(--ink-primary)]">
              2. Seniority Level
            </h2>
            <p className="mt-1 text-xs text-[var(--ink-secondary)]">
              Adjusts feedback expectations for scope, ambiguity, and trade-offs.
            </p>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
              {SENIORITIES.map((s) => {
                const selected = draft.seniority === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() =>
                      setDraft((prev) => ({ ...prev, seniority: s.id }))
                    }
                    className={`rounded-xl border p-3 text-left transition ${
                      selected
                        ? "border-[var(--accent-primary)] bg-[var(--accent-primary-soft)]/60 ring-1 ring-[var(--accent-primary)]"
                        : "border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]"
                    }`}
                  >
                    <span className="block text-sm font-semibold text-[var(--ink-primary)]">
                      {s.label}
                    </span>
                    <span className="mt-1 block text-[11px] leading-snug text-[var(--ink-secondary)]">
                      {s.description}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-[var(--border-hairline)] pt-5">
            <label
              htmlFor="industry-select"
              className="block text-base font-semibold text-[var(--ink-primary)]"
            >
              3. Industry Context
            </label>
            <p className="mt-1 text-xs text-[var(--ink-secondary)]">
              Tailors domain framing in your preparation plan tasks.
            </p>
            <select
              id="industry-select"
              value={draft.industry}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  industry: e.target.value as UserSetup["industry"],
                }))
              }
              className="mt-3 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm font-medium text-[var(--ink-primary)]"
            >
              {INDUSTRIES.map((ind) => (
                <option key={ind.id} value={ind.id}>
                  {ind.label} — {ind.description}
                </option>
              ))}
            </select>
          </div>
        </section>

        {/* 4. Interview Format */}
        <section className="motion-enter-d2 surface-card p-5 sm:p-6">
          <h2 className="text-base font-semibold text-[var(--ink-primary)]">
            4. Upcoming Interview Format
          </h2>
          <p className="mt-1 text-xs text-[var(--ink-secondary)]">
            Focuses your Practice Studio exclusively on categories matching this round.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {INTERVIEW_FORMATS.map((fmt) => {
              const selected = draft.interviewFormat === fmt.id;
              return (
                <button
                  key={fmt.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() =>
                    setDraft((prev) => ({ ...prev, interviewFormat: fmt.id }))
                  }
                  className={`rounded-xl border p-3.5 text-left transition ${
                    selected
                      ? "border-[var(--accent-primary)] bg-[var(--accent-primary-soft)]/60 ring-1 ring-[var(--accent-primary)]"
                      : "border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[var(--ink-primary)]">
                      {fmt.label}
                    </span>
                    {selected ? (
                      <Check
                        className="h-4 w-4 text-[var(--accent-primary)]"
                        aria-hidden="true"
                      />
                    ) : null}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {fmt.description}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* 5. Timeline & Daily Cadence */}
        <section className="motion-enter-d3 surface-card space-y-5 p-5 sm:p-6">
          <div>
            <h2 className="text-base font-semibold text-[var(--ink-primary)]">
              5. Interview Date or Preparation Timeline
            </h2>
            <p className="mt-1 text-xs text-[var(--ink-secondary)]">
              Choose a target date or a structured sprint duration.
            </p>

            <div className="mt-3 inline-flex rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-1">
              <button
                type="button"
                onClick={() => {
                  setDateError(null);
                  setDraft((prev) => ({ ...prev, timelineMode: "preset" }));
                }}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                  draft.timelineMode === "preset"
                    ? "bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs"
                    : "text-[var(--ink-secondary)]"
                }`}
              >
                Duration Preset
              </button>
              <button
                type="button"
                onClick={() => {
                  setDateError(null);
                  setDraft((prev) => ({ ...prev, timelineMode: "date" }));
                }}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                  draft.timelineMode === "date"
                    ? "bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs"
                    : "text-[var(--ink-secondary)]"
                }`}
              >
                Exact Interview Date
              </button>
            </div>

            {draft.timelineMode === "preset" ? (
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {TIMELINE_PRESETS.map((preset) => {
                  const selected = draft.timelinePreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          timelinePreset: preset.id,
                        }))
                      }
                      className={`rounded-xl border p-3 text-left transition ${
                        selected
                          ? "border-[var(--accent-primary)] bg-[var(--accent-primary-soft)]/60 ring-1 ring-[var(--accent-primary)]"
                          : "border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]"
                      }`}
                    >
                      <span className="block text-sm font-semibold text-[var(--ink-primary)]">
                        {preset.label}
                      </span>
                      <span className="mt-1 block text-xs text-[var(--ink-secondary)]">
                        {preset.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="mt-3 max-w-xs space-y-1.5">
                <label
                  htmlFor="interview-date-input"
                  className="block text-xs font-medium text-[var(--ink-secondary)]"
                >
                  Interview Date
                </label>
                <input
                  id="interview-date-input"
                  type="date"
                  value={draft.interviewDate ?? ""}
                  onChange={(e) => {
                    setDateError(null);
                    setDraft((prev) => ({
                      ...prev,
                      interviewDate: e.target.value,
                    }));
                  }}
                  className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)]"
                />
                {dateError ? (
                  <p
                    role="alert"
                    className="text-xs font-medium text-[var(--accent-danger)]"
                  >
                    {dateError}
                  </p>
                ) : null}
              </div>
            )}
          </div>

          <div className="grid gap-4 border-t border-[var(--border-hairline)] pt-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="daily-minutes"
                className="flex items-center justify-between text-sm font-semibold text-[var(--ink-primary)]"
              >
                <span>Daily Practice Budget</span>
                <span className="tabular-nums text-[var(--accent-primary)]">
                  {draft.dailyMinutes} min/day
                </span>
              </label>
              <input
                id="daily-minutes"
                type="range"
                min={15}
                max={90}
                step={5}
                value={draft.dailyMinutes}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    dailyMinutes: Number(e.target.value),
                  }))
                }
                className="mt-2.5 w-full accent-[var(--accent-primary)]"
              />
            </div>

            <div>
              <label
                htmlFor="display-name-input"
                className="block text-sm font-semibold text-[var(--ink-primary)]"
              >
                First Name (Optional)
              </label>
              <input
                id="display-name-input"
                type="text"
                maxLength={40}
                placeholder="For dashboard greeting only"
                value={draft.displayName}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    displayName: e.target.value,
                  }))
                }
                className="mt-2 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
              />
            </div>
          </div>
        </section>
      </div>

      {/* Sticky Preview & Submit Card */}
      <aside className="motion-enter-d2 surface-card sticky top-6 space-y-5 p-5 sm:p-6">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-primary-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent-primary)]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Tailored Plan Preview</span>
          </div>
          <h2 className="mt-3 text-lg font-semibold text-[var(--ink-primary)]">
            {seniorityMeta.shortLabel} {roleMeta.label}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
            {roleMeta.focusSummary}
          </p>
        </div>

        <dl className="space-y-2.5 border-y border-[var(--border-hairline)] py-4 text-xs">
          <div className="flex items-center justify-between">
            <dt className="flex items-center gap-1.5 text-[var(--ink-muted)]">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Timeline</span>
            </dt>
            <dd className="tabular-nums font-semibold text-[var(--ink-primary)]">
              {previewDays} {previewDays === 1 ? "day" : "days"}
            </dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="flex items-center gap-1.5 text-[var(--ink-muted)]">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Format Focus</span>
            </dt>
            <dd className="font-semibold text-[var(--ink-primary)]">
              {formatMeta.shortLabel}
            </dd>
          </div>
        </dl>

        <div className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
            Unlocked Practice Categories
          </h3>
          <p className="text-xs text-[var(--ink-secondary)]">{filterNote}</p>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {previewCategories.map((catId) => (
              <span
                key={catId}
                className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--ink-primary)]"
              >
                {getCategoryMeta(catId).label}
              </span>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className="w-full rounded-xl bg-[var(--accent-primary)] px-4 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-[var(--accent-primary-hover)]"
        >
          Generate Tailored Prep Plan
        </button>

        <p className="text-[11px] leading-relaxed text-[var(--ink-muted)]">
          Your previous practice attempts and bookmarks are preserved when you
          update your target setup.
        </p>
      </aside>
    </form>
  );
}

export default function SetupPage() {
  const { state } = useCoach();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Target Calibration"
        title="Configure Your Interview Target"
        description="Your selections tailor the preparation plan schedule and filter practice categories down to rounds relevant to your role and format."
      />
      <SetupForm key={state.setup.updatedAt} initialSetup={state.setup} />
    </div>
  );
}
