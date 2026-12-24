"use client";
// Tells every button where it was touched, so its gold floods out from that very spot (see .btn in globals.css).
// One listener for the whole site. A tap is short, so the flood is held for a moment after the finger leaves.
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
    const over = (e: PointerEvent) => { if (e.pointerType === "mouse" && !(e.relatedTarget as Element | null)?.closest?.(".btn")) at(e); };
    const down = (e: PointerEvent) => {
      const b = at(e);
      if (!b) return;
      b.setAttribute("data-hit", "");
      setTimeout(() => b.removeAttribute("data-hit"), 650);
    };
    const touch = () => {}; // iPhones only show the pressed state when someone listens for touches
    document.addEventListener("pointerover", over, { passive: true });
    document.addEventListener("pointerdown", down, { passive: true });
    document.addEventListener("touchstart", touch, { passive: true });
    return () => { document.removeEventListener("pointerover", over); document.removeEventListener("pointerdown", down); document.removeEventListener("touchstart", touch); };
  }, []);
  return null;
}
