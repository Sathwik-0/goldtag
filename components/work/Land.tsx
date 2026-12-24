"use client";
// The section stands on the ad's own ink colour, so the page in its paper colour always stands out from it.
// Pick an ad and the landing page beside it opens on the same doubt: real captures of the nine openings of /oddbone.
import Link from "next/link";
import { useState } from "react";
import { openings, type AdId } from "@/content/oddbone";
import { workPage, type Piece } from "@/content/work";
import { asset } from "@/lib/story/asset";
import { src } from "./Art";

const w = workPage.landing;
export default function Land({ pieces, to }: { pieces: Piece[]; to: string }) {
  const [on, setOn] = useState<AdId>("found");
  // the ground the last ad left behind, and where the new one was touched: its colour washes out from there
  const [wash, setWash] = useState<{ was: string; at: string } | null>(null);
  const c = openings[on];
  const pick = (id: AdId, b: HTMLElement) => {
    if (id === on) return;
    const all = b.closest(".wk-landing")!.getBoundingClientRect(), r = b.getBoundingClientRect();
    setWash({ was: c.ink, at: `${Math.round(r.left+r.width/2-all.left)}px ${Math.round(r.top+r.height/2-all.top)}px` });
    setOn(id);
    if (wash) return;
    const p = window.matchMedia("(max-width: 899px) and (orientation: portrait)").matches ? "-p" : "";
    setTimeout(() => pieces.forEach((x) => { new Image().src = asset(`/work/land/${x.id}${p}.webp`); }), 600); // the others are ready when wanted
  };
  return (
    <div className="wk-landing" style={{ "--bg": c.ink, "--was": wash?.was ?? c.ink, "--at": wash?.at, "--to": to } as React.CSSProperties}>
    <span key={`${on}-wash`} className="wk-land__wash" data-go={wash ? "" : undefined} aria-hidden="true" />
    <div className="wk-melt wk-melt--rise" aria-hidden="true" />
    <section className="wk-land" aria-labelledby="h-land" data-bar={!("dark" in c) ? "dark" : undefined} style={{ "--bg": c.ink, "--fg": c.bg, "--page": c.bg, "--to": to } as React.CSSProperties}>
      <div className="wk-land__words">
        <h3 id="h-land" className="h-section">{w.title}</h3>
        <p className="body-copy">{w.body}</p>
        <ul aria-label={w.pick}>
          {pieces.map((x) => (
            <li key={x.id}>
              <button type="button" aria-pressed={x.id === on} aria-label={x.q} onClick={(e) => pick(x.id as AdId, e.currentTarget)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src(x.id, true)} alt="" width={72} height={90} loading="lazy" decoding="async" />
              </button>
            </li>
          ))}
        </ul>
        <Link href={`/oddbone/${on}`} className="btn">{w.button}</Link>
      </div>
      <div className="wk-land__pic">
        <p className="label" aria-live="polite">{pieces.find((x) => x.id === on)!.q}</p>
        <Link href={`/oddbone/${on}`}>
        <picture key={on}>
          <source media="(max-width: 899px) and (orientation: portrait)" srcSet={asset(`/work/land/${on}-p.webp`)} width={780} height={1998} />
          <img src={asset(`/work/land/${on}.webp`)} alt={`${c.head.join(" ")} ${c.body}`} width={1200} height={750} loading="lazy" decoding="async" />
        </picture>
        </Link>
      </div>
    </section>
    <div className="wk-melt" aria-hidden="true" />
    </div>
  );
}
