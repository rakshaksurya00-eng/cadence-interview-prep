import { connection } from "next/server";

export async function GET() {
  await connection();

  const hasOpenAI = Boolean(process.env.OPENAI_API_KEY?.trim());
  const hasGemini = Boolean(process.env.GEMINI_API_KEY?.trim());
  const aiConfigured = hasOpenAI || hasGemini;

  return Response.json({
    aiConfigured,
    provider: hasOpenAI ? "openai" : hasGemini ? "gemini" : null,
    modeLabel: aiConfigured
      ? "Server AI Coaching (with Local Rubric Fallback)"
      : "Automated Local Rubric Engine",
  });
}
