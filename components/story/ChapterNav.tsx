"use client";
// A slim chapter indicator for the home story: I to V, the current chapter marked.
// It shows only inside the five chapters (not on the arrival or the footer), follows the scene under the
// middle of the screen, and each numeral jumps to the start of its chapter. The current chapter shows its name,
// and any other opens to its name under the mouse or the Tab key, so the numerals explain themselves. Its tone
// follows the top bar, which the story turns dark only once the sky really is. Works with or without the canvas.
import { useEffect, useState } from "react";
import { chapters } from "@/content/copy";

const ITEMS = [
  { id: "method", n: "I", href: "#s02", name: chapters.method },
  { id: "work", n: "II", href: "#s08", name: chapters.work },
  { id: "terms", n: "III", href: "#s13", name: chapters.terms },
  { id: "questions", n: "IV", href: "#s16", name: chapters.questions },
  { id: "audit", n: "V", href: "#audit", name: chapters.audit },
] as const;

export default function ChapterNav() {
  const [current, setCurrent] = useState<string>("arrival");
  const [tone, setTone] = useState("light");

  useEffect(() => {
    const sections = [...document.querySelectorAll<HTMLElement>(".scene[data-chapter]")];
    if (!sections.length || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const s = e.target as HTMLElement;
          setCurrent(s.dataset.chapter ?? "arrival");
        }
      },
      // a one pixel line across the middle of the screen: the scene on it is the current one
      { rootMargin: "-50% 0px -50% 0px" },
    );
    sections.forEach((s) => io.observe(s));
    const bar = document.getElementById("topbar");
    const follow = () => setTone(bar?.dataset.tone ?? "light");
    const mo = new MutationObserver(follow);
    if (bar) mo.observe(bar, { attributes: true, attributeFilter: ["data-tone"] });
    follow();
    return () => { io.disconnect(); mo.disconnect(); };
  }, []);

  const inside = ITEMS.some((it) => it.id === current);
  return (
    <nav className="chapters" aria-label="Chapters" data-tone={tone} data-off={inside ? undefined : ""}>
      <ol className="chapters__list">
        {ITEMS.map((it) => (
          <li key={it.id}>
            <a href={it.href} className="chapters__link label" aria-current={it.id === current ? "location" : undefined}>
              <span className="chapters__n">{it.n}</span>
              <span className="chapters__name"><span>{it.name}</span></span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
