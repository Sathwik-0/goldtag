"use client";
// The wall of posters. Each poster is pasted up once, in under a second, when it comes on screen, and then stays whole.
// It never follows the scroll, so stopping anywhere never leaves a poster cut (Athindra, 2026-12-24).
import { useEffect, useRef } from "react";

export default function Paste({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const ul = ref.current;
    if (!ul || !document.documentElement.classList.contains("live")) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.removeAttribute("data-wait");
      io.unobserve(e.target);
    }), { threshold: 0.2 });
    for (const li of ul.children) {
      if (li.getBoundingClientRect().top < window.innerHeight) continue; // already seen: leave it up
      li.setAttribute("data-wait", "");
      io.observe(li);
    }
    return () => { io.disconnect(); for (const li of ul.children) li.removeAttribute("data-wait"); };
  }, []);
  return <ul ref={ref}>{children}</ul>;
}
