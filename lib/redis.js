import { createClient } from "redis";

let clientPromise = null;

export async function getRedis() {
  const url = process.env.REDIS_URL;
  if (!url) return null;

  if (!clientPromise) {
    const client = createClient({ url });
    client.on("error", (err) => console.error("Redis client error:", err));
    clientPromise = client.connect().then(() => client);
  }
  return clientPromise;
}
