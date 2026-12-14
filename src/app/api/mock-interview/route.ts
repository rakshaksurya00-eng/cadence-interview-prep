import { NextRequest } from "next/server";
import { getQuestionById } from "@/data/questions";
import { getRoleMeta, getSeniorityMeta } from "@/data/taxonomy";
import { evaluateResponseWithRubric } from "@/lib/rubric-engine";
import type { RoleId, SeniorityId } from "@/types/coaching";

const RATE_WINDOW_MS = 60_000;
const RATE_MAX = 30;
const buckets = new Map<string, { count: number; resetAt: number }>();

function allowRequest(ip: string): boolean {
  const now = Date.now();
  const entry = buckets.get(ip);
  if (!entry || now > entry.resetAt) {
    buckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_MAX) return false;
  entry.count += 1;
  return true;
}

const VALID_ROLES = new Set<RoleId>([
  "software-engineer",
  "product-manager",
  "data-scientist",
  "engineering-manager",
  "product-designer",
  "solutions-architect",
]);

const VALID_SENIORITIES = new Set<SeniorityId>([
  "junior",
  "mid",
  "senior",
  "staff",
  "manager",
]);

interface AiTurnResult {
  reaction: string;
  followUpQuestion?: string;
  score: number;
}

async function callConfiguredAiTurn(params: {
  questionTitle: string;
  questionPrompt: string;
  answerText: string;
  roleLabel: string;
  seniorityLabel: string;
  hasNextRound: boolean;
  nextQuestionTitle?: string;
}): Promise<AiTurnResult | null> {
  const openAiKey = process.env.OPENAI_API_KEY?.trim();
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  if (!openAiKey && !geminiKey) return null;

  const systemPrompt =
    'You are a realistic, calm, professional technical/behavioral interviewer. Evaluate the candidate answer objectively and respond ONLY in valid JSON with keys: reaction (1-2 concise natural sentences acknowledging specific points they said and noting one gap if any), followUpQuestion (a short probing follow-up question tailored to what they missed, or empty string if transitioning), score (integer 35-95). Never fabricate things they did not say.';

  const userPrompt = `Role: ${params.seniorityLabel} ${params.roleLabel}
Current Question: ${params.questionTitle} — "${params.questionPrompt}"
Candidate Answer: "${params.answerText}"
Has Next Planned Question: ${params.hasNextRound ? `Yes (${params.nextQuestionTitle ?? ""})` : "Final question"}`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 14_000);

  try {
    if (openAiKey) {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openAiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          temperature: 0.35,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
        }),
      });
      if (!res.ok) return null;
      const data = (await res.json()) as {
        choices?: { message?: { content?: string } }[];
      };
      const raw = data.choices?.[0]?.message?.content;
      if (!raw) return null;
      const parsed = JSON.parse(raw) as AiTurnResult;
      if (typeof parsed.reaction === "string" && typeof parsed.score === "number") {
        return {
          reaction: parsed.reaction,
          followUpQuestion:
            typeof parsed.followUpQuestion === "string"
              ? parsed.followUpQuestion
              : "",
          score: Math.max(30, Math.min(96, Math.round(parsed.score))),
        };
      }
      return null;
    }

    if (geminiKey) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
          geminiKey
        )}`,
        {
          method: "POST",
          signal: controller.signal,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }],
              },
            ],
            generationConfig: {
              temperature: 0.35,
              responseMimeType: "application/json",
            },
          }),
        }
      );
      if (!res.ok) return null;
      const data = (await res.json()) as {
        candidates?: { content?: { parts?: { text?: string }[] } }[];
      };
      const raw = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!raw) return null;
      const parsed = JSON.parse(raw) as AiTurnResult;
      if (typeof parsed.reaction === "string" && typeof parsed.score === "number") {
        return {
          reaction: parsed.reaction,
          followUpQuestion:
            typeof parsed.followUpQuestion === "string"
              ? parsed.followUpQuestion
              : "",
          score: Math.max(30, Math.min(96, Math.round(parsed.score))),
        };
      }
    }
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }

  return null;
}

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (!allowRequest(ip)) {
    return Response.json(
      { error: "Rate limit reached. Please wait a minute before continuing." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  const payload = body as Record<string, unknown>;
  const questionId =
    typeof payload.questionId === "string" ? payload.questionId : "";
  const answerText =
    typeof payload.answerText === "string" ? payload.answerText.trim() : "";
  const role: RoleId =
    typeof payload.role === "string" && VALID_ROLES.has(payload.role as RoleId)
      ? (payload.role as RoleId)
      : "software-engineer";
  const seniority: SeniorityId =
    typeof payload.seniority === "string" &&
    VALID_SENIORITIES.has(payload.seniority as SeniorityId)
      ? (payload.seniority as SeniorityId)
      : "senior";
  const durationSeconds =
    typeof payload.durationSeconds === "number" && payload.durationSeconds >= 0
      ? payload.durationSeconds
      : 0;
  const nextQuestionId =
    typeof payload.nextQuestionId === "string" ? payload.nextQuestionId : undefined;

  const question = getQuestionById(questionId);
  if (!question) {
    return Response.json({ error: "Unknown questionId." }, { status: 404 });
  }
  if (answerText.length < 15) {
    return Response.json(
      { error: "Please provide a response of at least 15 characters." },
      { status: 400 }
    );
  }
  if (answerText.length > 10_000) {
    return Response.json(
      { error: "Answer exceeds 10,000 characters." },
      { status: 400 }
    );
  }

  const rubricFeedback = evaluateResponseWithRubric({
    question,
    answerText,
    role,
    seniority,
    durationSeconds,
  });

  const nextQuestion = nextQuestionId ? getQuestionById(nextQuestionId) : undefined;
  const aiResult = await callConfiguredAiTurn({
    questionTitle: question.title,
    questionPrompt: question.prompt,
    answerText,
    roleLabel: getRoleMeta(role).label,
    seniorityLabel: getSeniorityMeta(seniority).label,
    hasNextRound: Boolean(nextQuestion),
    nextQuestionTitle: nextQuestion?.title,
  });

  if (aiResult) {
    return Response.json({
      engineSource: "ai-server" as const,
      engineLabel: "AI-Assisted Mock Interview (Server)",
      score: aiResult.score,
      reaction: aiResult.reaction,
      followUpQuestion:
        aiResult.followUpQuestion || question.followUps[0] || "",
      strengths: rubricFeedback.strengths,
      improvements: rubricFeedback.improvements,
    });
  }

  // Deterministic Offline Adaptive Simulation
  const topStrength = rubricFeedback.strengths[0] ?? "You covered the core direction.";
  const topGap =
    rubricFeedback.improvements[0] ??
    "Quantify your outcome and explicitly call out the trade-off.";

  const reaction =
    rubricFeedback.overallScore >= 75
      ? `Good clarity on "${question.title}". ${topStrength}`
      : `Thanks for walking through that. To strengthen this for a ${getSeniorityMeta(seniority).shortLabel} bar: ${topGap}`;

  const adaptiveFollowUp =
    question.followUps[0] ??
    "What was the hardest trade-off you had to defend, and what measurable signal proved it worked?";

  return Response.json({
    engineSource: "local-adaptive" as const,
    engineLabel: "Offline Adaptive Simulation (Local Rubric)",
    score: rubricFeedback.overallScore,
    reaction,
    followUpQuestion: adaptiveFollowUp,
    strengths: rubricFeedback.strengths,
    improvements: rubricFeedback.improvements,
  });
}
