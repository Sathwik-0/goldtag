"use client";
// Scene 16: five questions slide sideways, the current one large in the centre, the others faded left and right.
// Scroll drives the current question (the story engine sends "gt:q"); buttons, arrow keys and swipes pick one
// (and ask the engine to scroll there with "gt:q-pick"). With no JS or reduced motion it is a plain list.
import { useEffect, useRef, useState } from "react";
import { questions } from "@/content/copy";
import { CropFrame } from "../HairlineLayer";
import ChapterAudit from "./ChapterAudit";

export default function Questions({ end }: { end?: boolean }) {
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const n = questions.items.length;

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const onQ = (e: Event) => setActive((e as CustomEvent<number>).detail);
    el.addEventListener("gt:q", onQ);
    return () => el.removeEventListener("gt:q", onQ);
  }, []);

  const pick = (i: number, focus = false) => {
    const next = Math.max(0, Math.min(n - 1, i));
    setActive(next);
    root.current?.dispatchEvent(new CustomEvent("gt:q-pick", { detail: next, bubbles: true }));
    if (focus) buttons.current[next]?.focus({ preventScroll: true });
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); pick(active + 1, true); }
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); pick(active - 1, true); }
    if (e.key === "Home") { e.preventDefault(); pick(0, true); }
    if (e.key === "End") { e.preventDefault(); pick(n - 1, true); }
  };

  // Touch: a horizontal swipe of 40 px moves one question.
  const start = useRef<{ x: number; y: number } | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") start.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const s = start.current;
    start.current = null;
    if (!s) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    const sideways = Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy);
    if (sideways) pick(dx < 0 ? active + 1 : active - 1);
  };

  return (
    <div className="qs" ref={root} style={{ "--active": active } as React.CSSProperties}>
      <h2 className="h-section qs__head">
        {questions.headingLead} <span className="script qs__script">{questions.headingScript}</span>
      </h2>
      <i className="qs__link" aria-hidden="true" />
      <div className="qs__viewport" onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={() => (start.current = null)}>
        <ol className="qs__list" onKeyDown={onKey}>
          {questions.items.map((it, i) => (
            // a click anywhere on a side card brings it to the middle; the keyboard uses the button inside
            <li key={it.q} className="qs__item" data-on={i === active ? "" : undefined} onClick={i === active ? undefined : () => pick(i)}>
              <CropFrame className="qs__frame" />
              <button
                type="button"
                ref={(b) => { buttons.current[i] = b; }}
                className="qs__q"
                aria-current={i === active ? "true" : undefined}
                tabIndex={i === active ? 0 : -1}
                onClick={(e) => { e.stopPropagation(); pick(i); }}
              >
                {it.q}
              </button>
              <p className="qs__a">{it.a}</p>
            </li>
          ))}
        </ol>
      </div>
      <p className="qs__count label" aria-hidden="true">
        {String(active + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
      </p>
      {end && <ChapterAudit />}
    </div>
  );
}
