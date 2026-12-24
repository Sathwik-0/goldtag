"use client";
// The pet posters as a room: a lit plaster wall you walk along as you scroll, the thought written on the wall beside
// each print. Phones and calm mode swipe along the same wall.
import { useRef } from "react";
import type { Project } from "@/content/work";
import { PieceLink, Tag } from "./Art";
import { clamp, useScrub } from "./useScrub";

const WIDE = "(min-width: 900px) and (min-height: 480px)";
export default function Walk({ project }: { project: Project }) {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const room = () => Math.max(0, (track.current?.scrollWidth ?? 0) - window.innerWidth);
  useScrub(root, (p) => {
    const el = track.current;
    if (!el) return;
    const x = clamp((p-0.04) / 0.92) * room();
    el.style.transform = `translate3d(${(x * -1).toFixed(1)}px,0,0)`;
    // each lamp comes on as you reach its print
    el.querySelectorAll<HTMLElement>("li").forEach((li) => li.toggleAttribute("data-lit", li.offsetLeft + li.offsetWidth * 0.62 < x + window.innerWidth));
  }, WIDE);
  // Tab reaches prints further along the wall: walk there
  const onFocus = (e: React.FocusEvent) => {
    const el = root.current, li = (e.target as HTMLElement).closest<HTMLElement>("li");
    if (!el || !li || !window.matchMedia(WIDE).matches || !document.documentElement.classList.contains("live") || !(e.target as HTMLElement).matches(":focus-visible")) return;
    const r = el.getBoundingClientRect(), at = Math.min(1, Math.max(0, (li.offsetLeft - window.innerWidth * 0.3) / Math.max(1, room())));
    window.scrollTo({ top: r.top + window.scrollY + at * (r.height - window.innerHeight), behavior: "instant" });
  };
  return (
    <section ref={root} id={project.id} className="wk-walk" aria-labelledby={`h-${project.id}`} onFocus={onFocus}>
      <div className="wk-walk__screen">
        <div className="wk-walk__track" ref={track}>
          <div className="wk-walk__intro">
            <Tag n={project.n} />
            <h2 id={`h-${project.id}`} className="h-hero">{project.name}</h2>
            <p className="wk-walk__say">{project.doubt}</p>
            <p className="body-copy">{project.intro}</p>
            <p className="label">{project.note}</p>
          </div>
          <ul className="wk-walk__prints">
            {project.pieces.map((x) => (
              <li key={x.id}>
                <h3>{x.q}</h3>
                <div className="wk-print"><PieceLink piece={x} sizes="(max-width: 899px) 76vw, 40vw" /></div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
