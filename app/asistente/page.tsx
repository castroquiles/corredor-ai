"use client";
import { useEffect, useRef, useState } from "react";
import { useApp } from "@/components/app";
import { Row } from "@/components/opportunity";
import { CATALOG } from "@/lib/catalog";
import { MAX_QUESTION } from "@/lib/request";

interface Turn { from: "you" | "ai"; text: string; mode?: "model" | "guided"; }

export default function Assistant() {
  const { t, lang, profile } = useApp();
  const [turns, setTurns] = useState<Turn[]>([]);
  const [ids, setIds] = useState<string[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { if (turns.length) end.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, [turns, busy]);

  async function ask(question: string) {
    if (!question.trim() || busy) return;
    setDraft(""); setBusy(true);
    setTurns((x) => [...x, { from: "you", text: question }]);
    try {
      const res = await fetch("/api/asistente", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, lang, profile: { country: profile.country, role: profile.role, interests: profile.interests } }),
      });
      if (!res.ok) throw new Error(res.status === 429 ? "chat_limit" : "chat_error");
      const data = await res.json();
      setIds(data.ids);
      setTurns((x) => [...x, { from: "ai", text: data.answer, mode: data.mode }]);
    } catch (e) {
      const key = (e as Error).message === "chat_limit" ? "chat_limit" : "chat_error";
      setTurns((x) => [...x, { from: "ai", text: t(key) }]);
    } finally { setBusy(false); }
  }

  return (
    <div className="workspace">
      <section className="chat" aria-label={t("chat_title")}>
        <h1>{t("chat_title")}</h1>
        <p className="muted">{t("chat_intro")}</p>
        <div className="log" aria-live="polite">
          {turns.map((m, i) => (
            <div key={i} className={`bubble ${m.from}`}>
              <p>{m.text}</p>
              {m.mode && <small>{t(m.mode === "model" ? "chat_model" : "chat_guided")}</small>}
            </div>
          ))}
          {busy && <div className="bubble ai" role="status"><span className="sr">{t("chat_thinking")}</span><div className="skeleton line" /><div className="skeleton line short" /></div>}
          <div ref={end} />
        </div>
        {turns.length === 0 && (
          <div className="chips">
            {(["chat_s1", "chat_s2", "chat_s3"] as const).map((k) => <button type="button" className="chip" key={k} onClick={() => ask(t(k))}>{t(k)}</button>)}
          </div>
        )}
        <form className="composer" onSubmit={(e) => { e.preventDefault(); ask(draft); }}>
          <input value={draft} maxLength={MAX_QUESTION} onChange={(e) => setDraft(e.target.value)} placeholder={t("chat_placeholder")} aria-label={t("chat_placeholder")} />
          <button className="btn primary" disabled={busy || !draft.trim()}>{t("chat_send")}</button>
        </form>
        <p className="muted small">{t("chat_privacy")}</p>
      </section>
      <aside className="panel" aria-label={t("chat_results")}>
        <h2>{t("chat_results")}</h2>
        {ids.length === 0 && <p className="muted">{t("chat_results_empty")}</p>}
        {ids.map((id) => CATALOG.find((o) => o.id === id)).filter((o) => !!o).map((o) => <Row key={o.id} o={o} compact />)}
      </aside>
    </div>
  );
}
