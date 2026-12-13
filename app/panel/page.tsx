"use client";
import Link from "next/link";
import { useApp, useNow } from "@/components/app";
import { Row, StatusPill, formatDate } from "@/components/opportunity";
import { Timeline } from "@/components/timeline";
import { CATALOG, type Kind } from "@/lib/catalog";
import { rank, statusOf } from "@/lib/match";

export default function Panel() {
  const { t, lang, profile, saved, done, toggleDone, ready } = useApp();
  const now = useNow();
  if (!ready || !now) return <div aria-busy="true">{[80, 200, 320].map((h) => <div key={h} className="skeleton" style={{ height: h, marginBottom: 20 }} />)}</div>;

  const matches = rank(CATALOG, profile, now);
  const next = matches.map((m) => m.item).filter((o) => o.deadline).sort((a, b) => a.deadline!.localeCompare(b.deadline!))[0];
  const courses = CATALOG.filter((o) => o.kind === "learning");
  const completed = courses.filter((c) => done.includes(c.id)).length;
  const kinds: Kind[] = ["funding", "fellowship", "competition", "learning"];
  const hasProfile = profile.country || profile.role || profile.interests.length > 0;

  return (
    <>
      <h1>{profile.name ? `${t("panel_hello")}, ${profile.name}` : t("panel_title")}</h1>
      {!hasProfile && <p className="notice">{t("panel_empty")} <Link href="/perfil">{t("completeProfile")}</Link></p>}

      <div className="board">
        <section className="panel next">
          <h2>{t("panel_next")}</h2>
          {next ? (
            <>
              <p className="countdown"><strong>{statusOf(next, now).days}</strong> <span>{t("days")} {t("left")}</span></p>
              <h3>{next.title}</h3>
              <p className="muted">{next.org}, {formatDate(next.deadline!, lang)}</p>
              <a className="btn primary" href={next.url} target="_blank" rel="noopener noreferrer">{t("source")}</a>
            </>
          ) : <p className="muted">{t("panel_none")}</p>}
        </section>

        <section className="panel wide">
          <h2>{t("panel_timeline")}</h2>
          <Timeline items={matches.map((m) => m.item)} />
        </section>

        <section className="panel wide">
          <h2>{t("panel_matches")}</h2>
          {matches.slice(0, 4).map((m) => <Row key={m.item.id} o={m.item} reasons={m.reasons} compact />)}
        </section>

        <div className="stack">
          <section className="panel">
            <h2>{t("panel_saved")}</h2>
            {saved.length === 0 && <p className="muted">{t("panel_saved_empty")}</p>}
            <ul className="list">
              {CATALOG.filter((o) => saved.includes(o.id)).map((o) => (
                <li key={o.id}><a href={o.url} target="_blank" rel="noopener noreferrer">{o.title}</a><StatusPill o={o} /></li>
              ))}
            </ul>
          </section>
          <section className="panel">
            <h2>{t("panel_learn")}</h2>
            <p className="muted">{completed}/{courses.length} {t("panel_learn_done")}</p>
            <progress max={courses.length} value={completed} aria-label={t("panel_learn")} />
            <ul className="list">
              {courses.map((c) => (
                <li key={c.id}>
                  <label><input type="checkbox" checked={done.includes(c.id)} onChange={() => toggleDone(c.id)} /> {c.title}</label>
                  <a href={c.url} target="_blank" rel="noopener noreferrer" aria-label={`${t("source")}: ${c.title}`}>{t("source")}</a>
                </li>
              ))}
            </ul>
          </section>
          <section className="panel">
            <h2>{t("panel_mix")}</h2>
            {kinds.map((k) => {
              const n = CATALOG.filter((o) => o.kind === k).length;
              return (
                <div className="meter" key={k}>
                  <span>{t(`k_${k}`)}</span>
                  <span className="meter-track" aria-hidden="true"><span style={{ width: `${(n / CATALOG.length) * 100}%` }} /></span>
                  <strong>{n}</strong>
                </div>
              );
            })}
          </section>
        </div>
      </div>
    </>
  );
}
