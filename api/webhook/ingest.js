import crypto from "node:crypto";
import { getRedis } from "../../lib/redis.js";

const SNAPSHOT_KEY = "corredor:catalog:snapshot:v1";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const secret = req.headers["x-webhook-secret"];
  if (!process.env.INGEST_WEBHOOK_SECRET || secret !== process.env.INGEST_WEBHOOK_SECRET) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const redis = await getRedis();
    if (!redis) return res.status(503).json({ error: "REDIS_URL not configured" });

    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
    const incoming = Array.isArray(body) ? body : body.catalog || (body.item ? [body.item] : []);
    if (!incoming.length) return res.status(400).json({ error: "No items provided" });

    const rawPrev = await redis.get(SNAPSHOT_KEY);
    const prev = rawPrev ? JSON.parse(rawPrev) : { catalog: [] };
    const merged = new Map((prev.catalog || []).map((item) => [item.id, item]));

    for (const raw of incoming) {
      if (!raw?.id || !raw?.title || !raw?.url) continue;
      const id = String(raw.id).trim();
      merged.set(id, { ...(merged.get(id) || {}), ...raw, id, verified: new Date().toISOString().slice(0, 10) });
    }

    const catalog = [...merged.values()];
    const hash = crypto.createHash("sha256").update(JSON.stringify(catalog)).digest("hex");
    const snapshot = { generatedAt: new Date().toISOString(), hash, catalog };

    await redis.set(SNAPSHOT_KEY, JSON.stringify(snapshot));
    return res.status(200).json({ ok: true, count: catalog.length, hash });
  } catch (err) {
    console.error("webhook error:", err);
    return res.status(500).json({ error: "Webhook ingest failed" });
  }
}
