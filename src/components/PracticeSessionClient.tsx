"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  ChevronUp,
  Clock,
  HelpCircle,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Send,
} from "lucide-react";
import { useCoach } from "@/context/CoachContext";
import { getQuestionById } from "@/data/questions";
import {
  computeDaysUntilInterview,
  getCategoryMeta,
  getRoleMeta,
  getSeniorityMeta,
} from "@/data/taxonomy";
import { evaluateResponseWithRubric } from "@/lib/rubric-engine";
import type {
  ConfidenceLevel,
  PracticeAttempt,
  QuestionItem,
  ResponseFeedback,
} from "@/types/coaching";
import { AudioSelfReview } from "@/components/AudioSelfReview";
import { FeedbackView } from "@/components/FeedbackView";

function PracticeSessionInner({
  question,
  initialDraft,
  initialTimerVisible,
}: {
  question: QuestionItem;
  initialDraft: string;
  initialTimerVisible: boolean;
}) {
  const {
    state,
    saveDraft,
    recordAttempt,
    toggleBookmark,
    addCustomPlanTask,
    pushToast,
  } = useCoach();

  const [answerText, setAnswerText] = useState(initialDraft);
  const [confidence, setConfidence] = useState<ConfidenceLevel>(3);
  const [showHint, setShowHint] = useState(false);
  const [showInstructions, setShowInstructions] = useState(true);
  const [timerVisible, setTimerVisible] = useState(initialTimerVisible);
  const [timerRunning, setTimerRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [audioInfo, setAudioInfo] = useState({
    hasAudio: false,
    durationSeconds: 0,
  });
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [latestFeedback, setLatestFeedback] = useState<ResponseFeedback | null>(
    null
  );

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Response timer interval (never blocks input; cleans up on hide/unmount)
  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  const catMeta = getCategoryMeta(question.category);
  const roleMeta = getRoleMeta(state.setup.role);
  const seniorityMeta = getSeniorityMeta(state.setup.seniority);
  const isBookmarked = state.bookmarks.some(
    (b) => b.questionId === question.id
  );
  const pastAttempts = state.attempts.filter(
    (a) => a.questionId === question.id
  );

  const wordCount = answerText.trim()
    ? answerText.trim().split(/\s+/).length
    : 0;

  const formatDuration = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
  };

  const handleAnswerChange = (val: string) => {
    setAnswerText(val);
    setErrorMsg(null);
    saveDraft(question.id, val);
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleaned = answerText.trim();
    if (cleaned.length < 20) {
      setErrorMsg(
        "Please write at least a couple of sentences (20+ characters) so the rubric can evaluate your response."
      );
      textareaRef.current?.focus();
      return;
    }

    setErrorMsg(null);
    setSubmitting(true);
    setTimerRunning(false);

    let feedback: ResponseFeedback;
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionId: question.id,
          answerText: cleaned,
          role: state.setup.role,
          seniority: state.setup.seniority,
          durationSeconds: elapsedSeconds,
        }),
      });

      if (res.ok) {
        const data = (await res.json()) as { feedback?: ResponseFeedback };
        feedback =
          data.feedback ??
          evaluateResponseWithRubric({
            question,
            answerText: cleaned,
            role: state.setup.role,
            seniority: state.setup.seniority,
            durationSeconds: elapsedSeconds,
          });
      } else {
        const errJson = (await res.json().catch(() => ({}))) as {
          error?: string;
        };
        if (res.status === 400 && errJson.error) {
          setErrorMsg(errJson.error);
          setSubmitting(false);
          return;
        }
        feedback = evaluateResponseWithRubric({
          question,
          answerText: cleaned,
          role: state.setup.role,
          seniority: state.setup.seniority,
          durationSeconds: elapsedSeconds,
        });
      }
    } catch {
      feedback = evaluateResponseWithRubric({
        question,
        answerText: cleaned,
        role: state.setup.role,
        seniority: state.setup.seniority,
        durationSeconds: elapsedSeconds,
      });
    }

    const attempt: PracticeAttempt = {
      id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      questionId: question.id,
      category: question.category,
      answerText: cleaned,
      durationSeconds: elapsedSeconds,
      confidenceRating: confidence,
      hasLocalAudioNote: audioInfo.hasAudio,
      audioDurationSeconds: audioInfo.durationSeconds,
      feedback,
      createdAt: new Date().toISOString(),
    };

    recordAttempt(attempt);
    setLatestFeedback(feedback);
    setSubmitting(false);
    pushToast("Practice response saved with rubric feedback.");
  };

  const handleRetry = () => {
    setLatestFeedback(null);
    setElapsedSeconds(0);
    setTimerRunning(false);
    textareaRef.current?.focus();
  };

  const handleAddFollowUpTask = () => {
    const totalDays = computeDaysUntilInterview(
      state.setup.timelineMode,
      state.setup.timelinePreset,
      state.setup.interviewDate
    );
    addCustomPlanTask({
      title: `Refine: ${question.title}`,
      description:
        "Re-answer focusing on tighter metrics, trade-offs, and rubric improvements.",
      dayIndex: Math.min(totalDays, 3),
      estimatedMinutes: 15,
      category: question.category,
      questionId: question.id,
    });
  };

  const overTarget = elapsedSeconds > question.recommendedSeconds;

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="motion-enter flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-medium text-[var(--ink-secondary)]">
          <Link
            href={`/practice?category=${question.category}`}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{catMeta.label}</span>
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[var(--ink-muted)]">{question.topic}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const saved = toggleBookmark(question.id);
              pushToast(
                saved
                  ? "Saved question to bookmarks."
                  : "Removed from bookmarks.",
                "info"
              );
            }}
            aria-pressed={isBookmarked}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
              isBookmarked
                ? "border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]"
                : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
            }`}
          >
            {isBookmarked ? (
              <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{isBookmarked ? "Saved" : "Save Question"}</span>
          </button>
        </div>
      </div>

      {/* Single Question Prompt Card */}
      <article className="motion-enter-d1 surface-card p-5 sm:p-7">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-[var(--accent-primary-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent-primary)]">
            {catMeta.label}
          </span>
          <span className="rounded-md bg-[var(--bg-subtle)] px-2.5 py-0.5 text-xs font-medium text-[var(--ink-secondary)]">
            {question.difficulty}
          </span>
          <span className="rounded-md bg-[var(--bg-subtle)] px-2.5 py-0.5 text-xs font-medium text-[var(--ink-secondary)]">
            Target: {formatDuration(question.recommendedSeconds)}
          </span>
          <span className="ml-auto text-xs text-[var(--ink-muted)]">
            Calibrated for {seniorityMeta.shortLabel} {roleMeta.shortLabel}
          </span>
        </div>

        <h1 className="mt-4 text-xl font-semibold tracking-tight text-[var(--ink-primary)] sm:text-2xl">
          {question.title}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[var(--ink-primary)]">
          &ldquo;{question.prompt}&rdquo;
        </p>

        {/* Instructions & Why Asked */}
        <div className="mt-5 flex flex-wrap gap-2 border-t border-[var(--border-hairline)] pt-4">
          <button
            type="button"
            onClick={() => setShowInstructions((prev) => !prev)}
            aria-expanded={showInstructions}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/70 px-3 py-1.5 text-xs font-semibold text-[var(--ink-primary)]"
          >
            <span>Practice Instructions</span>
            {showInstructions ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowHint((prev) => !prev)}
            aria-expanded={showHint}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
          >
            <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{showHint ? "Hide" : "Show"} Framework & Interviewer Intent</span>
          </button>
        </div>

        {showInstructions ? (
          <ul className="motion-fade mt-3 space-y-1.5 rounded-xl bg-[var(--bg-subtle)]/60 p-3.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
            {question.instructions.map((inst, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="tabular-nums font-semibold text-[var(--accent-primary)]">
                  {idx + 1}.
                </span>
                <span>{inst}</span>
              </li>
            ))}
          </ul>
        ) : null}

        {showHint ? (
          <div className="motion-fade mt-3 space-y-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/70 p-4 text-xs">
            <div>
              <p className="font-semibold text-[var(--ink-primary)]">
                Why Interviewers Ask This
              </p>
              <p className="mt-1 leading-relaxed text-[var(--ink-secondary)]">
                {question.whyAsked}
              </p>
            </div>
            <div>
              <p className="font-semibold text-[var(--ink-primary)]">
                Recommended Structure: {question.suggestedStructure.framework}
              </p>
              <div className="mt-1.5 grid gap-2 sm:grid-cols-2">
                {question.suggestedStructure.steps.map((s) => (
                  <div
                    key={s.label}
                    className="rounded-lg bg-[var(--bg-surface)] p-2.5"
                  >
                    <span className="font-semibold text-[var(--accent-primary)]">
                      {s.label}:{" "}
                    </span>
                    <span className="text-[var(--ink-secondary)]">
                      {s.guidance}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </article>

      {/* Response Studio Form */}
      <form
        onSubmit={handleSubmit}
        className="motion-enter-d2 surface-card space-y-5 p-5 sm:p-6"
      >
        {/* Optional Timer Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setTimerVisible((prev) => !prev)}
              className="text-xs font-semibold text-[var(--ink-secondary)] underline decoration-[var(--border-strong)] underline-offset-2 hover:text-[var(--ink-primary)]"
            >
              {timerVisible ? "Hide Response Timer" : "Show Response Timer"}
            </button>

            {timerVisible ? (
              <div className="flex items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/70 px-3 py-1.5">
                <Clock
                  className={`h-3.5 w-3.5 ${
                    overTarget
                      ? "text-[var(--accent-amber)]"
                      : "text-[var(--accent-primary)]"
                  }`}
                  aria-hidden="true"
                />
                <span
                  aria-live="off"
                  className={`tabular-nums text-xs font-semibold ${
                    overTarget
                      ? "text-[var(--accent-amber)]"
                      : "text-[var(--ink-primary)]"
                  }`}
                >
                  {formatDuration(elapsedSeconds)}
                </span>
                <span className="text-[11px] text-[var(--ink-muted)]">
                  / {formatDuration(question.recommendedSeconds)}
                </span>
                <button
                  type="button"
                  onClick={() => setTimerRunning((r) => !r)}
                  aria-label={timerRunning ? "Pause timer" : "Start timer"}
                  className="ml-1 rounded-md bg-[var(--bg-surface)] p-1 text-[var(--ink-primary)] shadow-2xs hover:bg-[var(--bg-muted)]"
                >
                  {timerRunning ? (
                    <Pause className="h-3 w-3" aria-hidden="true" />
                  ) : (
                    <Play className="h-3 w-3" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTimerRunning(false);
                    setElapsedSeconds(0);
                  }}
                  aria-label="Reset timer"
                  className="rounded-md p-1 text-[var(--ink-muted)] hover:bg-[var(--bg-muted)] hover:text-[var(--ink-primary)]"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
            ) : null}
          </div>

          <span className="tabular-nums text-xs text-[var(--ink-muted)]">
            {wordCount} {wordCount === 1 ? "word" : "words"} · ~
            {Math.round(wordCount / 2.2)}s spoken pace
          </span>
        </div>

        {/* Text Answer Area */}
        <div className="space-y-2">
          <label
            htmlFor="practice-answer-input"
            className="block text-sm font-semibold text-[var(--ink-primary)]"
          >
            Your Response
          </label>
          <textarea
            ref={textareaRef}
            id="practice-answer-input"
            rows={8}
            value={answerText}
            onChange={(e) => handleAnswerChange(e.target.value)}
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                e.preventDefault();
                void handleSubmit();
              }
            }}
            placeholder={`Write how you would answer "${question.title}"—include context, concrete actions you owned, trade-offs, and measurable results...`}
            className="w-full resize-y rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/50 p-4 text-sm leading-relaxed text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] focus:outline-none"
          />
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--ink-muted)]">
            <span>Draft autosaves locally as you type.</span>
            <span>Shortcut: Ctrl/Cmd + Enter to evaluate</span>
          </div>
          {errorMsg ? (
            <p
              role="alert"
              className="text-xs font-medium text-[var(--accent-danger)]"
            >
              {errorMsg}
            </p>
          ) : null}
        </div>

        {/* Optional Local Audio Self-Review */}
        <AudioSelfReview onAudioChange={setAudioInfo} />

        {/* Confidence Rating + Submit */}
        <div className="flex flex-col gap-4 border-t border-[var(--border-hairline)] pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-[var(--ink-primary)]">
              How confident do you feel on this answer?
            </span>
            <div
              role="radiogroup"
              aria-label="Confidence rating from 1 to 5"
              className="flex flex-wrap items-center gap-1.5"
            >
              {([1, 2, 3, 4, 5] as ConfidenceLevel[]).map((level) => (
                <button
                  key={level}
                  type="button"
                  role="radio"
                  aria-checked={confidence === level}
                  onClick={() => setConfidence(level)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                    confidence === level
                      ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white"
                      : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]"
                  }`}
                >
                  {level}/5
                </button>
              ))}
              <span className="ml-1 text-xs text-[var(--ink-muted)]">
                {confidence <= 2
                  ? "Needs structure"
                  : confidence === 3
                  ? "Getting there"
                  : confidence === 4
                  ? "Solid"
                  : "Interview ready"}
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[var(--accent-primary-hover)] disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Evaluating...</span>
              </>
            ) : (
              <>
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>Submit & Get Feedback</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Live Feedback Panel */}
      {latestFeedback ? (
        <FeedbackView
          question={question}
          feedback={latestFeedback}
          onRetry={handleRetry}
          onAddFollowUpTask={handleAddFollowUpTask}
        />
      ) : null}

      {/* Follow-up Prompts + Past Attempts */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="surface-card p-5">
          <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
            Likely Interviewer Follow-Ups
          </h2>
          <p className="mt-1 text-xs text-[var(--ink-secondary)]">
            Prepare concise 30-second answers for these probing questions.
          </p>
          <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[var(--ink-primary)]">
            {question.followUps.map((f, i) => (
              <li
                key={i}
                className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/50 px-3 py-2"
              >
                {f}
              </li>
            ))}
          </ul>
        </section>

        <section className="surface-card p-5">
          <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
            Your Attempts on This Question ({pastAttempts.length})
          </h2>
          {pastAttempts.length === 0 ? (
            <p className="mt-2 text-xs text-[var(--ink-secondary)]">
              Once you submit a response above, each revision is logged here so
              you can track score and confidence improvements.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {pastAttempts.slice(0, 4).map((att) => (
                <li
                  key={att.id}
                  className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/60 p-3 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[var(--ink-primary)]">
                      {new Date(att.createdAt).toLocaleString(undefined, {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="tabular-nums rounded bg-[var(--accent-primary-soft)] px-2 py-0.5 font-semibold text-[var(--accent-primary)]">
                        {att.feedback.overallScore}%
                      </span>
                      <span className="tabular-nums rounded bg-[var(--bg-subtle)] px-2 py-0.5 font-medium text-[var(--ink-secondary)]">
                        Confidence {att.confidenceRating}/5
                      </span>
                    </div>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-[var(--ink-secondary)]">
                    {att.answerText}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

export function PracticeSessionClient({ questionId }: { questionId: string }) {
  const question = getQuestionById(questionId);
  const { state, hydrated } = useCoach();

  if (!question) {
    return (
      <div className="surface-card mx-auto max-w-xl p-8 text-center">
        <h1 className="text-lg font-semibold text-[var(--ink-primary)]">
          Question not found
        </h1>
        <p className="mt-2 text-sm text-[var(--ink-secondary)]">
          The requested question ID could not be located in the curated bank.
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <Link
            href="/practice"
            className="rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-sm font-semibold text-white"
          >
            Back to Practice Hub
          </Link>
          <Link
            href="/questions"
            className="rounded-xl border border-[var(--border-hairline)] px-4 py-2 text-sm font-medium text-[var(--ink-primary)]"
          >
            Browse Question Bank
          </Link>
        </div>
      </div>
    );
  }

  return (
    <PracticeSessionInner
      key={`${question.id}-${hydrated ? "ready" : "ssr"}`}
      question={question}
      initialDraft={state.drafts[question.id] ?? ""}
      initialTimerVisible={state.setup.timerDefaultEnabled}
    />
  );
}
