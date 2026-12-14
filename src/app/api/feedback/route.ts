import { NextRequest } from "next/server";
import { getQuestionById } from "@/data/questions";
import { getRoleMeta, getSeniorityMeta } from "@/data/taxonomy";
import { evaluateResponseWithRubric } from "@/lib/rubric-engine";
import type { ResponseFeedback, RoleId, SeniorityId } from "@/types/coaching";

const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 20;
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(key);
  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (bucket.count >= RATE_MAX_REQUESTS) {
    return false;
  }
  bucket.count += 1;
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

interface AiCoachPayload {
  overallScore: number;
  dimensions: { name: string; score: number; note: string }[];
  strengths: string[];
  improvements: string[];
}

async function tryOpenAiFeedback(params: {
  questionTitle: string;
  questionPrompt: string;
  answerText: string;
  roleLabel: string;
  seniorityLabel: string;
  rubricList: string[];
}): Promise<AiCoachPayload | null> {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) return null;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);

  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0.3,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              'You are an objective interview preparation evaluator. Return ONLY valid JSON with keys: overallScore (integer 30-95), dimensions (array of 4 objects: {name, score, note}), strengths (array of 2-4 concise bullets), improvements (array of 2-4 concrete actionable bullets). Do not invent facts the candidate did not say.',
          },
          {
            role: "user",
            content: `Target Role: ${params.seniorityLabel} ${params.roleLabel}\nQuestion: ${params.questionTitle}\nPrompt: ${params.questionPrompt}\nRubric criteria: ${params.rubricList.join("; ")}\n\nCandidate response:\n${params.answerText}`,
          },
        ],
      }),
    });

    if (!res.ok) return null;
    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const raw = data.choices?.[0]?.message?.content;
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AiCoachPayload;
    if (
      typeof parsed.overallScore !== "number" ||
      !Array.isArray(parsed.strengths) ||
      !Array.isArray(parsed.improvements)
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export async function POST(request: NextRequest) {
  const clientIp =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";

  if (!checkRateLimit(clientIp)) {
    return Response.json(
      { error: "Too many feedback requests. Please wait a minute and retry." },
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
    return Response.json({ error: "Request body must be an object." }, { status: 400 });
  }

  const payload = body as Record<string, unknown>;
  const questionId = typeof payload.questionId === "string" ? payload.questionId : "";
  const answerText = typeof payload.answerText === "string" ? payload.answerText.trim() : "";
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

  const question = getQuestionById(questionId);
  if (!question) {
    return Response.json({ error: "Unknown questionId." }, { status: 404 });
  }

  if (answerText.length < 20) {
    return Response.json(
      { error: "Please write at least 20 characters before requesting feedback." },
      { status: 400 }
    );
  }

  if (answerText.length > 10_000) {
    return Response.json(
      { error: "Response exceeds maximum length of 10,000 characters." },
      { status: 400 }
    );
  }

  // Always compute deterministic rubric baseline first
  const baseline = evaluateResponseWithRubric({
    question,
    answerText,
    role,
    seniority,
    durationSeconds,
  });

  // Only attempt server AI if configured in environment
  if (process.env.OPENAI_API_KEY?.trim()) {
    const aiResult = await tryOpenAiFeedback({
      questionTitle: question.title,
      questionPrompt: question.prompt,
      answerText,
      roleLabel: getRoleMeta(role).label,
      seniorityLabel: getSeniorityMeta(seniority).label,
      rubricList: question.rubric.map((r) => `${r.criterion}: ${r.description}`),
    });

    if (aiResult) {
      const merged: ResponseFeedback = {
        ...baseline,
        source: "ai-server",
        sourceLabel: "AI-Assisted Coaching Feedback",
        overallScore: Math.max(25, Math.min(98, Math.round(aiResult.overallScore))),
        dimensions:
          Array.isArray(aiResult.dimensions) && aiResult.dimensions.length > 0
            ? aiResult.dimensions.slice(0, 4).map((d) => ({
                name: String(d.name ?? "Dimension"),
                score: Math.max(25, Math.min(98, Math.round(Number(d.score) || 70))),
                note: String(d.note ?? ""),
              }))
            : baseline.dimensions,
        strengths: aiResult.strengths.slice(0, 4).map(String),
        improvements: aiResult.improvements.slice(0, 4).map(String),
        disclaimer:
          "Generated by the configured server-side AI evaluation endpoint using this question's rubric. Not a substitute for live human coaching.",
      };
      return Response.json({ feedback: merged });
    }
  }

  return Response.json({ feedback: baseline });
}
