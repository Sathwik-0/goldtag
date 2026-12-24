"use client";
// Nine doubts, nine ads. Laptops: the screen holds still and takes the colour of each ad as you scroll through the
// list; a click on a doubt goes straight to it. Phones and calm mode: a strip of cards, the doubt over its ad.
import { useRef, useState } from "react";
import { openings, type AdId } from "@/content/oddbone";
import { workPage, type Piece } from "@/content/work";
import { PieceLink } from "./Art";
import { clamp, useScrub } from "./useScrub";

export default function Doubts({ pieces }: { pieces: Piece[] }) {
  const root = useRef<HTMLElement>(null);
  const [on, setOn] = useState(0);
  const n = pieces.length;
  useScrub(root, (p) => setOn(Math.min(n - 1, Math.floor(clamp(p) * n))), "(min-width: 900px) and (min-height: 480px)");
  const go = (i: number) => {
    const el = root.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    window.scrollTo({ top: r.top + window.scrollY + ((i + 0.5) / n) * (r.height - window.innerHeight), behavior: "smooth" });
  };
  const c = openings[pieces[on].id as AdId];
  return (
    <section ref={root} className="wk-doubts" data-bar={"dark" in c ? "dark" : undefined} aria-label={workPage.doubts.label}
      style={{ "--bg": c.bg, "--fg": c.ink } as React.CSSProperties}>
      <div className="wk-doubts__screen">
        <p className="label wk-doubts__label">{workPage.doubts.label}</p>
        <ol className="wk-doubts__list">
          {pieces.map((x, i) => {
            const k = openings[x.id as AdId];
            return (
              <li key={x.id} data-on={i === on ? "" : undefined} data-past={i <= on ? "" : undefined} style={{ "--card": k.bg, "--card-ink": k.ink, "--i": i } as React.CSSProperties}>
                <h3><button type="button" onClick={() => go(i)} aria-current={i === on ? "true" : undefined}>{x.q}</button><span>{x.q}</span></h3>
                <div className="wk-doubts__ad"><PieceLink piece={x} sizes="(max-width: 899px) 80vw, 45vw" /></div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
