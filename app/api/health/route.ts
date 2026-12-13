import { NextResponse } from "next/server";
import { CATALOG } from "@/lib/catalog";
import { providerConfig } from "@/lib/llm";

export const dynamic = "force-dynamic";

export function GET() {
  const oldest = CATALOG.map((c) => c.verified).sort()[0];
  return NextResponse.json({
    status: "ok",
    uptimeSeconds: Math.round(process.uptime()),
    catalog: { entries: CATALOG.length, oldestVerification: oldest },
    assistant: providerConfig() ? "model" : "guided",
  });
}
