import type { Interest, Opportunity, Role } from "./catalog";

export interface Profile { name: string; country: string; role: Role | ""; interests: Interest[]; }
export const EMPTY_PROFILE: Profile = { name: "", country: "", role: "", interests: [] };

export type Status = "open" | "closing" | "rolling" | "watch" | "closed";
const DAY = 86_400_000;

export function statusOf(o: Opportunity, now: Date): { status: Status; days: number | null } {
  if (o.intake === "watch") return { status: "watch", days: null };
  if (!o.deadline) return { status: "rolling", days: null };
  const ms = new Date(o.deadline).getTime() - now.getTime();
  if (ms < 0) return { status: "closed", days: null };
  const days = Math.floor(ms / DAY);
  return { status: days <= 14 ? "closing" : "open", days };
}

export type Reason = "country" | "anyCountry" | "role" | "interest" | "checkCountry";
export interface Match { item: Opportunity; score: number; reasons: Reason[]; }

/** Returns null when the source rules the person out. This is a screening aid, never an eligibility decision. */
export function match(o: Opportunity, p: Profile): Match | null {
  const reasons: Reason[] = [];
  let score = 0;
  if (p.country && Array.isArray(o.countries)) {
    if (!o.countries.includes(p.country)) return null;
    reasons.push("country"); score += 2;
  } else if (o.countries === "all") { reasons.push("anyCountry"); score += 1; }
  else if (o.countries === null) reasons.push("checkCountry");
  if (p.role) {
    if (!o.roles.includes(p.role)) return null;
    reasons.push("role"); score += 2;
  }
  const shared = o.interests.filter((i) => p.interests.includes(i)).length;
  if (shared) { reasons.push("interest"); score += shared * 3; }
  return { item: o, score, reasons };
}

export function rank(items: Opportunity[], p: Profile, now: Date): Match[] {
  const urgency = (o: Opportunity) => {
    const s = statusOf(o, now);
    return s.status === "closing" ? 0 : s.status === "open" ? 1 : s.status === "rolling" ? 2 : 3;
  };
  return items
    .map((o) => match(o, p))
    .filter((m): m is Match => m !== null && statusOf(m.item, now).status !== "closed")
    .sort((a, b) =>
      Number(a.item.intake === "watch") - Number(b.item.intake === "watch") ||
      b.score - a.score || urgency(a.item) - urgency(b.item));
}
