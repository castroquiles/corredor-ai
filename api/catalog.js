import { Redis } from "@upstash/redis";

const redis = Redis.fromEnv();
const SNAPSHOT_KEY = "corredor:catalog:snapshot:v1";

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "If-None-Match, Content-Type");

  if (req.method === "OPTIONS") return res.status(204).end();

  const snapshot = await redis.get(SNAPSHOT_KEY);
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
}
