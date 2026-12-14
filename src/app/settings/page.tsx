"use client";

import React, { useRef, useState } from "react";
import {
  Download,
  Info,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Upload,
} from "lucide-react";
import { useCoach } from "@/context/CoachContext";
import { ConfirmDialog, PageHeader } from "@/components/MotionPrimitives";

export default function SettingsPage() {
  const {
    state,
    coachingStatus,
    updatePreferences,
    loadSampleWorkspace,
    importStateJson,
    resetAllData,
    pushToast,
  } = useCoach();

  const [confirmReset, setConfirmReset] = useState(false);
  const [importFeedback, setImportFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const dateStamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `cadence-prep-backup-${dateStamp}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast("Exported local preparation backup (JSON).");
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportFeedback(null);
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const result = importStateJson(text);
      setImportFeedback(result);
    } catch {
      setImportFeedback({
        ok: false,
        message: "Unable to read the selected file.",
      });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Preferences & Scope"
        title="Settings & Guest Data"
        description="Manage local preferences, export or restore backups, and review how coaching feedback and persistence work."
      />

      {/* Transparent Architecture & Persistence Scope */}
      <section className="motion-enter surface-card space-y-3 p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-[var(--accent-primary-soft)] p-2.5 text-[var(--accent-primary)]">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-[var(--ink-primary)]">
              Local Guest Mode & Coaching Scope
            </h2>
            <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
              Cadence does not require an account or collect personal
              credentials. Your target setup, preparation plan, practice drafts,
              rubric evaluations, and bookmarks are persisted locally in this
              browser&apos;s <code className="rounded bg-[var(--bg-subtle)] px-1 py-0.5 font-mono">localStorage</code>.
              Clearing browser storage will erase local progress unless you
              download a JSON backup below.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/60 p-3.5 text-xs text-[var(--ink-secondary)]">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-primary)]"
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold text-[var(--ink-primary)]">
              Active Feedback Engine: {coachingStatus.modeLabel}
            </p>
            <p className="mt-0.5 leading-relaxed">
              {coachingStatus.aiConfigured
                ? "A server-side AI provider key is configured in the environment. Responses are evaluated via the secure /api/feedback route with automatic rubric fallback."
                : "No external AI API key is configured. Responses are evaluated by our deterministic Local Rubric Engine (checking structure cues, measurable outcomes, trade-offs, and topic criteria)."}
            </p>
          </div>
        </div>
      </section>

      {/* Studio Preferences */}
      <section className="motion-enter-d1 surface-card space-y-5 p-5 sm:p-6">
        <h2 className="text-base font-semibold text-[var(--ink-primary)]">
          Studio Preferences
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="settings-name"
              className="block text-xs font-semibold text-[var(--ink-primary)]"
            >
              Display Name (Local Greeting Only)
            </label>
            <input
              id="settings-name"
              type="text"
              maxLength={40}
              value={state.setup.displayName}
              onChange={(e) =>
                updatePreferences({ displayName: e.target.value })
              }
              placeholder="Optional first name"
              className="mt-1.5 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm text-[var(--ink-primary)]"
            />
          </div>

          <div>
            <label
              htmlFor="settings-motion"
              className="block text-xs font-semibold text-[var(--ink-primary)]"
            >
              Animation & Motion
            </label>
            <select
              id="settings-motion"
              value={state.setup.reducedMotionPreference}
              onChange={(e) => {
                updatePreferences({
                  reducedMotionPreference: e.target.value as "system" | "reduce",
                });
                pushToast("Updated motion preference.");
              }}
              className="mt-1.5 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm text-[var(--ink-primary)]"
            >
              <option value="system">Follow OS / Browser Preference</option>
              <option value="reduce">Always Reduce Motion</option>
            </select>
          </div>
        </div>

        <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/50 p-3.5">
          <div>
            <span className="block text-sm font-medium text-[var(--ink-primary)]">
              Show response timer by default in Practice Studio
            </span>
            <span className="block text-xs text-[var(--ink-secondary)]">
              You can still toggle or pause the timer per question anytime.
            </span>
          </div>
          <input
            type="checkbox"
            checked={state.setup.timerDefaultEnabled}
            onChange={(e) => {
              updatePreferences({ timerDefaultEnabled: e.target.checked });
              pushToast("Saved timer preference.");
            }}
            className="h-4 w-4 rounded accent-[var(--accent-primary)]"
          />
        </label>
      </section>

      {/* Backup, Sample Preview & Reset */}
      <section className="motion-enter-d2 surface-card space-y-4 p-5 sm:p-6">
        <div>
          <h2 className="text-base font-semibold text-[var(--ink-primary)]">
            Backup & Workspace Controls
          </h2>
          <p className="mt-1 text-xs text-[var(--ink-secondary)]">
            Move your preparation history between browsers or load a labeled
            sample workspace for previewing populated charts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
          >
            <Download className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>Export Backup (JSON)</span>
          </button>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]">
            <Upload className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>Import Backup (JSON)</span>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="sr-only"
            />
          </label>

          <button
            type="button"
            onClick={loadSampleWorkspace}
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
          >
            <Sparkles className="h-4 w-4 text-[var(--accent-amber)]" aria-hidden="true" />
            <span>Load Sample Workspace</span>
          </button>

          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="ml-auto inline-flex items-center gap-2 rounded-xl border border-red-200 bg-[var(--accent-danger-soft)] px-4 py-2 text-xs font-semibold text-[var(--accent-danger)] hover:bg-red-100"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset Local Data</span>
          </button>
        </div>

        {importFeedback ? (
          <p
            role="status"
            className={`text-xs font-medium ${
              importFeedback.ok
                ? "text-[var(--accent-primary)]"
                : "text-[var(--accent-danger)]"
            }`}
          >
            {importFeedback.message}
          </p>
        ) : null}
      </section>

      <ConfirmDialog
        open={confirmReset}
        title="Reset all local preparation data?"
        description="This permanently clears your target setup, completed plan tasks, practice answers, rubric history, and saved bookmarks from this browser."
        confirmLabel="Reset Everything"
        danger
        onConfirm={() => {
          setConfirmReset(false);
          resetAllData();
        }}
        onCancel={() => setConfirmReset(false)}
      />
    </div>
  );
}
