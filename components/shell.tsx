"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useApp } from "./app";
import type { Key } from "@/lib/i18n";

const ICONS: Record<string, string> = {
  "/panel": "M4 4h7v9H4zM13 4h7v5h-7zM13 11h7v9h-7zM4 15h7v5H4z",
  "/asistente": "M4 5h16v11H9l-5 4zM8 10h8",
  "/oportunidades": "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM15.5 8.500l-2 5-5 2 2-5z",
  "/ecosistema": "M6 6m-2.500 0a2.500 2.500 0 1 0 5 0a2.500 2.500 0 1 0-5 0M18 9m-2.500 0a2.500 2.500 0 1 0 5 0a2.500 2.500 0 1 0-5 0M9 18m-2.500 0a2.500 2.500 0 1 0 5 0a2.500 2.500 0 1 0-5 0M8.500 6.500l7 2M6.500 8.500l2 7M16 11l-5.500 5",
  "/perfil": "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 20c1.500-4 4.500-5.500 8-5.500s6.500 1.500 8 5.500",
};
const NAV: [string, Key][] = [["/panel","nav_panel"],["/asistente","nav_assistant"],["/oportunidades","nav_opps"],["/ecosistema","nav_eco"],["/perfil","nav_profile"]];

export function Mark() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
      <circle cx="14" cy="14" r="13" fill="none" stroke="currentColor" strokeOpacity=".25" />
      <path d="M8 4c9 4 9 8 4 11s-2 6 5 9" fill="none" stroke="var(--jade)" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="8" cy="4" r="2.4" fill="var(--sun)" /><circle cx="17" cy="24" r="2.4" fill="var(--sun)" />
    </svg>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const { t, lang, setLang } = useApp();
  const path = usePathname();
  const home = path === "/";
  return (
    <>
      <a className="skip" href="#main">{t("skip")}</a>
      <header className="top">
        <Link href="/" className="brand"><Mark /><span className="brand-long">{t("brand")}</span><span className="brand-short">{t("brandShort")}</span></Link>
        <nav className="topnav" aria-label="Principal">
          {NAV.map(([href, key]) => (
            <Link key={href} href={href} aria-current={path === href ? "page" : undefined}>{t(key)}</Link>
          ))}
        </nav>
        <div className="lang" role="group" aria-label={t("langSwitch")}>
          {(["es", "en"] as const).map((l) => (
            <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)}>{l === "es" ? "ES" : "EN"}</button>
          ))}
        </div>
      </header>
      <main id="main" className={home ? "" : "page"}>{children}</main>
      <footer className="foot">{t("footer_note")}</footer>
      <nav className="tabbar" aria-label="Principal">
        {NAV.map(([href, key]) => (
          <Link key={href} href={href} aria-current={path === href ? "page" : undefined}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[href]} /></svg>
            <span>{t(key)}</span>
          </Link>
        ))}
      </nav>
    </>
  );
}
