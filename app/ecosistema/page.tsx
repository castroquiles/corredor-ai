"use client";
import { useState } from "react";
import { AmericasMap } from "@/components/americas-map";
import { useApp } from "@/components/app";
import { Row } from "@/components/opportunity";
import { CATALOG } from "@/lib/catalog";
import { COUNTRIES } from "@/lib/countries";
import type { Key } from "@/lib/i18n";

const INITIATIVES: [string, string, Key][] = [
  ["GENIA Americas", "https://github.com/GENIA-Americas", "i_genia"],
  ["RaceFor.AI", "https://www.racefor.ai", "i_race"],
  ["Glápagos", "https://www.glapagos.com", "i_glapagos"],
  ["AmeriNLI", "https://github.com/GENIA-Americas/multimodal-ai-americas", "i_ameri"],
  ["H.Res.836", "https://www.congress.gov/bill/119th-congress/house-resolution/836", "i_hres"],
];

export default function Ecosystem() {
  const { t, lang, profile } = useApp();
  const [picked, setPicked] = useState("");
  const code = picked || profile.country || "CO";
  const included = CATALOG.filter((o) => o.countries === "all" || (Array.isArray(o.countries) && o.countries.includes(code)));
  const unstated = CATALOG.filter((o) => o.countries === null);
  const options = Object.entries(COUNTRIES).sort((a, b) => a[1][lang].localeCompare(b[1][lang], lang));

  return (
    <>
      <h1>{t("eco_title")}</h1>
      <p className="muted">{t("eco_text")}</p>
      <div className="explorer">
        <div className="explorer-map"><AmericasMap selected={code} onSelect={setPicked} /></div>
        <div>
          <label className="field">{t("eco_country")}
            <select value={code} onChange={(e) => setPicked(e.target.value)}>
              {options.map(([c, n]) => <option key={c} value={c}>{n[lang]}</option>)}
            </select>
          </label>
          <section className="panel">
            <h2>{t("eco_opps")} <span className="count">{included.length}</span></h2>
            {included.map((o) => <Row key={o.id} o={o} compact />)}
          </section>
          <details className="panel">
            <summary>{t("eco_unstated")} ({unstated.length})</summary>
            {unstated.map((o) => <Row key={o.id} o={o} compact />)}
          </details>
        </div>
      </div>
      <h2>{t("eco_init")}</h2>
      <ul className="inits">
        {INITIATIVES.map(([name, url, key]) => (
          <li key={name}><a href={url} target="_blank" rel="noopener noreferrer">{name}</a><p>{t(key)}</p></li>
        ))}
      </ul>
    </>
  );
}
