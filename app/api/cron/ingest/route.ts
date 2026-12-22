import { NextRequest, NextResponse } from "next/server";
import redis from "@/lib/redis";

const CATALOG_KEY = "corredor:catalog";
const META_KEY = "corredor:catalog:meta";
export const dynamic = "force-dynamic";

function isAuthorized(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return true;
  return req.headers.get("authorization") === `Bearer ${secret}`;
}

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const feedUrl = process.env.CATALOG_FEED_URL;
  if (!feedUrl) {
    return NextResponse.json({ ok: false, error: "CATALOG_FEED_URL is not configured" }, { status: 500 });
  }

  const res = await fetch(feedUrl, { cache: "no-store" });
  if (!res.ok) {
    return NextResponse.json({ ok: false, error: `Upstream feed returned ${res.status}` }, { status: 502 });
  }

  const catalog = await res.json();
  const updatedAt = new Date().toISOString();
  const client = typeof redis === "function" ? await redis() : redis;
  if (client && !client.isOpen && typeof client.connect === "function") {
    await client.connect();
  }
  await client.set(CATALOG_KEY, JSON.stringify(catalog));
  await client.set(META_KEY, JSON.stringify({ updatedAt, source: "cron" }));
  return NextResponse.json({ ok: true, updatedAt });
}
