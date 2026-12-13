"use client";
import Link from "next/link";
import { useApp, useNow } from "@/components/app";
import { CATALOG } from "@/lib/catalog";
import { COUNTRIES } from "@/lib/countries";
import { rank } from "@/lib/match";
import { INTERESTS, ROLES } from "@/lib/request";

export default function ProfilePage() {
  const { t, lang, profile, setProfile, erase } = useApp();
  const now = useNow();
  const count = now ? rank(CATALOG, profile, now).length : null;
  const options = Object.entries(COUNTRIES).sort((a, b) => a[1][lang].localeCompare(b[1][lang], lang));

  return (
    <div className="narrow">
      <h1>{t("profile_title")}</h1>
      <p className="muted">{t("profile_text")}</p>
      <form onSubmit={(e) => e.preventDefault()}>
        <label className="field">{t("p_name")}
          <input value={profile.name} maxLength={60} autoComplete="given-name" onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
        </label>
        <label className="field">{t("p_country")}
          <select value={profile.country} onChange={(e) => setProfile({ ...profile, country: e.target.value })}>
            <option value="">{t("p_country_ph")}</option>
            {options.map(([c, n]) => <option key={c} value={c}>{n[lang]}</option>)}
          </select>
        </label>
        <fieldset><legend>{t("p_role")}</legend>
          <div className="chips">
            {ROLES.map((r) => <button type="button" key={r} className="chip" aria-pressed={profile.role === r} onClick={() => setProfile({ ...profile, role: profile.role === r ? "" : r })}>{t(`ro_${r}`)}</button>)}
          </div>
        </fieldset>
        <fieldset><legend>{t("p_interests")}</legend>
          <div className="chips">
            {INTERESTS.map((i) => {
              const on = profile.interests.includes(i);
              return <button type="button" key={i} className="chip" aria-pressed={on} onClick={() => setProfile({ ...profile, interests: on ? profile.interests.filter((x) => x !== i) : [...profile.interests, i] })}>{t(`in_${i}`)}</button>;
            })}
          </div>
        </fieldset>
      </form>
      <div className="result panel" aria-live="polite">
        <p><strong>{count ?? ""}</strong> {t("p_matches")}</p>
        <Link className="btn primary" href="/panel">{t("p_see")}</Link>
        <button type="button" className="btn ghost" onClick={erase}>{t("p_delete")}</button>
      </div>
    </div>
  );
}
