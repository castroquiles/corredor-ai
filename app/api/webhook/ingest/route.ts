import { NextRequest, NextResponse } from "next/server";
import { getRedis } from "@/lib/redis";

const CATALOG_KEY = "corredor:catalog";
const META_KEY = "corredor:catalog:meta";
export const dynamic = "force-dynamic";

function isAuthorized(req: NextRequest): boolean {
  const secret = process.env.INGEST_WEBHOOK_SECRET || process.env.CRON_SECRET;
  if (!secret) return false;
  const bearer = req.headers.get("authorization");
  const headerToken = req.headers.get("x-webhook-secret");
  return bearer === `Bearer ${secret}` || headerToken === secret;
}

export async function POST(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const items = Array.isArray(body)
    ? body
    : body && typeof body === "object" && Array.isArray((body as { items?: unknown }).items)
      ? (body as { items: unknown[] }).items
      : null;

  if (!items) {
    return NextResponse.json({ error: "Expected a JSON array or { items: [...] }" }, { status: 400 });
  }

  const updatedAt = new Date().toISOString();
  const client = await getRedis();
  if (!client) {
    return NextResponse.json({ ok: false, error: "REDIS_URL is not configured" }, { status: 500 });
  }
  await client.set(CATALOG_KEY, JSON.stringify(items));
  await client.set(META_KEY, JSON.stringify({ updatedAt, source: "webhook", count: items.length }));
  return NextResponse.json({ ok: true, count: items.length, updatedAt });
}
