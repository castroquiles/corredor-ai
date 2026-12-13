"use client";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { Lang } from "@/lib/catalog";
import { DICT, type Key } from "@/lib/i18n";
import { EMPTY_PROFILE, type Profile } from "@/lib/match";
import { parseProfile } from "@/lib/request";

interface Stored { lang: Lang; profile: Profile; saved: string[]; done: string[]; }
const INITIAL: Stored = { lang: "es", profile: EMPTY_PROFILE, saved: [], done: [] };
const KEY = "corredor.v1";

interface Ctx extends Stored {
  ready: boolean;
  t: (k: Key) => string;
  setLang: (l: Lang) => void;
  setProfile: (p: Profile) => void;
  toggleSaved: (id: string) => void;
  toggleDone: (id: string) => void;
  erase: () => void;
}
const AppContext = createContext<Ctx | null>(null);
export const useApp = () => useContext(AppContext)!;

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Stored>(INITIAL);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || "null");
      if (raw) {
        const list = (x: unknown) => (Array.isArray(x) ? x.filter((v): v is string => typeof v === "string") : []);
        setState({
          lang: raw.lang === "en" ? "en" : "es",
          profile: { ...parseProfile(raw.profile), name: String(raw.profile?.name ?? "").slice(0, 60) },
          saved: list(raw.saved), done: list(raw.done),
        });
      }
    } catch { /* storage blocked or corrupt: keep defaults */ }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    document.documentElement.lang = state.lang;
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage unavailable */ }
  }, [state, ready]);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(""), 2600);
    return () => clearTimeout(id);
  }, [toast]);

  const t = useCallback((k: Key) => DICT[state.lang][k], [state.lang]);
  const flip = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

  return (
    <AppContext.Provider value={{
      ...state, ready, t,
      setLang: (lang) => setState((s) => ({ ...s, lang })),
      setProfile: (profile) => setState((s) => ({ ...s, profile })),
      toggleSaved: (id) => {
        setToast(t(state.saved.includes(id) ? "toast_removed" : "toast_saved"));
        setState((s) => ({ ...s, saved: flip(s.saved, id) }));
      },
      toggleDone: (id) => setState((s) => ({ ...s, done: flip(s.done, id) })),
      erase: () => { setState((s) => ({ ...INITIAL, lang: s.lang })); setToast(t("toast_deleted")); },
    }}>
      {children}
      <div className="toast" role="status" aria-live="polite" data-on={!!toast}>{toast}</div>
    </AppContext.Provider>
  );
}

/** Current time, null during server rendering so markup stays consistent. */
export function useNow(every = 60_000) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), every);
    return () => clearInterval(id);
  }, [every]);
  return now;
}
