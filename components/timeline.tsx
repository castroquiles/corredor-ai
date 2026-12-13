"use client";
import type { Opportunity } from "@/lib/catalog";
import { statusOf } from "@/lib/match";
import { useApp, useNow } from "./app";
import { formatDate } from "./opportunity";

/** Deadlines placed to scale between today and the furthest date. */
export function Timeline({ items }: { items: Opportunity[] }) {
  const { t, lang } = useApp();
  const now = useNow();
  if (!now) return <div className="skeleton" style={{ height: 180 }} />;
  const dated = items
    .filter((o) => o.deadline && statusOf(o, now).status !== "closed")
    .sort((a, b) => a.deadline!.localeCompare(b.deadline!));
  if (!dated.length) return <p className="muted">{t("panel_none")}</p>;
  const max = Math.max(...dated.map((o) => statusOf(o, now).days!), 1);
  return (
    <ol className="timeline">
      {dated.map((o) => {
        const { days, status } = statusOf(o, now);
        return (
          <li key={o.id}>
            <a href={o.url} target="_blank" rel="noopener noreferrer">
              <span className="tl-name">{o.title}</span>
              <span className="tl-track" aria-hidden="true"><span className={`tl-bar is-${status}`} style={{ width: `${Math.max(2, (days! / max) * 100)}%` }} /></span>
              <span className="tl-date">{formatDate(o.deadline!, lang, true)}<small>{days === 0 ? t("today") : `${days} ${t(days === 1 ? "day" : "days")}`}</small></span>
            </a>
          </li>
        );
      })}
    </ol>
  );
}
