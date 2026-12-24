"use client";
// The large view. Any link with data-piece inside opens here: the piece as big as the screen allows, the doubt, what
// the ad does and why. Arrow keys, swipe and buttons move through the same project; Escape closes; the address keeps
// the piece (/work#receipt), so one piece can be sent as a link. Native <dialog>: focus and Escape come with it.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { allPieces, projects, workPage } from "@/content/work";
import { src } from "./Art";
import Loop from "./Loop";

const t = workPage.lens;
export default function Lens({ children }: { children: React.ReactNode }) {
  const box = useRef<HTMLDialogElement>(null);
  const [id, setId] = useState<string | null>(null);
  const set = projects.find((p) => p.pieces.some((x) => x.id === id));
  const i = set ? set.pieces.findIndex((x) => x.id === id) : -1;
  const piece = set?.pieces[i];

  const open = (next: string) => {
    setId(next);
    window.history.replaceState(window.history.state, "", `#${next}`);
    if (!box.current?.open) box.current?.showModal();
    box.current?.scrollTo(0, 0);
  };
  const step = (by: number) => { box.current?.removeAttribute("data-grown"); if (set) open(set.pieces[(i + by + set.pieces.length) % set.pieces.length].id); };

  useEffect(() => {
    const fromAddress = () => {
      const h = window.location.hash.slice(1);
      if (!allPieces.some((x) => x.id === h)) return;
      setId(h);
      if (!box.current?.open) box.current?.showModal();
    };
    fromAddress();
    window.addEventListener("hashchange", fromAddress);
    return () => window.removeEventListener("hashchange", fromAddress);
  }, []);

  const onClick = (e: React.MouseEvent) => {
    const a = (e.target as HTMLElement).closest<HTMLElement>("[data-piece]");
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault();
    const next = a.dataset.piece!, img = a.querySelector("img");
    if (!img || !document.startViewTransition || !document.documentElement.classList.contains("live")) { open(next); return; }
    // the piece itself grows into the large view
    img.style.viewTransitionName = "piece";
    let big: HTMLElement | null = null;
    const vt = document.startViewTransition(() => {
      img.style.viewTransitionName = "";
      box.current?.setAttribute("data-grown", "");
      flushSync(() => open(next));
      big = box.current?.querySelector<HTMLElement>(".wk-lens__art img, .wk-lens__art video") ?? null;
      if (big) big.style.viewTransitionName = "piece";
    });
    vt.finished.catch(() => {}).then(() => { if (big) big.style.viewTransitionName = ""; });
  };
  // the pieces on either side are fetched ahead, so turning the page is instant
  useEffect(() => {
    if (!set) return;
    for (const by of [1, set.pieces.length - 1]) new Image().src = src(set.pieces[(i + by) % set.pieces.length].id);
  }, [set, i]);
  const touch = useRef<{ x: number; y: number } | null>(null);
  return (
    <div onClick={onClick}>
      {children}
      <dialog ref={box} className="wk-lens" aria-label={t.label}
        onClose={() => { box.current?.removeAttribute("data-grown"); setId(null); window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search); }}
        onKeyDown={(e) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); }}
        onTouchStart={(e) => { touch.current = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; }}
        onTouchEnd={(e) => {
          const a = touch.current, b = e.changedTouches[0];
          touch.current = null;
          if (!a || (window.visualViewport?.scale ?? 1) >= 1.05) return; // zoomed in: they are looking around, not turning the page
          const dx = b.clientX, across = Math.abs(dx-a.x), down = Math.abs(b.clientY-a.y);
          if (across >= 56 && across >= 1.6 * down) step(dx < a.x ? 1 : -1);
        }}>
        {piece && set && (
          <>
            <div className="wk-lens__art" key={piece.id} style={{ "--ratio": piece.ratio } as React.CSSProperties}
              onClick={(e) => { if (e.target === e.currentTarget) box.current?.close(); }}>
              {piece.video
                ? <Loop id={piece.video} name={piece.title} ratio={piece.ratio} />
                // eslint-disable-next-line @next/next/no-img-element
                : <img src={src(piece.id)} style={{ aspectRatio: piece.ratio, backgroundImage: `url("${src(piece.id, true)}")` }} alt={`${piece.brand}, ${piece.title}`} />}
            </div>
            <div className="wk-lens__words" aria-live="polite">
              <p className="label wk-lens__brand">{piece.brand}<span>{set.note}</span></p>
              <h2 className="h-section">{piece.q}</h2>
              <h3 className="label">{t.how}</h3>
              <p>{piece.how}</p>
              <h3 className="label">{t.why}</h3>
              <p>{piece.why}</p>
              {set.id === "oddbone" && <p><Link className="link" href={`/oddbone/${piece.id}`}>{t.page}</Link></p>}
            </div>
            <div className="wk-lens__bar label">
              <button type="button" onClick={() => step(-1)}>{t.prev}</button>
              <span>{i + 1} {t.of} {set.pieces.length}</span>
              <button type="button" onClick={() => step(1)}>{t.next}</button>
              <button type="button" className="wk-lens__close" onClick={() => box.current?.close()}>{t.close}</button>
            </div>
          </>
        )}
      </dialog>
    </div>
  );
}
