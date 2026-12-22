import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import path from "node:path";

async function loadSeedCatalog(): Promise<unknown[]> {
  const candidates = [
    path.join(process.cwd(), "seed-catalog.json"),
    path.join(process.cwd(), "src", "seed-catalog.json"),
    path.join(process.cwd(), "data", "seed-catalog.json"),
  ];
  for (const filePath of candidates) {
    try {
      const raw = await readFile(filePath, "utf8");
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      continue;
    }
  }
  return [];
}

import { getRedis } from "@/lib/redis";

const CATALOG_KEY = "corredor:catalog";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  let payload: unknown = [];
  try {
    payload = await loadSeedCatalog();
  } catch {
    payload = [];
  }
  try {
    const client = await getRedis();
    const raw = client ? await client.get(CATALOG_KEY) : null;
    if (raw) payload = JSON.parse(raw);
  } catch {
    // Fall back to bundled seed catalog.
  }

  const body = JSON.stringify(payload);
  const etag = `"${createHash("sha256").update(body).digest("hex").slice(0, 16)}"`;
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "If-None-Match, Content-Type",
    "Cache-Control": "public, max-age=60, s-maxage=300, stale-while-revalidate=600",
    ETag: etag,
  };

  if (req.headers.get("if-none-match") === etag) {
    return new NextResponse(null, { status: 304, headers });
  }
  return new NextResponse(body, {
    status: 200,
    headers: { "Content-Type": "application/json; charset=utf-8", ...headers },
  });
}
