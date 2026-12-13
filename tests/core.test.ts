import { describe, expect, it } from "vitest";
import { CATALOG } from "../lib/catalog";
import { COUNTRIES } from "../lib/countries";
import { retrieve, systemPrompt } from "../lib/assistant";
import { EMPTY_PROFILE, match, rank, statusOf } from "../lib/match";
import { providerConfig } from "../lib/llm";
import { allow, parseBody } from "../lib/request";
import { DICT } from "../lib/i18n";

const now = new Date("2026-12-13T00:00:00Z");
const by = (id: string) => CATALOG.find((c) => c.id === id)!;

describe("catalog integrity", () => {
  it("has unique ids, https sources, check dates and known countries", () => {
    expect(new Set(CATALOG.map((c) => c.id)).size).toBe(CATALOG.length);
    for (const c of CATALOG) {
      expect(c.url).toMatch(/^https:\/\//);
      expect(c.verified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      if (c.intake === "dated") expect(Number.isNaN(Date.parse(c.deadline!))).toBe(false);
      if (Array.isArray(c.countries)) for (const k of c.countries) expect(COUNTRIES[k]).toBeDefined();
    }
  });
  it("covers the 35 sovereign states plus Puerto Rico", () => expect(Object.keys(COUNTRIES)).toHaveLength(36));
});

describe("deadlines and matching", () => {
  it("flags closing and closed calls", () => {
    expect(statusOf(by("mozilla-fellowship-2027"), now)).toEqual({ status: "closing", days: 5 });
    expect(statusOf(by("mozilla-fellowship-2027"), new Date("2026-12-18T09:00:00Z")).status).toBe("closed");
  });
  it("excludes what the source rules out", () => {
    expect(match(by("fapesp-pipe"), { ...EMPTY_PROFILE, country: "PE" })).toBeNull();
    expect(match(by("idb-lab-vc"), { ...EMPTY_PROFILE, role: "student" })).toBeNull();
  });
  it("asks to confirm the country when the source does not state it", () => {
    expect(match(by("imagine-cup-2027"), { ...EMPTY_PROFILE, country: "HT" })!.reasons).toContain("checkCountry");
  });
  it("ranks calls without an open round last", () => {
    const list = rank(CATALOG, EMPTY_PROFILE, now).map((m) => m.item.intake);
    expect(list.indexOf("watch")).toBeGreaterThan(list.lastIndexOf("rolling"));
  });
});

describe("assistant", () => {
  it("retrieves training for a learning question in Spanish", () => {
    const items = retrieve("Quiero aprender IA", EMPTY_PROFILE, now);
    expect(items.length).toBeGreaterThan(0);
    expect(items.every((i) => i.kind === "learning")).toBe(true);
  });
  it("grounds the model in records only", () => {
    expect(systemPrompt([by("elements-of-ai")], EMPTY_PROFILE, "es", now)).toContain("Use only the RECORDS");
  });
  it("stays in guided mode without complete provider settings", () => {
    expect(providerConfig({})).toBeNull();
    expect(providerConfig({ AI_PROVIDER: "openai" })).toBeNull();
    expect(providerConfig({ AI_PROVIDER: "ollama", OLLAMA_MODEL: "m" })?.url).toContain("/v1/chat/completions");
  });
});

describe("input safety", () => {
  it("rejects empty or oversized questions and unknown profile values", () => {
    expect(parseBody({ question: "" })).toBeNull();
    expect(parseBody({ question: "a".repeat(601) })).toBeNull();
    expect(parseBody({ question: "hola", profile: { country: "__proto__", role: "root" } })!.profile).toEqual(EMPTY_PROFILE);
  });
  it("limits request bursts", () => {
    for (let i = 0; i < 20; i++) expect(allow("x", 1000)).toBe(true);
    expect(allow("x", 1000)).toBe(false);
    expect(allow("x", 70_000)).toBe(true);
  });
});

it("keeps both languages complete", () => {
  for (const v of Object.values(DICT.en)) expect(v.length).toBeGreaterThan(0);
  expect(Object.keys(DICT.en).sort()).toEqual(Object.keys(DICT.es).sort());
});
