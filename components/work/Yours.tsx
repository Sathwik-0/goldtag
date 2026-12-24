"use client";
// The last frame is empty. The visitor writes what stops their own buyers, the paper turns gold, and the words travel
// to the audit form (kept in this tab only, sent only if they send the form).
import Link from "next/link";
import { useId, useState } from "react";
import { topBar } from "@/content/copy";
import { workPage } from "@/content/work";
import { DOUBT_KEY } from "@/lib/doubt";

const w = workPage.blank;
export default function Yours() {
  const [said, setSaid] = useState("");
  const id = useId(), full = said.trim();
  const keep = () => { try { if (full) sessionStorage.setItem(DOUBT_KEY, full); else sessionStorage.removeItem(DOUBT_KEY); } catch { /* private mode: the form simply opens empty */ } };
  return (
    <div className="wk-blank__print" data-full={full ? "" : undefined}>
      <p className="label">{w.line}</p>
      <h2 id={id} className="h-section">{w.title}</h2>
      <textarea aria-labelledby={id} className="wk-blank__say" rows={2} maxLength={90} value={said} placeholder={w.placeholder} enterKeyHint="done"
        onChange={(e) => setSaid(e.target.value.replace(/\n/g, " "))} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); e.currentTarget.blur(); } }} />
      <ul className="wk-blank__tries" aria-label={w.tries}>
        {w.examples.map((x) => <li key={x}><button type="button" onClick={() => setSaid(x)}>{x}</button></li>)}
      </ul>
      <Link href="/contact" className="btn" onClick={keep}>{topBar.auditLong}</Link>
      <p>{full ? w.underFull : w.under}</p>
    </div>
  );
}
