import crypto from "node:crypto";
import { getRedis } from "../../lib/redis.js";

const SNAPSHOT_KEY = "corredor:catalog:snapshot:v1";
const SOURCES = (process.env.CATALOG_FEED_URLS || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

function normalizeItem(raw, existing) {
  const deadline = raw.deadline ? new Date(raw.deadline).toISOString() : null;
  const isPast = deadline ? new Date(deadline).getTime() < Date.now() : false;
  const intake = raw.intake === "watch" ? "watch" : deadline ? "dated" : "rolling";

  return {
    ...(existing || {}),
    id: String(raw.id).trim(),
    kind: raw.kind || existing?.kind || "funding",
    title: String(raw.title).trim(),
    org: String(raw.org || existing?.org || "Unknown").trim(),
    summary: raw.summary || existing?.summary || { es: "", en: "" },
    value: raw.value || existing?.value || { es: "Ver bases", en: "See terms" },
    intake,
    deadline,
    countries: Array.isArray(raw.countries) ? raw.countries : raw.countries === "all" ? "all" : null,
    roles: Array.isArray(raw.roles) ? raw.roles : ["entrepreneur"],
    interests: Array.isArray(raw.interests) ? raw.interests : ["startup"],
    url: raw.url,
    verified: new Date().toISOString().slice(0, 10),
    recovery: {
      eligible: intake === "watch" || isPast,
      lastSeenOpen: isPast ? existing?.recovery?.lastSeenOpen || null : new Date().toISOString().slice(0, 10),
      reopenHint: raw.reopenHint || existing?.recovery?.reopenHint || null
    }
  };
}

export default async function handler(req, res) {
  const auth = req.headers.authorization || "";
  if (!process.env.CRON_SECRET || auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const redis = await getRedis();
    if (!redis) return res.status(503).json({ error: "REDIS_URL not configured" });

    const rawPrev = await redis.get(SNAPSHOT_KEY);
    const prev = rawPrev ? JSON.parse(rawPrev) : { catalog: [] };
    const merged = new Map((prev.catalog || []).map((item) => [item.id, item]));

    for (const url of SOURCES) {
      try {
        const r = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(7000) });
        if (!r.ok) continue;
        const data = await r.json();
        const list = Array.isArray(data) ? data : data?.catalog || [];
        for (const raw of list) {
          if (!raw?.id || !raw?.title || !raw?.url) continue;
          const id = String(raw.id).trim();
          merged.set(id, normalizeItem(raw, merged.get(id)));
        }
      } catch {}
    }

    const catalog = [...merged.values()];
    const hash = crypto.createHash("sha256").update(JSON.stringify(catalog)).digest("hex");
    const snapshot = { generatedAt: new Date().toISOString(), hash, catalog };

    await redis.set(SNAPSHOT_KEY, JSON.stringify(snapshot));
    return res.status(200).json({ ok: true, count: catalog.length, hash });
  } catch (err) {
    console.error("cron error:", err);
    return res.status(500).json({ error: "Cron ingest failed" });
  }
}
