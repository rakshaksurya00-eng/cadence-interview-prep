"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  AlertTriangle,
  Camera,
  CameraOff,
  CheckCircle2,
  Clock,
  Eye,
  Lock,
  Maximize2,
  Mic,
  MicOff,
  Play,
  RotateCcw,
  Send,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useCoach } from "@/context/CoachContext";
import { buildProfessionalMockRounds } from "@/data/mock-rounds";
import {
  getCategoryMeta,
  getRoleMeta,
  getSeniorityMeta,
  ROLES,
  SENIORITIES,
} from "@/data/taxonomy";
import { evaluateResponseWithRubric } from "@/lib/rubric-engine";
import { VisionProctorEngine } from "@/lib/vision-proctor";
import type {
  MockInterviewSession,
  MockInterviewTurn,
  RoleId,
  SeniorityId,
} from "@/types/coaching";
import type {
  AvatarState,
  FaceTargetPoint,
} from "@/components/InterviewStage3D";
import { PageHeader, ProgressBar } from "@/components/MotionPrimitives";

const InterviewStage3D = dynamic(
  () => import("@/components/InterviewStage3D"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[290px] w-full items-center justify-center rounded-2xl border border-[#1e2d3d] bg-[#0b121b] text-xs font-medium text-slate-300 sm:h-[340px]">
        Initializing 3D Cartoon Interviewer...
      </div>
    ),
  }
);

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

const FILLER_REGEX =
  /\b(um+|uh+|like|basically|actually|literally|sort of|kind of|you know)\b/gi;

function analyzeLiveTelemetry(text: string, seconds: number) {
  const cleaned = text.trim();
  const words = cleaned ? cleaned.split(/\s+/).length : 0;
  const wpm =
    seconds >= 5 && words > 0 ? Math.round((words / seconds) * 60) : 0;
  const fillerMatches = cleaned.match(FILLER_REGEX);
  const fillerCount = fillerMatches ? fillerMatches.length : 0;
  const lower = cleaned.toLowerCase();

  const signals = {
    context: /\b(when|situation|team|previously|currently|problem|goal)\b/.test(
      lower
    ),
    action: /\b(i led|i built|i designed|i proposed|i aligned|i implemented|i analyzed|i decided)\b/.test(
      lower
    ),
    metric:
      /\b\d+(\.\d+)?\s*(%|percent|ms|seconds|minutes|hours|days|weeks|x|k|m|users|customers|rps)\b/.test(
        lower
      ),
    outcome: /\b(result|outcome|impact|reduced|improved|increased|learned|shipped)\b/.test(
      lower
    ),
  };

  return { words, wpm, fillerCount, signals };
}

type SessionPhase = "briefing" | "active" | "failed" | "debrief";

export function MockInterviewStudio() {
  const { state, coachingStatus, updatePreferences, recordMockSession, pushToast } =
    useCoach();
  const { setup } = state;

  const [selectedRole, setSelectedRole] = useState<RoleId>(setup.role);
  const [selectedSeniority, setSelectedSeniority] = useState<SeniorityId>(
    setup.seniority
  );

  const roleMeta = getRoleMeta(selectedRole);
  const seniorityMeta = getSeniorityMeta(selectedSeniority);

  const rounds = useMemo(
    () => buildProfessionalMockRounds(selectedRole, selectedSeniority),
    [selectedRole, selectedSeniority]
  );

  const [phase, setPhase] = useState<SessionPhase>("briefing");
  const [roundIndex, setRoundIndex] = useState(0);
  const [subStage, setSubStage] = useState<"main" | "followup">("main");
  const [activeFollowUp, setActiveFollowUp] = useState("");
  const [lastReaction, setLastReaction] = useState("");
  const [answerText, setAnswerText] = useState("");
  const [turns, setTurns] = useState<MockInterviewTurn[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [pasteNotice, setPasteNotice] = useState<string | null>(null);

  // Voice / Audio / Camera / Vision Proctoring State
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [dictating, setDictating] = useState(false);
  const [speechSupported] = useState(() => getSpeechRecognitionCtor() !== null);
  const [cameraEnabled, setCameraEnabled] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  // Real-time Face Tracking, Eye Warnings (3 max -> 4th fails), Device Detection
  const [visionStatus, setVisionStatus] = useState<
    "idle" | "loading" | "ready" | "unavailable"
  >("idle");
  const [faceTarget, setFaceTarget] = useState<FaceTargetPoint | null>(null);
  const [gazeLabel, setGazeLabel] = useState("Camera Off");
  const [eyeWarnings, setEyeWarnings] = useState(0);
  const [eyeWarningBanner, setEyeWarningBanner] = useState<string | null>(null);
  const [deviceBanner, setDeviceBanner] = useState<string | null>(null);

  // Timing & Completion
  const [totalSeconds, setTotalSeconds] = useState(0);
  const [turnSeconds, setTurnSeconds] = useState(0);
  const [completedSession, setCompletedSession] =
    useState<MockInterviewSession | null>(null);
  const [engineUsed, setEngineUsed] = useState<{
    source: "ai-server" | "local-adaptive";
    label: string;
  }>({
    source: coachingStatus.aiConfigured ? "ai-server" : "local-adaptive",
    label: coachingStatus.aiConfigured
      ? "AI-Assisted Mock Interview (Server)"
      : "Offline Adaptive Simulation (Local Rubric)",
  });

  const videoRef = useRef<HTMLVideoElement>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);
  const visionEngineRef = useRef<VisionProctorEngine | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const proctorArmedAtRef = useRef<number>(0);
  const enteredFullscreenRef = useRef(false);
  const phaseRef = useRef<SessionPhase>(phase);
  const turnsRef = useRef<MockInterviewTurn[]>(turns);
  const totalSecondsRef = useRef(totalSeconds);

  // Dwell & cooldown refs for gaze and device detection
  const offScreenSinceRef = useRef<number | null>(null);
  const lastWarningAtRef = useRef<number>(0);
  const eyeWarningsRef = useRef<number>(0);
  const deviceHitStreakRef = useRef<number>(0);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    turnsRef.current = turns;
  }, [turns]);

  useEffect(() => {
    totalSecondsRef.current = totalSeconds;
  }, [totalSeconds]);

  const currentRound = rounds[roundIndex] ?? rounds[0];
  const currentQuestion = currentRound?.question;
  const activePromptText =
    subStage === "followup" && activeFollowUp
      ? activeFollowUp
      : currentQuestion?.prompt ?? "";

  const stopSpeech = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  const stopDictation = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
      recognitionRef.current = null;
    }
    setDictating(false);
  }, []);

  const stopCamera = useCallback(() => {
    if (cameraStreamRef.current) {
      cameraStreamRef.current.getTracks().forEach((t) => t.stop());
      cameraStreamRef.current = null;
    }
    setCameraEnabled(false);
    setFaceTarget(null);
    setGazeLabel("Camera Off");
  }, []);

  const exitFullscreenSafe = useCallback(() => {
    if (typeof document !== "undefined" && document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    enteredFullscreenRef.current = false;
  }, []);

  useEffect(() => {
    return () => {
      stopSpeech();
      stopDictation();
      stopCamera();
      exitFullscreenSafe();
      visionEngineRef.current?.dispose();
      visionEngineRef.current = null;
    };
  }, [stopSpeech, stopDictation, stopCamera, exitFullscreenSafe]);

  useEffect(() => {
    if (cameraEnabled && videoRef.current && cameraStreamRef.current) {
      videoRef.current.srcObject = cameraStreamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [cameraEnabled, phase]);

  const speakPrompt = useCallback(
    (text: string) => {
      if (
        !voiceEnabled ||
        typeof window === "undefined" ||
        !("speechSynthesis" in window)
      ) {
        return;
      }
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.98;
      utterance.pitch = 1.02;
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    },
    [voiceEnabled]
  );

  // Trigger immediate integrity failure
  const triggerIntegrityFailure = useCallback(
    (reason: string) => {
      if (phaseRef.current !== "active") return;
      phaseRef.current = "failed";
      setPhase("failed");
      stopSpeech();
      stopDictation();
      exitFullscreenSafe();

      const failedSession: MockInterviewSession = {
        id: `mock-${Date.now()}`,
        role: selectedRole,
        seniority: selectedSeniority,
        industry: setup.industry,
        interviewFormat: setup.interviewFormat,
        status: "failed-integrity",
        integrityStatus: "violated",
        violationReason: reason,
        violationTimestamp: new Date().toISOString(),
        engineSource: engineUsed.source,
        engineLabel: engineUsed.label,
        overallScore: 0,
        turns: turnsRef.current,
        summaryStrengths: [],
        summaryImprovements: [
          `Session terminated for integrity violation: ${reason}. Keep eyes centered on the screen, avoid external devices, and stay in the interview tab.`,
        ],
        durationSeconds: totalSecondsRef.current,
        createdAt: new Date().toISOString(),
      };

      setCompletedSession(failedSession);
      recordMockSession(failedSession);
      pushToast("Interview Failed: Proctoring violation detected.", "error");
    },
    [
      stopSpeech,
      stopDictation,
      exitFullscreenSafe,
      selectedRole,
      selectedSeniority,
      setup.industry,
      setup.interviewFormat,
      engineUsed.source,
      engineUsed.label,
      recordMockSession,
      pushToast,
    ]
  );

  // Load MediaPipe Vision engine when camera is enabled
  useEffect(() => {
    if (!cameraEnabled) return;
    if (visionEngineRef.current) {
      setVisionStatus("ready");
      return;
    }

    let cancelled = false;
    setVisionStatus("loading");
    const engine = new VisionProctorEngine();
    engine
      .init()
      .then(() => {
        if (cancelled) {
          engine.dispose();
          return;
        }
        visionEngineRef.current = engine;
        setVisionStatus("ready");
      })
      .catch(() => {
        if (!cancelled) {
          setVisionStatus("unavailable");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [cameraEnabled]);

  // Continuous Face Tracking + 3-Warning Eye Gaze + Device Detection Loop
  useEffect(() => {
    if (!cameraEnabled || visionStatus !== "ready") return;

    const interval = setInterval(() => {
      const video = videoRef.current;
      const engine = visionEngineRef.current;
      if (!video || !engine || video.readyState < 2) return;

      const now = performance.now();
      const result = engine.analyzeFrame(video, now);

      setFaceTarget(result.faceTarget);
      setGazeLabel(result.gazeLabel);

      // Only enforce strikes & device lockout during active interview (after grace window)
      if (phaseRef.current !== "active" || Date.now() < proctorArmedAtRef.current) {
        return;
      }

      // 1. Unauthorized Device / Second Person Detection
      const deviceHit = result.detectedDevices[0];
      const extraPerson = result.personCount > 1;
      if (deviceHit || extraPerson) {
        deviceHitStreakRef.current += 1;
        const msg = extraPerson
          ? `Multiple people detected in camera view (${result.personCount})`
          : `Unauthorized device detected: ${deviceHit.label} (${deviceHit.score}%)`;
        setDeviceBanner(msg);

        if (deviceHitStreakRef.current >= 2) {
          triggerIntegrityFailure(msg);
          return;
        }
      } else {
        deviceHitStreakRef.current = 0;
        setDeviceBanner(null);
      }

      // 2. Eye / Gaze Off-Screen Detection (3 Warnings -> 4th Fails)
      if (result.gazeOffScreen) {
        if (offScreenSinceRef.current === null) {
          offScreenSinceRef.current = Date.now();
        } else if (
          Date.now() - offScreenSinceRef.current >= 1300 &&
          Date.now() - lastWarningAtRef.current >= 3500
        ) {
          lastWarningAtRef.current = Date.now();
          offScreenSinceRef.current = null;
          const nextCount = eyeWarningsRef.current + 1;
          eyeWarningsRef.current = nextCount;
          setEyeWarnings(nextCount);

          if (nextCount <= 3) {
            const warnMsg =
              nextCount === 3
                ? `Warning 3 of 3 (FINAL WARNING): ${result.gazeLabel}. One more gaze violation will fail the interview.`
                : `Warning ${nextCount} of 3: ${result.gazeLabel}. Keep your eyes on the interview screen.`;
            setEyeWarningBanner(warnMsg);
            pushToast(warnMsg, "error");
          } else {
            triggerIntegrityFailure(
              `Repeated eye/gaze off-screen violation (${result.gazeLabel}) after 3 warnings`
            );
          }
        }
      } else {
        offScreenSinceRef.current = null;
      }
    }, 140);

    return () => clearInterval(interval);
  }, [cameraEnabled, visionStatus, triggerIntegrityFailure, pushToast]);

  // Tab-Switch / Window-Blur / Fullscreen Exit Proctoring
  useEffect(() => {
    if (phase !== "active") return;

    const handleVisibilityChange = () => {
      if (Date.now() < proctorArmedAtRef.current) return;
      if (document.hidden) {
        triggerIntegrityFailure(
          "Browser tab switched or window hidden during active interview"
        );
      }
    };

    let blurTimeout: ReturnType<typeof setTimeout> | null = null;
    const handleWindowBlur = () => {
      if (Date.now() < proctorArmedAtRef.current) return;
      blurTimeout = setTimeout(() => {
        if (phaseRef.current === "active" && !document.hasFocus()) {
          triggerIntegrityFailure(
            "Window focus lost — switched outside the proctored interview tab"
          );
        }
      }, 150);
    };

    const handleFullscreenChange = () => {
      if (Date.now() < proctorArmedAtRef.current) return;
      if (enteredFullscreenRef.current && !document.fullscreenElement) {
        triggerIntegrityFailure(
          "Exited fullscreen mode before completing the mock interview"
        );
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleWindowBlur);
    document.addEventListener("fullscreenchange", handleFullscreenChange);

    return () => {
      if (blurTimeout) clearTimeout(blurTimeout);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleWindowBlur);
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, [phase, triggerIntegrityFailure]);

  // Active Timers
  useEffect(() => {
    if (phase !== "active") return;
    const id = setInterval(() => {
      setTotalSeconds((s) => s + 1);
      setTurnSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [phase]);

  const enableCameraStream = async (): Promise<boolean> => {
    setCameraError(null);
    if (typeof window !== "undefined" && !window.isSecureContext) {
      const port = window.location.port ? `:${window.location.port}` : "";
      setCameraError(
        `Camera & face/device proctoring require http://localhost${port}/mock (or HTTPS). Browsers disable camera access on plain HTTP IP URLs like ${window.location.host}.`
      );
      return false;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("Camera preview is not supported in this browser.");
      return false;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      cameraStreamRef.current = stream;
      setCameraEnabled(true);
      return true;
    } catch {
      setCameraError(
        "Camera permission declined or no webcam found. Tab-focus proctoring remains active."
      );
      return false;
    }
  };

  const toggleCamera = async () => {
    if (cameraEnabled) {
      stopCamera();
      return;
    }
    await enableCameraStream();
  };

  const toggleDictation = () => {
    if (dictating) {
      stopDictation();
      return;
    }
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) return;
    stopSpeech();

    const recognition = new Ctor();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = "en-US";
    recognition.onresult = (event) => {
      let added = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          added += `${event.results[i][0].transcript} `;
        }
      }
      if (added.trim()) {
        setAnswerText((prev) =>
          prev.trim() ? `${prev.trim()} ${added.trim()}` : added.trim()
        );
      }
    };
    recognition.onerror = () => setDictating(false);
    recognition.onend = () => setDictating(false);
    recognitionRef.current = recognition;
    recognition.start();
    setDictating(true);
  };

  const startMockInterview = async () => {
    setErrorMsg(null);
    setPasteNotice(null);
    setEyeWarningBanner(null);
    setDeviceBanner(null);
    setTurns([]);
    setRoundIndex(0);
    setSubStage("main");
    setActiveFollowUp("");
    setLastReaction("");
    setAnswerText("");
    setTotalSeconds(0);
    setTurnSeconds(0);
    setCompletedSession(null);

    eyeWarningsRef.current = 0;
    setEyeWarnings(0);
    offScreenSinceRef.current = null;
    lastWarningAtRef.current = 0;
    deviceHitStreakRef.current = 0;

    // Persist chosen role & seniority to user preferences cleanly
    if (selectedRole !== setup.role || selectedSeniority !== setup.seniority) {
      updatePreferences({ role: selectedRole, seniority: selectedSeniority });
    }

    // Attempt camera enable automatically on secure origin if not already on
    if (!cameraEnabled && typeof window !== "undefined" && window.isSecureContext) {
      await enableCameraStream();
    }

    // Grace period while fullscreen & camera permissions settle
    proctorArmedAtRef.current = Date.now() + 1400;

    if (document.documentElement.requestFullscreen) {
      try {
        await document.documentElement.requestFullscreen();
        enteredFullscreenRef.current = true;
      } catch {
        enteredFullscreenRef.current = false;
      }
    }

    setPhase("active");
    if (rounds[0]?.question) {
      speakPrompt(
        `Welcome to ${rounds[0].roundTitle}. I am ${rounds[0].interviewerName}. ${rounds[0].question.prompt}`
      );
    }
  };

  const finishInterviewCleanly = (
    finalTurns: MockInterviewTurn[],
    engine: { source: "ai-server" | "local-adaptive"; label: string }
  ) => {
    stopSpeech();
    stopDictation();
    exitFullscreenSafe();

    const avgScore =
      finalTurns.length > 0
        ? Math.round(
            finalTurns.reduce((s, t) => s + t.score, 0) / finalTurns.length
          )
        : 0;

    const avgWpm =
      finalTurns.length > 0
        ? Math.round(
            finalTurns.reduce((s, t) => s + t.wpm, 0) / finalTurns.length
          )
        : 0;

    const totalFillers = finalTurns.reduce((s, t) => s + t.fillerCount, 0);

    const strengths: string[] = [];
    const improvements: string[] = [];

    if (avgScore >= 72) {
      strengths.push(
        `Strong structured clarity across ${finalTurns.length} interview turns (${avgScore}% average rubric score).`
      );
    }
    if (totalFillers <= 2) {
      strengths.push("Minimal filler-word usage across your responses.");
    } else {
      improvements.push(
        `Detected ${totalFillers} filler phrases ("um", "like", "basically") — pause silently for a beat instead.`
      );
    }
    if (avgWpm > 170) {
      improvements.push(
        `Average delivery pace was brisk (${avgWpm} WPM). Slow down slightly on trade-offs and metrics.`
      );
    } else if (avgWpm > 0) {
      strengths.push(`Balanced delivery pace (~${avgWpm} WPM).`);
    }
    if (eyeWarningsRef.current > 0) {
      improvements.push(
        `Received ${eyeWarningsRef.current}/3 gaze off-screen warnings — practice maintaining steady eye contact with the camera.`
      );
    } else if (cameraEnabled) {
      strengths.push("Maintained steady on-screen eye contact with zero gaze warnings.");
    }
    if (avgScore < 72) {
      improvements.push(
        "Anchor every answer with a baseline metric, the explicit trade-off you rejected, and a concrete outcome."
      );
    }
    if (strengths.length === 0) {
      strengths.push(
        "Completed all professional interview rounds without failing integrity checks."
      );
    }
    if (improvements.length === 0) {
      improvements.push(
        "Continue drilling Advanced difficulty scenarios to sharpen edge-case depth."
      );
    }

    const session: MockInterviewSession = {
      id: `mock-${Date.now()}`,
      role: selectedRole,
      seniority: selectedSeniority,
      industry: setup.industry,
      interviewFormat: setup.interviewFormat,
      status: avgScore >= 70 ? "passed" : "needs-prep",
      integrityStatus: "clean",
      engineSource: engine.source,
      engineLabel: engine.label,
      overallScore: avgScore,
      turns: finalTurns,
      summaryStrengths: strengths,
      summaryImprovements: improvements,
      durationSeconds: totalSeconds,
      createdAt: new Date().toISOString(),
    };

    setCompletedSession(session);
    recordMockSession(session);
    setPhase("debrief");
    pushToast("All interview rounds complete! Debrief scorecard saved.");
  };

  const handleSubmitTurn = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (phase !== "active" || !currentQuestion) return;

    const cleaned = answerText.trim();
    if (cleaned.length < 15) {
      setErrorMsg("Please speak or write at least 15 characters to answer.");
      return;
    }

    setErrorMsg(null);
    stopSpeech();
    stopDictation();
    setSubmitting(true);

    const telemetry = analyzeLiveTelemetry(cleaned, Math.max(turnSeconds, 5));
    const nextRound = rounds[roundIndex + 1];

    let score = 68;
    let reaction = "Thank you for walking through that.";
    let followUpQuestion = currentQuestion.followUps[0] ?? "";
    let usedEngine = engineUsed;

    try {
      const res = await fetch("/api/mock-interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionId: currentQuestion.id,
          answerText: cleaned,
          role: selectedRole,
          seniority: selectedSeniority,
          durationSeconds: turnSeconds,
          nextQuestionId: nextRound?.question.id,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          engineSource: "ai-server" | "local-adaptive";
          engineLabel: string;
          score: number;
          reaction: string;
          followUpQuestion: string;
        };
        score = data.score;
        reaction = data.reaction;
        followUpQuestion = data.followUpQuestion;
        usedEngine = {
          source: data.engineSource,
          label: data.engineLabel,
        };
        setEngineUsed(usedEngine);
      } else {
        const local = evaluateResponseWithRubric({
          question: currentQuestion,
          answerText: cleaned,
          role: selectedRole,
          seniority: selectedSeniority,
          durationSeconds: turnSeconds,
        });
        score = local.overallScore;
        reaction = local.strengths[0] ?? reaction;
      }
    } catch {
      const local = evaluateResponseWithRubric({
        question: currentQuestion,
        answerText: cleaned,
        role: selectedRole,
        seniority: selectedSeniority,
        durationSeconds: turnSeconds,
      });
      score = local.overallScore;
      reaction = local.strengths[0] ?? reaction;
    }

    const turnRecord: MockInterviewTurn = {
      questionId: currentQuestion.id,
      questionTitle:
        subStage === "followup"
          ? `${currentRound.roundTitle}: Follow-Up`
          : `${currentRound.roundTitle}: ${currentQuestion.title}`,
      interviewerPrompt: activePromptText,
      candidateAnswer: cleaned,
      interviewerReaction: reaction,
      score,
      durationSeconds: turnSeconds,
      wpm: telemetry.wpm,
      fillerCount: telemetry.fillerCount,
    };

    const nextTurns = [...turns, turnRecord];
    setTurns(nextTurns);
    setAnswerText("");
    setTurnSeconds(0);
    setSubmitting(false);

    if (subStage === "main" && followUpQuestion) {
      setSubStage("followup");
      setActiveFollowUp(followUpQuestion);
      setLastReaction(reaction);
      speakPrompt(`${reaction} Follow-up question: ${followUpQuestion}`);
      return;
    }

    if (roundIndex + 1 < rounds.length) {
      const upcoming = rounds[roundIndex + 1];
      setRoundIndex(roundIndex + 1);
      setSubStage("main");
      setActiveFollowUp("");
      setLastReaction(reaction);
      speakPrompt(
        `${reaction} Moving to ${upcoming.roundTitle} with ${upcoming.interviewerName}. ${upcoming.question.prompt}`
      );
    } else {
      finishInterviewCleanly(nextTurns, usedEngine);
    }
  };

  const liveTelemetry = analyzeLiveTelemetry(
    answerText,
    Math.max(turnSeconds, 1)
  );

  const avatarState: AvatarState =
    phase === "failed"
      ? "failed"
      : submitting
      ? "evaluating"
      : isSpeaking
      ? "speaking"
      : phase === "active"
      ? "listening"
      : "idle";

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={`${seniorityMeta.shortLabel} ${roleMeta.label} · 4-Round Professional Panel`}
        title="3D Proctored AI Mock Interview"
        description="Face a continuous face-tracking 3D cartoon interviewer across structured professional rounds, with gaze warnings (3 max), device detection, and tab-lock enforcement."
        actions={
          phase === "active" ? (
            <span className="inline-flex items-center gap-2 rounded-xl border border-emerald-300 bg-[var(--accent-primary-soft)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-primary)]">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Proctored Lock Active</span>
            </span>
          ) : null
        }
      />

      {/* 3D Cartoon Character Stage + Live Camera Feed & Vision Status */}
      <div className="relative">
        <InterviewStage3D
          avatarState={avatarState}
          interviewerLabel={
            phase === "active" && currentRound
              ? currentRound.interviewerName
              : `${roleMeta.shortLabel} Panel Interviewer`
          }
          interviewerSubtitle={
            phase === "active" && currentRound
              ? currentRound.interviewerTitle
              : `${rounds.length} Professional Rounds`
          }
          faceTarget={faceTarget}
          eyeWarningCount={eyeWarnings}
        />

        {cameraEnabled ? (
          <div className="absolute bottom-3 right-3 overflow-hidden rounded-xl border border-white/25 bg-black shadow-lg">
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className="h-24 w-32 -scale-x-100 object-cover sm:h-28 sm:w-40"
            />
            <div className="flex items-center justify-between bg-slate-950/90 px-2 py-0.5 text-[10px] font-medium">
              <span
                className={
                  gazeLabel === "Centered"
                    ? "text-emerald-300"
                    : "text-amber-300"
                }
              >
                {visionStatus === "loading" ? "Loading Vision..." : gazeLabel}
              </span>
            </div>
          </div>
        ) : null}
      </div>

      {/* PHASE 1: PRE-INTERVIEW ROLE SELECTION & INTEGRITY BRIEFING */}
      {phase === "briefing" ? (
        <section className="motion-enter surface-card space-y-6 p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div className="max-w-2xl space-y-2">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-amber-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent-amber)]">
                <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                <span>AI Face, Gaze (3 Strikes) & Device Proctoring</span>
              </div>
              <h2 className="text-lg font-semibold text-[var(--ink-primary)]">
                Choose Your Interview Role & Run System Check
              </h2>
              <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                Select the role and level you want to interview for. The 3D
                interviewer tracks your face continuously, triggers{" "}
                <strong>3 warnings if your eyes leave the screen</strong>{" "}
                (failing on the 4th), and immediately fails on{" "}
                <strong>tab switches</strong> or{" "}
                <strong>detected external devices</strong> (phones, laptops,
                extra people).
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={toggleCamera}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
              >
                {cameraEnabled ? (
                  <CameraOff className="h-4 w-4 text-[var(--accent-danger)]" aria-hidden="true" />
                ) : (
                  <Camera className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
                )}
                <span>
                  {cameraEnabled ? "Disable Camera" : "Test Camera & Face Track"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setVoiceEnabled((v) => !v)}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
              >
                {voiceEnabled ? (
                  <Volume2 className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
                ) : (
                  <VolumeX className="h-4 w-4 text-[var(--ink-muted)]" aria-hidden="true" />
                )}
                <span>{voiceEnabled ? "Voice Audio: On" : "Voice Audio: Muted"}</span>
              </button>
            </div>
          </div>

          {cameraError ? (
            <p role="alert" className="text-xs font-medium text-[var(--accent-amber)]">
              {cameraError}
            </p>
          ) : null}

          {/* Role & Seniority Picker Right Inside Mock Room */}
          <div className="grid gap-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/70 p-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="mock-role-select"
                className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]"
              >
                Interview Role
              </label>
              <select
                id="mock-role-select"
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value as RoleId)}
                className="mt-1.5 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2.5 text-sm font-semibold text-[var(--ink-primary)]"
              >
                {ROLES.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="mock-seniority-select"
                className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]"
              >
                Target Level
              </label>
              <select
                id="mock-seniority-select"
                value={selectedSeniority}
                onChange={(e) =>
                  setSelectedSeniority(e.target.value as SeniorityId)
                }
                className="mt-1.5 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2.5 text-sm font-semibold text-[var(--ink-primary)]"
              >
                {SENIORITIES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Professional 4-Round Panel Preview */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Queued Professional Interview Rounds ({roleMeta.label})
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {rounds.map((r) => (
                <div
                  key={r.roundNumber}
                  className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/55 p-3.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[var(--ink-primary)]">
                      {r.roundTitle}
                    </span>
                    <span className="rounded bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-medium text-[var(--accent-primary)]">
                      {getCategoryMeta(r.question.category).shortLabel}
                    </span>
                  </div>
                  <p className="mt-1 font-medium text-[var(--ink-secondary)]">
                    {r.interviewerName} · {r.interviewerTitle}
                  </p>
                  <p className="mt-1 text-[11px] text-[var(--ink-muted)]">
                    {r.focusNote}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-4">
            <span className="text-xs text-[var(--ink-muted)]">
              Engine: <strong className="text-[var(--ink-primary)]">{engineUsed.label}</strong>
            </span>
            <button
              type="button"
              onClick={startMockInterview}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[var(--accent-primary-hover)]"
            >
              <Maximize2 className="h-4 w-4" aria-hidden="true" />
              <span>Start Proctored 4-Round Interview</span>
            </button>
          </div>
        </section>
      ) : null}

      {/* PHASE 2: ACTIVE PROCTORED INTERVIEW */}
      {phase === "active" && currentRound && currentQuestion ? (
        <section
          aria-label="Active proctored interview"
          onContextMenu={(e) => {
            e.preventDefault();
            setPasteNotice(
              "Right-click context menu is disabled during proctored mode."
            );
          }}
          className="motion-enter space-y-5"
        >
          {/* Live Proctoring HUD */}
          <div className="surface-card flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--accent-primary)]">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>Tab Locked</span>
              </span>
              <span className="inline-flex items-center gap-1 rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 font-semibold text-[var(--ink-primary)]">
                <Eye className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                <span>Eye Warnings: {eyeWarnings}/3</span>
              </span>
              <span className="inline-flex items-center gap-1 rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 font-medium text-[var(--ink-secondary)]">
                <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{deviceBanner ? "Alert!" : "Devices: Clear"}</span>
              </span>
              <span className="tabular-nums rounded-md bg-[var(--accent-primary-soft)] px-2 py-0.5 font-semibold text-[var(--accent-primary)]">
                Round {roundIndex + 1}/{rounds.length} ·{" "}
                {subStage === "followup" ? "Adaptive Follow-Up" : "Core Question"}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1 tabular-nums text-[var(--ink-secondary)]">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{formatTime(totalSeconds)}</span>
              </span>
              <button
                type="button"
                onClick={() => setVoiceEnabled((v) => !v)}
                aria-label={voiceEnabled ? "Mute interviewer voice" : "Unmute interviewer voice"}
                className="rounded-lg border border-[var(--border-hairline)] p-1.5 text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
              >
                {voiceEnabled ? (
                  <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {/* Eye Gaze 3-Strike Warning Alert */}
          {eyeWarningBanner ? (
            <div
              role="alert"
              className="motion-dialog flex items-center gap-3 rounded-xl border border-amber-300 bg-[var(--accent-amber-soft)] px-4 py-3 text-xs font-semibold text-amber-950"
            >
              <AlertTriangle
                className="h-5 w-5 shrink-0 text-[var(--accent-amber)]"
                aria-hidden="true"
              />
              <span>{eyeWarningBanner}</span>
            </div>
          ) : null}

          {deviceBanner ? (
            <div
              role="alert"
              className="motion-dialog flex items-center gap-3 rounded-xl border border-red-300 bg-[var(--accent-danger-soft)] px-4 py-3 text-xs font-semibold text-[var(--accent-danger)]"
            >
              <Smartphone className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{deviceBanner}</span>
            </div>
          ) : null}

          {/* Interviewer Question Bubble */}
          <div className="surface-card space-y-3 p-5 sm:p-6">
            {lastReaction ? (
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/65 px-3.5 py-2.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                <strong className="text-[var(--ink-primary)]">
                  Interviewer feedback:
                </strong>{" "}
                {lastReaction}
              </div>
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-md bg-[var(--accent-primary-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent-primary)]">
                {currentRound.roundTitle} · {currentRound.interviewerName}
              </span>
              <button
                type="button"
                onClick={() => speakPrompt(activePromptText)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)] hover:underline"
              >
                <Play className="h-3 w-3" aria-hidden="true" />
                <span>Replay Audio</span>
              </button>
            </div>

            <h2 className="text-lg font-semibold text-[var(--ink-primary)] sm:text-xl">
              {subStage === "followup"
                ? "Follow-Up Question"
                : currentQuestion.title}
            </h2>
            <p className="text-base leading-relaxed text-[var(--ink-primary)]">
              &ldquo;{activePromptText}&rdquo;
            </p>
          </div>

          {/* Candidate Response + Live Pro Telemetry */}
          <form
            onSubmit={handleSubmitTurn}
            className="surface-card space-y-4 p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-3 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="tabular-nums rounded-md bg-[var(--bg-subtle)] px-2.5 py-1 font-semibold text-[var(--ink-primary)]">
                  Pace:{" "}
                  {liveTelemetry.wpm > 0
                    ? `${liveTelemetry.wpm} WPM`
                    : "Measuring..."}
                </span>
                <span
                  className={`tabular-nums rounded-md px-2.5 py-1 font-semibold ${
                    liveTelemetry.fillerCount > 2
                      ? "bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]"
                      : "bg-[var(--bg-subtle)] text-[var(--ink-secondary)]"
                  }`}
                >
                  Fillers: {liveTelemetry.fillerCount}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    ["Context", liveTelemetry.signals.context],
                    ["Action", liveTelemetry.signals.action],
                    ["Metric", liveTelemetry.signals.metric],
                    ["Outcome", liveTelemetry.signals.outcome],
                  ] as const
                ).map(([label, hit]) => (
                  <span
                    key={label}
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition ${
                      hit
                        ? "bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]"
                        : "bg-[var(--bg-subtle)] text-[var(--ink-muted)]"
                    }`}
                  >
                    {label}
                  </span>
                ))}
              </div>
            </div>

            {pasteNotice ? (
              <p
                role="alert"
                className="rounded-lg border border-amber-200 bg-[var(--accent-amber-soft)] px-3 py-2 text-xs font-medium text-amber-950"
              >
                {pasteNotice}
              </p>
            ) : null}

            <div>
              <label htmlFor="mock-answer-textarea" className="sr-only">
                Your interview answer
              </label>
              <textarea
                id="mock-answer-textarea"
                rows={6}
                value={answerText}
                onChange={(e) => {
                  setAnswerText(e.target.value);
                  setErrorMsg(null);
                }}
                onPaste={(e) => {
                  e.preventDefault();
                  setPasteNotice(
                    "Pasting is disabled during proctored interviews. Speak or type your response naturally."
                  );
                }}
                placeholder="Speak using Voice Dictation or type your response here (keep eyes on screen and do not switch tabs)..."
                className="w-full resize-y rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/60 p-4 text-sm leading-relaxed text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] focus:outline-none"
              />
            </div>

            {errorMsg ? (
              <p role="alert" className="text-xs font-medium text-[var(--accent-danger)]">
                {errorMsg}
              </p>
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {speechSupported ? (
                  <button
                    type="button"
                    onClick={toggleDictation}
                    className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                      dictating
                        ? "border-[var(--accent-danger)] bg-[var(--accent-danger)] text-white"
                        : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                    }`}
                  >
                    {dictating ? (
                      <MicOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Mic className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
                    )}
                    <span>
                      {dictating ? "Stop Voice Dictation" : "Speak Answer (Mic)"}
                    </span>
                  </button>
                ) : (
                  <span className="text-xs text-[var(--ink-muted)]">
                    Live dictation unavailable in this browser — keyboard input active.
                  </span>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[var(--accent-primary-hover)] disabled:opacity-60"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>
                  {submitting
                    ? "Interviewer Reviewing..."
                    : roundIndex + 1 === rounds.length &&
                      subStage === "followup"
                    ? "Finish & View Scorecard"
                    : "Submit Answer"}
                </span>
              </button>
            </div>
          </form>
        </section>
      ) : null}

      {/* PHASE 3: INTEGRITY VIOLATION / FAILED LOCKOUT */}
      {phase === "failed" && completedSession ? (
        <section
          role="alert"
          className="motion-enter surface-card space-y-5 border-red-300 bg-[var(--accent-danger-soft)]/50 p-6"
        >
          <div className="flex items-start gap-3.5">
            <div className="rounded-xl bg-[var(--accent-danger)] p-2.5 text-white">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <span className="inline-block rounded-full bg-red-100 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-danger)]">
                Interview Failed · Integrity Lockout
              </span>
              <h2 className="text-xl font-semibold text-[var(--ink-primary)]">
                Proctored Session Terminated
              </h2>
              <p className="text-sm text-[var(--ink-secondary)]">
                <strong>Detected Violation:</strong>{" "}
                {completedSession.violationReason}
              </p>
              <p className="text-xs text-[var(--ink-muted)]">
                Logged at{" "}
                {completedSession.violationTimestamp
                  ? new Date(
                      completedSession.violationTimestamp
                    ).toLocaleTimeString()
                  : "just now"}{" "}
                · Gaze warnings triggered: {eyeWarnings}/3 · Turns completed:{" "}
                {completedSession.turns.length}.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t border-red-200 pt-4">
            <button
              type="button"
              onClick={() => setPhase("briefing")}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-primary-hover)]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Return to Briefing & Retry</span>
            </button>
            <Link
              href="/progress"
              className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
            >
              View Progress Log
            </Link>
          </div>
        </section>
      ) : null}

      {/* PHASE 4: COMPLETED DEBRIEF SCORECARD */}
      {phase === "debrief" && completedSession ? (
        <section className="motion-enter surface-card space-y-6 p-6">
          <div className="flex flex-col gap-4 border-b border-[var(--border-hairline)] pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-primary-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent-primary)]">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  Integrity Verified Clean · {completedSession.engineLabel}
                </span>
              </div>
              <h2 className="text-xl font-semibold text-[var(--ink-primary)]">
                Mock Interview Debrief:{" "}
                {completedSession.status === "passed"
                  ? "Strong Signal (Pass)"
                  : "Needs Deeper Evidence"}
              </h2>
              <p className="text-xs text-[var(--ink-secondary)]">
                Completed {completedSession.turns.length} turns across{" "}
                {rounds.length} professional rounds in{" "}
                {formatTime(completedSession.durationSeconds)}.
              </p>
            </div>

            <div className="text-left sm:text-right">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Overall Score
              </span>
              <span className="tabular-nums text-3xl font-semibold text-[var(--accent-primary)]">
                {completedSession.overallScore}%
              </span>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-emerald-200/70 bg-[var(--accent-primary-soft)]/40 p-4">
              <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
                Strengths Observed
              </h3>
              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                {completedSession.summaryStrengths.map((s, i) => (
                  <li key={i}>• {s}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-amber-200/70 bg-[var(--accent-amber-soft)]/50 p-4">
              <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
                Focus Next
              </h3>
              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                {completedSession.summaryImprovements.map((imp, i) => (
                  <li key={i}>• {imp}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
              Turn-by-Turn Transcript & Telemetry
            </h3>
            {completedSession.turns.map((t, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/60 p-4 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-[var(--ink-primary)]">
                    {idx + 1}. {t.questionTitle}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="tabular-nums rounded bg-[var(--accent-primary-soft)] px-2 py-0.5 font-semibold text-[var(--accent-primary)]">
                      {t.score}%
                    </span>
                    <span className="tabular-nums rounded bg-[var(--bg-subtle)] px-2 py-0.5 text-[var(--ink-secondary)]">
                      {t.wpm > 0 ? `${t.wpm} WPM` : "Typed"} · {t.fillerCount}{" "}
                      fillers
                    </span>
                  </div>
                </div>
                <div className="mt-2">
                  <ProgressBar value={t.score} label={t.questionTitle} />
                </div>
                <p className="mt-2 text-[var(--ink-secondary)]">
                  <strong>Your Answer:</strong> {t.candidateAnswer}
                </p>
                <p className="mt-1.5 text-[var(--ink-primary)]">
                  <strong>Interviewer Note:</strong> {t.interviewerReaction}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-4">
            <button
              type="button"
              onClick={() => setPhase("briefing")}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-primary-hover)]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Run Another Mock Interview</span>
            </button>
            <Link
              href="/progress"
              className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
            >
              View Progress Dashboard →
            </Link>
          </div>
        </section>
      ) : null}
    </div>
  );
}
