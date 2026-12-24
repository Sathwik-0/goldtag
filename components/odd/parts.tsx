"use client";
// Pieces shared by the nine openings (Tops.tsx) and the sections under them (Landing.tsx).
import { useEffect, useRef, useState } from "react";
import { asset } from "@/lib/story/asset";
import { odd, type Opening } from "@/content/oddbone";

export const usd = (n: number) => (n < 1 ? `${Math.round(n * 100)}¢` : `$${n.toFixed(2)}`);

// browser commands: these buttons open and close their dialog even before the script has loaded, or without it
export const opens = (id: string) => ({ command: "show-modal", commandfor: id });
export const closes = (id: string) => ({ command: "close", commandfor: id });
export const outside = (e: React.MouseEvent<HTMLDialogElement>) => { if (e.target === e.currentTarget) e.currentTarget.close(); };

/* eslint-disable @next/next/no-img-element */
export function Pic({ name, w, h, alt = "", className, eager }: { name: string; w: number; h: number; alt?: string; className?: string; eager?: boolean }) {
  return <img src={asset(`/oddbone/${name}.webp`)} width={w} height={h} alt={alt} className={className} decoding="async"
    loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} draggable={false} />;
}

export const day = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const plus = (from: string, n: number) => { const [y, m, d] = from.split("-").map(Number); return new Date(y, m - 1, d + n); };

// Lines drawn with a marker: every one a little uneven. One drawing for the wide board, one for the tall one.
export function line(a: [number, number], b: [number, number], k: number) {
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
  const nx = -dy / len, ny = dx / len; // across the line
  const at = (t: number, o: number) => [a[0] + dx * t + nx * o, a[1] + dy * t + ny * o].map((v) => v.toFixed(1)).join(" ");
  const w = (n: number) => 3.6 * Math.sin(k * 2.4 + n * 1.9);
  return `M${at(-0.006, w(0))} C${at(0.3, w(1))} ${at(0.62, w(2))} ${at(1.004, w(3))}`;
}
export function Grid({ cols, rows, className }: { cols: number; rows: number; className: string }) {
  const W = cols * 250, H = rows * 250;
  const all = [
    ...Array.from({ length: rows + 1 }, (_, i) => line([0, i * 250], [W, i * 250], i + 1)),
    ...Array.from({ length: cols + 1 }, (_, i) => line([i * 250, 0], [i * 250, H], i + 7)),
  ];
  return <svg className={`board__grid ${className}`} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">{all.map((d, i) => <path key={d} d={d} data-thin={i % 3 === 1 || undefined} vectorEffect="non-scaling-stroke" />)}</svg>;
}

export function useWeek8() {
  const t = odd.week8;
  const [start, setStart] = useState(""); // the day of his first chew, chosen by the owner
  useEffect(() => {
    const id = setTimeout(() => setStart((s) => s || iso(new Date())));
    return () => clearTimeout(id);
  }, []);
  const save = () => {
    const from = start || iso(new Date());
    const f = (n: number) => iso(plus(from, n)).replace(/-/g, "");
    const esc = (s: string) => s.replace(/,/g, "\\,");
    const now = new Date();
    const stamp = `${now.toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`;
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:Oddbone concept", "BEGIN:VEVENT", `UID:week8.${now.getTime()}@oddbone.concept`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${f(49)}`, `DTEND;VALUE=DATE:${f(50)}`,
      `SUMMARY:${esc(t.calTitle)}`, `DESCRIPTION:${esc(t.calNote)}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    const l = document.createElement("a");
    l.href = url;
    l.download = "week-8.ics";
    l.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };
  return { start, setStart, save };
}

// Five star shaped holes. Anyone can press one, and it will not stay: nobody has tried a chew yet.
export function StarCard() {
  const t = odd.review;
  const [n, setN] = useState(0);
  const [fell, setFell] = useState(0); // how many just dropped out again
  const [nice, setNice] = useState(false); // the reply waits until they have landed
  const drop = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(drop.current), []);
  const give = (k: number) => {
    clearTimeout(drop.current);
    setFell(0);
    setNice(false);
    setN(k);
    drop.current = setTimeout(() => { setN(0); setFell(k); drop.current = setTimeout(() => setNice(true), 620 + k * 40); }, 950);
  };
  return (
    <div className="rev__card">
      <Pic name="rev0" w={1500} h={850} />
      {[1, 2, 3, 4, 5].map((k) => <span key={k} className="rev__fill" data-on={k <= n || undefined} data-fell={k <= fell || undefined} style={{ "--k": k } as React.CSSProperties}><Pic name="rev1" w={1500} h={850} /></span>)}
      <p className="rev__who">{t.who}</p>
      <div className="rev__stars">
        {t.stars.map((s, i) => <button key={s} type="button" aria-label={`${t.star} ${s}`} onClick={() => give(i + 1)} />)}
      </div>
      <p className="rev__say" role="status">{nice ? t.nice : t.blank}</p>
    </div>
  );
}

// The cancel button. It really presses, and it works every time.
export function CancelPush() {
  const t = odd.cancel;
  const [down, setDown] = useState(false);
  const [done, setDone] = useState(false);
  const at = useRef(0); // a double tap must not switch it straight back
  return (
    <>
      <button type="button" className="push" aria-label={done ? t.done : t.label} data-down={down || undefined} data-alt={done || undefined}
        onPointerDown={() => setDown(true)} onPointerUp={() => setDown(false)} onPointerLeave={() => setDown(false)} onPointerCancel={() => setDown(false)}
        onClick={(e) => { if (e.timeStamp - at.current < 600) return; at.current = e.timeStamp; setDone((d) => !d); }}>
        <span className="push__face" aria-hidden="true">{t.face[0]}<small>{t.face[1]}</small></span>
        <Pic name="cancel0" w={1500} h={792} className="up" /><Pic name="cancel1" w={1500} h={792} className="dn" /><Pic name="done0" w={1500} h={792} className="ok" />
      </button>
      <p className="can__dare" role="status">{done ? `${t.done} ${t.again}` : t.dare}</p>
    </>
  );
}

// what every opening has: the headline and the big button
export type In = { open: Opening; order: () => void };
export const Head = ({ open }: { open: Opening }) => <h1 id="top-h">{open.head.map((l) => <span key={l}>{l} </span>)}</h1>;
export function Cta({ order, note = true }: { order: () => void; note?: boolean }) {
  return <button type="button" id="hero-cta" className="go go--big" {...opens("order")} onClick={order}>{odd.cta}{note && <small>{odd.ctaNote}</small>}</button>;
}
