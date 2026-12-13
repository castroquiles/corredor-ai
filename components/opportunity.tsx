"use client";
import type { Opportunity } from "@/lib/catalog";
import { statusOf, type Reason } from "@/lib/match";
import { useApp, useNow } from "./app";

export function formatDate(iso: string, lang: string, short = false) {
  return new Intl.DateTimeFormat(lang, { day: "numeric", month: "short", year: short ? undefined : "numeric", timeZone: "UTC" })
    .format(new Date(`${iso.slice(0, 10)}T00:00:00Z`));
}

export function StatusPill({ o }: { o: Opportunity }) {
  const { t } = useApp();
  const now = useNow();
  if (!now) return <span className="pill skeleton" style={{ width: 90 }}>&nbsp;</span>;
  const { status, days } = statusOf(o, now);
  const count = days === null ? "" : days === 0 ? t("today") : `${days} ${t(days === 1 ? "day" : "days")}`;
  return <span className={`pill is-${status}`}>{status === "open" ? count : status === "closing" ? `${t("st_closing")}: ${count}` : t(`st_${status}`)}</span>;
}

export function Row({ o, reasons, compact }: { o: Opportunity; reasons?: Reason[]; compact?: boolean }) {
  const { t, lang, saved, toggleSaved } = useApp();
  const isSaved = saved.includes(o.id);
  return (
    <article className={`row${compact ? " is-compact" : ""}`} data-kind={o.kind}>
      <div className="row-when">
        {o.deadline ? <time dateTime={o.deadline}>{formatDate(o.deadline, lang)}</time> : <span>{t(o.intake === "watch" ? "st_watch" : "st_rolling")}</span>}
        <span className="kind">{t(`k_${o.kind}`)}</span>
      </div>
      <div className="row-body">
        <h3>{o.title}</h3>
        <p className="org">{o.org}</p>
        <p>{o.summary[lang]}</p>
        {o.value && <p className="value">{o.value[lang]}</p>}
        {!compact && <p className="req"><strong>{t("requirements")}:</strong> {o.requirements[lang]}</p>}
        {reasons && reasons.length > 0 && (
          <ul className="reasons">{reasons.map((r) => <li key={r} data-check={r === "checkCountry"}>{t(`r_${r}`)}</li>)}</ul>
        )}
        <p className="prov" data-secondary={o.source === "secondary"}>
          {t(o.source === "official" ? "src_official" : "src_secondary")}. {t("verified")} {formatDate(o.verified, lang)}.
        </p>
      </div>
      <div className="row-act">
        <StatusPill o={o} />
        <a className="btn" href={o.url} target="_blank" rel="noopener noreferrer">{t("source")}</a>
        <button type="button" className="btn ghost" aria-pressed={isSaved} onClick={() => toggleSaved(o.id)}>{t(isSaved ? "saved" : "save")}</button>
      </div>
    </article>
  );
}
