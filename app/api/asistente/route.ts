import { NextResponse } from "next/server";
import { guidedAnswer, retrieve, systemPrompt } from "@/lib/assistant";
import { complete } from "@/lib/llm";
import { allow, parseBody } from "@/lib/request";

// The embedded page runs inside a Wix iframe on another origin, so this endpoint must answer cross-origin.
// No cookies or credentials are used, so "*" exposes nothing private. It does let any site call the endpoint:
// keep the per-IP limit and set a spending limit at your model provider.
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400",
};
const json = (data: unknown, status = 200) => NextResponse.json(data, { status, headers: CORS });

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS });
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!allow(ip)) return json({ error: "rate_limited" }, 429);
  if (Number(req.headers.get("content-length") || 0) > 8_000) return json({ error: "too_large" }, 413);
  const body = parseBody(await req.json().catch(() => null));
  if (!body) return json({ error: "invalid_request" }, 400);

  const { question, lang, profile } = body;
  const items = retrieve(question, profile);
  let answer: string | null = null;
  try {
    answer = await complete([
      { role: "system", content: systemPrompt(items, profile, lang) },
      { role: "user", content: question },
    ]);
  } catch (err) {
    // Log the failure without the question, which may hold personal data.
    console.error(JSON.stringify({ level: "error", event: "model_call_failed", message: String(err) }));
  }
  return json({ mode: answer ? "model" : "guided", answer: answer ?? guidedAnswer(items, lang), ids: items.map((i) => i.id) });
}
