"use client";
import Link from "next/link";
import { AmericasMap } from "@/components/americas-map";
import { useApp } from "@/components/app";
import { Timeline } from "@/components/timeline";
import { CATALOG } from "@/lib/catalog";

const ADOPTION = [["need_large", 27.6], ["need_medium", 12.8], ["need_small", 6.8]] as const;

export default function Home() {
  const { t, lang } = useApp();
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <h1>{t("hero_title")}</h1>
          <p>{t("hero_text")}</p>
          <div className="actions">
            <Link className="btn primary" href="/perfil">{t("hero_cta")}</Link>
            <Link className="btn ghost" href="/oportunidades">{t("hero_cta2")}</Link>
          </div>
        </div>
        <AmericasMap clocks />
      </section>

      <section className="band">
        <div className="band-head"><h2>{t("closing_title")}</h2><p>{t("closing_text")}</p></div>
        <Timeline items={CATALOG} />
      </section>

      <section className="band">
        <h2>{t("how_title")}</h2>
        <ol className="steps">
          {([1, 2, 3] as const).map((n) => (
            <li key={n}><span aria-hidden="true">{n}</span><h3>{t(`how${n}`)}</h3><p>{t(`how${n}t`)}</p></li>
          ))}
        </ol>
      </section>

      <section className="band need">
        <div className="band-head"><h2>{t("need_title")}</h2><p>{t("need_text")}</p></div>
        <div>
          {ADOPTION.map(([key, v]) => (
            <div className="meter" key={key}>
              <span>{t(key)}</span>
              <span className="meter-track" aria-hidden="true"><span style={{ width: `${v}%` }} /></span>
              <strong>{v.toLocaleString(lang)}%</strong>
            </div>
          ))}
          <p className="muted small">
            <a href="https://www.cepal.org/en/pressreleases/ilia-2026-latin-america-and-caribbean-must-take-ownership-artificial-intelligence" target="_blank" rel="noopener noreferrer">{t("need_source")}</a>
          </p>
        </div>
      </section>

      <section className="band partners">
        <h2>{t("eco_band")}</h2>
        <p>
          <a href="https://github.com/GENIA-Americas">GENIA Americas</a>
          <a href="https://www.racefor.ai">RaceFor.AI</a>
          <a href="https://www.glapagos.com">Glápagos</a>
          <a href="https://github.com/GENIA-Americas/ai-corridor-of-the-americas">AI Corridor</a>
        </p>
      </section>
    </>
  );
}
