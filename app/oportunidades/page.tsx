"use client";
import { useState } from "react";
import { useApp, useNow } from "@/components/app";
import { Row } from "@/components/opportunity";
import { CATALOG, type Kind } from "@/lib/catalog";
import { match, rank } from "@/lib/match";

export default function Opportunities() {
  const { t, lang, profile } = useApp();
  const now = useNow();
  const [kind, setKind] = useState<Kind | "all">("all");
  const [query, setQuery] = useState("");
  const [mine, setMine] = useState(false);

  const q = query.trim().toLowerCase();
  const base = mine && now ? rank(CATALOG, profile, now).map((m) => m.item) : CATALOG;
  const items = base.filter((o) =>
    (kind === "all" || o.kind === kind) &&
    (!q || `${o.title} ${o.org} ${o.summary[lang]} ${o.requirements[lang]}`.toLowerCase().includes(q)));

  return (
    <>
      <h1>{t("nav_opps")}</h1>
      <div className="filters">
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("search")} aria-label={t("search")} />
        <div className="chips" role="group">
          {(["all", "funding", "fellowship", "competition", "learning"] as const).map((k) => (
            <button type="button" key={k} className="chip" aria-pressed={kind === k} onClick={() => setKind(k)}>{k === "all" ? t("all") : t(`k_${k}`)}</button>
          ))}
        </div>
        <label className="check"><input type="checkbox" checked={mine} onChange={(e) => setMine(e.target.checked)} /> {t("onlyMine")}</label>
      </div>
      <div className="panel">
        {items.map((o) => <Row key={o.id} o={o} reasons={mine ? match(o, profile)?.reasons : undefined} />)}
        {items.length === 0 && <p className="muted">{t("noResults")}</p>}
      </div>
    </>
  );
}
