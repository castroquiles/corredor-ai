// Input validation and a per-instance rate limit. Put a shared limiter (gateway or Redis) in front when scaling out.
import type { Interest, Lang, Role } from "./catalog";
import { COUNTRIES } from "./countries";
import { EMPTY_PROFILE, type Profile } from "./match";

export const ROLES: Role[] = ["entrepreneur","student","researcher","government","business","educator","investor","civil"];
export const INTERESTS: Interest[] = ["startup","skills","research","cloud","impact","investment"];
export const MAX_QUESTION = 600;

export function parseProfile(x: unknown): Profile {
  if (!x || typeof x !== "object") return EMPTY_PROFILE;
  const p = x as Record<string, unknown>;
  return {
    name: "",
    country: typeof p.country === "string" && Object.hasOwn(COUNTRIES, p.country) ? p.country : "",
    role: ROLES.includes(p.role as Role) ? (p.role as Role) : "",
    interests: Array.isArray(p.interests) ? INTERESTS.filter((i) => (p.interests as unknown[]).includes(i)) : [],
  };
}

export function parseBody(x: unknown): { question: string; lang: Lang; profile: Profile } | null {
  if (!x || typeof x !== "object") return null;
  const b = x as Record<string, unknown>;
  const question = typeof b.question === "string" ? b.question.trim() : "";
  if (!question || question.length > MAX_QUESTION) return null;
  return { question, lang: b.lang === "en" ? "en" : "es", profile: parseProfile(b.profile) };
}

const hits = new Map<string, number[]>();
export function allow(key: string, now = Date.now(), max = 20, windowMs = 60_000): boolean {
  if (hits.size > 5000) hits.clear();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) { hits.set(key, recent); return false; }
  recent.push(now); hits.set(key, recent);
  return true;
}
