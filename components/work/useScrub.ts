"use client";
// How far a tall section with a sticky screen inside has been scrolled, 0 to 1, eased a little so wheels feel soft.
// Runs only while the section is on screen and only when motion is welcome (html.live, set before paint).
import { useEffect, useRef, type RefObject } from "react";

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (t: number) => t * t * (3 - 2 * t);

export function useScrub(ref: RefObject<HTMLElement | null>, draw: (p: number, el: HTMLElement) => void, media = "all") {
  const fn = useRef(draw);
  useEffect(() => { fn.current = draw; });
  useEffect(() => {
    const el = ref.current;
    if (!el || !document.documentElement.classList.contains("live")) return;
    const mq = window.matchMedia(media);
    let raf = 0, cur = -1, last = 0, on = false;
    const tick = (now: number) => {
      raf = 0;
      if (!mq.matches) { cur = -1; return; }
      const r = el.getBoundingClientRect(), to = clamp(-r.top / Math.max(1, r.height - window.innerHeight));
      const dt = Math.min(64, now - last || 16);
      last = now;
      cur = cur < 0 || Math.abs(to - cur) < 0.0004 ? to : cur + (to - cur) * (1 - Math.exp(-dt / 85));
      fn.current(cur, el);
      if (cur !== to) raf = requestAnimationFrame(tick);
    };
    const wake = () => { if (on && !raf) raf = requestAnimationFrame(tick); };
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) wake(); }, { rootMargin: "20% 0px" });
    io.observe(el);
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);
    return () => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener("scroll", wake); window.removeEventListener("resize", wake); };
  }, [ref, media]);
}
