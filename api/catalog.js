import { getRedis } from "../lib/redis.js";

const SNAPSHOT_KEY = "corredor:catalog:snapshot:v1";

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "If-None-Match, Content-Type");
  if (req.method === "OPTIONS") return res.status(204).end();

  try {
    const redis = await getRedis();
    if (!redis) {
      return res.status(503).json({ error: "REDIS_URL not configured" });
    }

    const raw = await redis.get(SNAPSHOT_KEY);
    const snapshot = raw ? JSON.parse(raw) : null;
    if (!snapshot) {
      return res.status(200).json({ generatedAt: null, ttlSeconds: 300, catalog: [] });
    }

    const etag = `"${snapshot.hash}"`;
    if (req.headers["if-none-match"] === etag) {
      return res.status(304).end();
    }

    res.setHeader("ETag", etag);
    res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=900");
    return res.status(200).json({
      generatedAt: snapshot.generatedAt,
      ttlSeconds: 300,
      catalog: snapshot.catalog
    });
  } catch (err) {
    console.error("catalog error:", err);
    return res.status(500).json({ error: "Catalog backend error" });
  }
}
