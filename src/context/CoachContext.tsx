"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import type {
  AppState,
  CategoryId,
  MockInterviewSession,
  PlanTask,
  PracticeAttempt,
  UserSetup,
} from "@/types/coaching";
import {
  createInitialAppState,
  createSampleWorkspaceState,
  loadAppStateFromStorage,
  saveAppStateToStorage,
  validateAppState,
} from "@/lib/storage";
import { generatePreparationPlan } from "@/lib/plan-generator";
import { computeReadinessSummary, type ReadinessSummary } from "@/lib/analytics";

export interface ToastItem {
  id: string;
  title: string;
  tone: "success" | "info" | "error";
}

export interface CoachingStatusInfo {
  aiConfigured: boolean;
  provider: string | null;
  modeLabel: string;
}

interface CoachContextValue {
  state: AppState;
  hydrated: boolean;
  readiness: ReadinessSummary;
  coachingStatus: CoachingStatusInfo;
  toasts: ToastItem[];
  dismissToast: (id: string) => void;
  pushToast: (title: string, tone?: ToastItem["tone"]) => void;
  updateSetup: (nextSetup: UserSetup, regeneratePlan?: boolean) => void;
  updatePreferences: (partial: Partial<UserSetup>) => void;
  regeneratePlan: () => void;
  togglePlanTask: (taskId: string) => void;
  addCustomPlanTask: (input: {
    title: string;
    description: string;
    dayIndex: number;
    estimatedMinutes: number;
    category?: CategoryId;
    questionId?: string;
  }) => void;
  removePlanTask: (taskId: string) => void;
  saveDraft: (questionId: string, text: string) => void;
  recordAttempt: (attempt: PracticeAttempt) => void;
  recordMockSession: (session: MockInterviewSession) => void;
  toggleBookmark: (questionId: string, note?: string) => boolean;
  updateBookmarkNote: (questionId: string, note: string) => void;
  loadSampleWorkspace: () => void;
  importStateJson: (jsonText: string) => { ok: boolean; message: string };
  resetAllData: () => void;
}

const SERVER_SNAPSHOT: AppState = createInitialAppState();
let clientSnapshot: AppState | null = null;
const listeners = new Set<() => void>();

function getClientSnapshot(): AppState {
  if (clientSnapshot === null) {
    clientSnapshot = loadAppStateFromStorage() ?? SERVER_SNAPSHOT;
  }
  return clientSnapshot;
}

function getServerSnapshot(): AppState {
  return SERVER_SNAPSHOT;
}

function updateStore(updater: (prev: AppState) => AppState): AppState {
  const next = updater(getClientSnapshot());
  clientSnapshot = next;
  saveAppStateToStorage(next);
  listeners.forEach((l) => l());
  return next;
}

function subscribeStore(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === "cadence_prep_state_v1") {
      clientSnapshot = loadAppStateFromStorage() ?? SERVER_SNAPSHOT;
      listener();
    }
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", onStorage);
  }
  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage);
    }
  };
}

const subscribeNoop = () => () => {};

const CoachContext = createContext<CoachContextValue | null>(null);

export function CoachProvider({ children }: { children: React.ReactNode }) {
  const state = useSyncExternalStore(
    subscribeStore,
    getClientSnapshot,
    getServerSnapshot
  );
  const hydrated = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );

  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [coachingStatus, setCoachingStatus] = useState<CoachingStatusInfo>({
    aiConfigured: false,
    provider: null,
    modeLabel: "Automated Local Rubric Engine",
  });

  const pushToast = useCallback(
    (title: string, tone: ToastItem["tone"] = "success") => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { id, title, tone }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Query server coaching mode lazily after initial render so first paint stays fast
  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      fetch("/api/coaching-status")
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (!active || !data || typeof data.aiConfigured !== "boolean") return;
          setCoachingStatus({
            aiConfigured: data.aiConfigured,
            provider: data.provider ?? null,
            modeLabel: data.modeLabel ?? "Automated Local Rubric Engine",
          });
        })
        .catch(() => {
          // Keep local rubric engine label cleanly
        });
    }, 800);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, []);

  // Apply reduced-motion user preference attribute to root document
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.dataset.reduceMotion =
      state.setup.reducedMotionPreference === "reduce" ? "true" : "false";
  }, [state.setup.reducedMotionPreference]);

  const updateSetup = useCallback(
    (nextSetup: UserSetup, shouldRegeneratePlan = true) => {
      const timestamped: UserSetup = {
        ...nextSetup,
        configured: true,
        updatedAt: new Date().toISOString(),
      };
      updateStore((prev) => ({
        ...prev,
        setup: timestamped,
        plan: shouldRegeneratePlan
          ? generatePreparationPlan(timestamped)
          : prev.plan,
        isSampleData: false,
      }));
    },
    []
  );

  const updatePreferences = useCallback((partial: Partial<UserSetup>) => {
    updateStore((prev) => ({
      ...prev,
      setup: {
        ...prev.setup,
        ...partial,
        updatedAt: new Date().toISOString(),
      },
    }));
  }, []);

  const regeneratePlan = useCallback(() => {
    updateStore((prev) => {
      const customTasks = prev.plan.filter((t) => t.custom);
      const freshPlan = generatePreparationPlan(prev.setup);
      return {
        ...prev,
        plan: [...freshPlan, ...customTasks].sort(
          (a, b) => a.dayIndex - b.dayIndex
        ),
      };
    });
    pushToast("Preparation plan updated for your current target setup.");
  }, [pushToast]);

  const togglePlanTask = useCallback((taskId: string) => {
    updateStore((prev) => ({
      ...prev,
      plan: prev.plan.map((task) =>
        task.id === taskId
          ? {
              ...task,
              completed: !task.completed,
              completedAt: !task.completed
                ? new Date().toISOString()
                : undefined,
            }
          : task
      ),
    }));
  }, []);

  const addCustomPlanTask = useCallback(
    (input: {
      title: string;
      description: string;
      dayIndex: number;
      estimatedMinutes: number;
      category?: CategoryId;
      questionId?: string;
    }) => {
      const newTask: PlanTask = {
        id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        dayIndex: Math.max(1, input.dayIndex),
        phase: "Custom Study Task",
        title: input.title.trim(),
        description: input.description.trim(),
        category: input.category,
        questionId: input.questionId,
        estimatedMinutes: input.estimatedMinutes,
        completed: false,
        custom: true,
      };
      updateStore((prev) => ({
        ...prev,
        plan: [...prev.plan, newTask].sort((a, b) => a.dayIndex - b.dayIndex),
      }));
      pushToast("Added task to your preparation plan.");
    },
    [pushToast]
  );

  const removePlanTask = useCallback((taskId: string) => {
    updateStore((prev) => ({
      ...prev,
      plan: prev.plan.filter((t) => t.id !== taskId),
    }));
  }, []);

  const saveDraft = useCallback((questionId: string, text: string) => {
    updateStore((prev) => {
      if (prev.drafts[questionId] === text) return prev;
      return {
        ...prev,
        drafts: {
          ...prev.drafts,
          [questionId]: text,
        },
      };
    });
  }, []);

  const recordAttempt = useCallback((attempt: PracticeAttempt) => {
    updateStore((prev) => {
      const nextDrafts = { ...prev.drafts };
      delete nextDrafts[attempt.questionId];
      return {
        ...prev,
        attempts: [attempt, ...prev.attempts],
        drafts: nextDrafts,
      };
    });
  }, []);

  const recordMockSession = useCallback((session: MockInterviewSession) => {
    updateStore((prev) => ({
      ...prev,
      mockSessions: [session, ...prev.mockSessions],
    }));
  }, []);

  const toggleBookmark = useCallback((questionId: string, note = "") => {
    let nowSaved = false;
    updateStore((prev) => {
      const exists = prev.bookmarks.some((b) => b.questionId === questionId);
      if (exists) {
        nowSaved = false;
        return {
          ...prev,
          bookmarks: prev.bookmarks.filter((b) => b.questionId !== questionId),
        };
      }
      nowSaved = true;
      return {
        ...prev,
        bookmarks: [
          {
            questionId,
            savedAt: new Date().toISOString(),
            note,
          },
          ...prev.bookmarks,
        ],
      };
    });
    return nowSaved;
  }, []);

  const updateBookmarkNote = useCallback((questionId: string, note: string) => {
    updateStore((prev) => ({
      ...prev,
      bookmarks: prev.bookmarks.map((b) =>
        b.questionId === questionId ? { ...b, note } : b
      ),
    }));
  }, []);

  const loadSampleWorkspace = useCallback(() => {
    const sample = createSampleWorkspaceState();
    updateStore(() => sample);
    pushToast("Loaded sample Senior SWE workspace for preview.", "info");
  }, [pushToast]);

  const importStateJson = useCallback(
    (jsonText: string): { ok: boolean; message: string } => {
      try {
        const parsed = JSON.parse(jsonText);
        const validated = validateAppState(parsed);
        if (!validated) {
          return {
            ok: false,
            message:
              "This file does not match the Cadence backup format (version 1).",
          };
        }
        updateStore(() => validated);
        pushToast("Workspace backup imported successfully.");
        return { ok: true, message: "Backup imported." };
      } catch {
        return { ok: false, message: "Could not parse JSON backup file." };
      }
    },
    [pushToast]
  );

  const resetAllData = useCallback(() => {
    const fresh = createInitialAppState();
    updateStore(() => fresh);
    pushToast("All local preparation data has been cleared.", "info");
  }, [pushToast]);

  const readiness = useMemo(() => computeReadinessSummary(state), [state]);

  const value = useMemo<CoachContextValue>(
    () => ({
      state,
      hydrated,
      readiness,
      coachingStatus,
      toasts,
      dismissToast,
      pushToast,
      updateSetup,
      updatePreferences,
      regeneratePlan,
      togglePlanTask,
      addCustomPlanTask,
      removePlanTask,
      saveDraft,
      recordAttempt,
      recordMockSession,
      toggleBookmark,
      updateBookmarkNote,
      loadSampleWorkspace,
      importStateJson,
      resetAllData,
    }),
    [
      state,
      hydrated,
      readiness,
      coachingStatus,
      toasts,
      dismissToast,
      pushToast,
      updateSetup,
      updatePreferences,
      regeneratePlan,
      togglePlanTask,
      addCustomPlanTask,
      removePlanTask,
      saveDraft,
      recordAttempt,
      recordMockSession,
      toggleBookmark,
      updateBookmarkNote,
      loadSampleWorkspace,
      importStateJson,
      resetAllData,
    ]
  );

  return (
    <CoachContext.Provider value={value}>{children}</CoachContext.Provider>
  );
}

export function useCoach() {
  const ctx = useContext(CoachContext);
  if (!ctx) {
    throw new Error("useCoach must be used inside CoachProvider");
  }
  return ctx;
}
