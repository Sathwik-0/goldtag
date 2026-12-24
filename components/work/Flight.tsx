"use client";
// The opening: the work hangs on gold threads in the dark around one sentence, and scrolling flies you through it.
// Each piece has a place on a ring and a depth; its size and distance from the centre both come from that depth.
// Without scripts or with reduced motion the pieces simply hang there (positions from CSS variables).
import { useEffect, useRef } from "react";
import { workPage, projects } from "@/content/work";
import { src } from "./Art";
import { clamp, smooth, useScrub } from "./useScrub";

// id, place on the ring in degrees (0 right, 90 foot, 180 left, 270 top), height over width
const HUNG: [string, number, number][] = [
  ["found", 205, 1.25], ["sb-globe", 338, 1.333], ["plants", 148, 1.5], ["dc-can", 32, 1.25], ["parrot", 268, 1.5], ["cancel", 96, 1.25],
  ["mattress", 12, 1.5], ["sb-sinks", 172, 1.333], ["receipt", 312, 1.25], ["sofa", 226, 1.5], ["dc-billboard", 62, 1.25], ["flour", 126, 1.5],
  ["grey", 352, 1.5], ["blank-review", 190, 1.25], ["sb-calendar", 284, 1.333], ["running", 40, 1.5],
];
const NEAR = 0.62, FAR = 2.5, GAP = 0.27, FIRST = 1.12;

// `clear` is half the size of the words: a hanging piece never crosses them or their buttons
function place(i: number, cam: number, W: number, H: number, clear: { x: number; y: number }) {
  const d = FIRST + i * GAP - cam;
  if (d < NEAR || d > FAR) return null;
  const tall = W < H;
  // on wide screens the billboard leaves by the side: it is the nearest piece when the room ends and must not hang over the next words
  const a = ((!tall && HUNG[i][0] === "dc-billboard" ? 27 : HUNG[i][1]) * Math.PI) / 180;
  // upright screens: above and below the words, never beside them
  const rise = tall ? Math.sign(Math.sin(a)) * Math.max(0.86, Math.abs(Math.sin(a))) : Math.sin(a);
  const h = (tall ? 0.33 : 0.5) * H, w = h / HUNG[i][2];
  let x = (Math.cos(a) * (tall ? 0.5 : H < 480 ? 0.78 : 0.64) * W) / d, y = (rise * (tall ? 0.53 : 0.8) * H) / d;
  if (tall) y = Math.sign(y) * Math.max(Math.abs(y), clear.y + h / d / 2);
  else if (Math.abs(rise) < 0.6) x = Math.sign(x) * Math.max(Math.abs(x), Math.min(clear.x + w / d / 2, W / 2 - w / d / 2));
  else if (y > 0) y = Math.max(y, clear.y + h / d / 2);
  return {
    x, y, w, h, s: 1 / d,
    o: smooth(clamp((FAR - d) / 0.75)) * clamp((d - NEAR) / 0.16),
  };
}

export default function Flight() {
  const root = useRef<HTMLElement>(null);
  const words = useRef({ at: "", x: 0, y: 0 });
  useScrub(root, (p, el) => {
    const W = window.innerWidth, H = window.innerHeight, cam = p * (HUNG.length - 5) * GAP; // the last few still hang there when the page moves on
    el.style.setProperty("--shade", (1 - smooth(clamp((p - 0.75) / 0.25))).toFixed(2)); // no shadow left behind on the next, lighter section
    const size = `${W}x${H}`;
    if (words.current.at !== size || p === 0) {
      const box = el.querySelector<HTMLElement>(".wk-open__words")!, links = [...box.querySelectorAll("li")].map((l) => l.getBoundingClientRect());
      words.current = { at: size, x: (Math.max(...links.map((r) => r.right)) - Math.min(...links.map((r) => r.left))) / 2 + 18, y: box.offsetHeight / 2 + 16 };
    }
    el.querySelectorAll<HTMLElement>(".wk-hung").forEach((c, i) => {
      const at = place(i, cam, W, H, words.current);
      if (!at) { c.style.visibility = "hidden"; return; }
      Object.assign(c.style, {
        visibility: "visible", width: `${at.w.toFixed(0)}px`, height: `${at.h.toFixed(0)}px`, opacity: at.o.toFixed(3), zIndex: String(100 - i),
        transform: `translate(-50%,-50%) translate(${at.x.toFixed(1)}px,${at.y.toFixed(1)}px) scale(${at.s.toFixed(4)})`,
      });
      c.dataset.s = at.s.toFixed(3);
      c.toggleAttribute("data-up", at.y < -0.1 * H || Math.abs(at.x) > 0.34 * W); // no thread runs down behind the words
    });
  });
  // the room answers the mouse a little: near pieces move more than far ones
  useEffect(() => {
    const el = root.current;
    if (!el || !document.documentElement.classList.contains("live") || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const cards = [...el.querySelectorAll<HTMLElement>(".wk-hung")];
    let raf = 0, tx = 0, ty = 0, x = 0, y = 0;
    const tick = () => {
      x += (tx - x) * 0.07; y += (ty - y) * 0.07;
      for (const c of cards) { const k = Number(c.dataset.s) || 0; c.style.translate = `${(x * 34 * k * k).toFixed(1)}px ${(y * 22 * k * k).toFixed(1)}px`; }
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.002 ? requestAnimationFrame(tick) : 0;
    };
    const move = (e: PointerEvent) => { tx = 1 - (2 * e.clientX) / window.innerWidth; ty = 1 - (2 * e.clientY) / window.innerHeight; if (!raf) raf = requestAnimationFrame(tick); };
    el.addEventListener("pointermove", move);
    return () => { cancelAnimationFrame(raf); el.removeEventListener("pointermove", move); };
  }, []);
  return (
    <header className="wk-open" ref={root} data-bar="dark">
      <div className="wk-open__screen">
        <div className="wk-open__air" aria-hidden="true">
          {HUNG.map(([id, a, r], i) => {
            const d = FIRST + i * GAP, rad = (a * Math.PI) / 180;
            return (
              <span key={id} className="wk-hung" data-piece={id} data-s={(1 / d).toFixed(3)} data-up={Math.sin(rad) < -0.25 ? "" : undefined}
                style={{ "--x": (Math.cos(rad) * 0.64 / d).toFixed(3), "--y": (Math.sin(rad) * 0.8 / d).toFixed(3), "--s": (1 / d).toFixed(3), "--r": r, "--o": smooth(clamp((FAR - d) / 0.75)).toFixed(2) } as React.CSSProperties}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src(id, true)} alt="" width={720} height={Math.round(720 * r)} decoding="async" loading={i < 7 ? "eager" : "lazy"} />
              </span>
            );
          })}
        </div>
        <div className="wk-open__words">
          <h1 className="h-hero">{workPage.headline}</h1>
          <p className="body-copy">{workPage.line}</p>
          <nav aria-label={workPage.index}>
            <ul className="wk-open__index">
              {projects.map((x) => <li key={x.id}><a href={`#${x.id}`} className="btn btn--chip">{x.name}</a></li>)}
            </ul>
          </nav>
        </div>
      </div>
    </header>
  );
}
