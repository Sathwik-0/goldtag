"use client";
// The 404 painting: it leans a few pixels toward the pointer, and the light runs once over the tag on the dog's collar.
// The box keeps the painting's own shape, so the glint stays on the tag at every screen size. Nothing is repainted.
import { useEffect, useRef } from "react";
import StillPicture from "./story/StillPicture";

export default function NopeArt({ alt }: { alt: string }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    let raf = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        if (!box.current) return;
        const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
        box.current.style.transform = `translate(calc(-50% + ${(-x * 18).toFixed(1)}px), calc(-50% + ${(-y * 12).toFixed(1)}px)) scale(1.025)`;
      });
    };
    addEventListener("pointermove", move, { passive: true });
    return () => { removeEventListener("pointermove", move); cancelAnimationFrame(raf); };
  }, []);
  // tap the tag on the collar and the light runs over it again
  useEffect(() => {
    const tap = (e: PointerEvent) => {
      const g = box.current?.querySelector<HTMLElement>(".nope__glint"), r = g?.getBoundingClientRect();
      if (!g || !r || (e.target as Element).closest("a, button") || e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
      g.getAnimations({ subtree: true }).forEach((a) => { a.currentTime = 900; a.play(); });
    };
    addEventListener("pointerdown", tap, { passive: true });
    return () => removeEventListener("pointerdown", tap);
  }, []);
  return (
    <div ref={box} className="nope__art">
      <StillPicture name="nope" alt={alt} priority />
      <span className="nope__glint" aria-hidden="true" />
    </div>
  );
}
