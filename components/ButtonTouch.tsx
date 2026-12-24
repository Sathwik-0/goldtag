"use client";
// Tells every button where it was touched, so its gold floods out from that very spot (see .btn in globals.css).
// With a mouse the button also leans a few pixels toward the pointer, its tag swings away from the side you came in by,
// and the gold drains out through the spot you leave by. One listener for the whole site. A tap is short, so the flood is held for a moment after the finger leaves.
import { useEffect } from "react";

export default function ButtonTouch() {
  useEffect(() => {
    const at = (e: PointerEvent) => {
      const b = (e.target as Element | null)?.closest?.<HTMLElement>(".btn");
      if (!b) return null;
      const r = b.getBoundingClientRect();
      b.style.setProperty("--bx", `${Math.round(e.clientX-r.left)}px`);
      b.style.setProperty("--by", `${Math.round(e.clientY-r.top)}px`);
      return b;
    };
    let on: HTMLElement | null = null, box = new DOMRect();
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const over = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const b = (e.target as Element | null)?.closest?.<HTMLElement>(".btn") ?? null;
      if (b === on) return;
      if (on) { on.style.removeProperty("--mx"); on.style.removeProperty("--my"); }
      on = b;
      if (!b) return;
      at(e);
      box = b.getBoundingClientRect();
      b.style.setProperty("--way", e.clientX < box.left + box.width / 2 ? "-1" : "1");
    };
    const lean = (e: PointerEvent) => {
      if (!on || e.pointerType !== "mouse" || calm.matches) return;
      const pull = (d: number, m: number) => `${Math.max(-m, Math.min(m, d / 7)).toFixed(1)}px`;
      on.style.setProperty("--mx", pull(e.clientX - box.left - box.width / 2, 8));
      on.style.setProperty("--my", pull(e.clientY - box.top - box.height / 2, 4));
    };
    const out = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && on && !on.contains(e.relatedTarget as Node | null)) at(e);
    };
    const down = (e: PointerEvent) => {
      const b = at(e);
      if (!b) return;
      b.setAttribute("data-hit", "");
      setTimeout(() => b.removeAttribute("data-hit"), 650);
    };
    const touch = () => {}; // iPhones only show the pressed state when someone listens for touches
    document.addEventListener("pointerover", over, { passive: true });
    document.addEventListener("pointermove", lean, { passive: true });
    document.addEventListener("pointerout", out, { passive: true });
    document.addEventListener("pointerdown", down, { passive: true });
    document.addEventListener("touchstart", touch, { passive: true });
    return () => { document.removeEventListener("pointerover", over); document.removeEventListener("pointermove", lean); document.removeEventListener("pointerout", out); document.removeEventListener("pointerdown", down); document.removeEventListener("touchstart", touch); };
  }, []);
  return null;
}
