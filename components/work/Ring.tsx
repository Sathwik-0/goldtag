"use client";
// Diet Coke: a sheet of brushed metal with a ring pull in it. Scrolling flies you through the hole of the ring to all
// twelve pieces behind it. The picture is one SVG whose view closes in on the hole, so its edge stays sharp.
import { useRef } from "react";
import { workPage, type Project } from "@/content/work";
import { PieceLink, Tag } from "./Art";
import { clamp, smooth, useScrub } from "./useScrub";

const HOLE = "M-31 8a31 31 0 0 1 62 0v22a31 31 0 0 1-62 0Z"; // centred near 0,19
const BODY = "M-56-44a56 56 0 0 1 112 0v74a56 56 0 0 1-112 0Z";
const CY = 19;

export default function Ring({ project }: { project: Project }) {
  const root = useRef<HTMLElement>(null);
  useScrub(root, (p, el) => {
    const svg = el.querySelector("svg.wk-ring__sheet"), words = el.querySelector<HTMLElement>(".wk-ring__words"), sheet = el.querySelector<HTMLElement>(".wk-ring__front");
    if (!svg || !words || !sheet) return;
    const t = clamp((p - 0.06) / 0.66), z = Math.pow(0.035, smooth(t));
    const h = 420 * z, w = (h * window.innerWidth) / window.innerHeight, up = 40 * (1 - smooth(clamp(t / 0.5)));
    svg.setAttribute("viewBox", [w / -2, CY - h / 2 - up * z, w, h].join(" "));
    words.style.opacity = String(1 - smooth(clamp(t / 0.28)));
    sheet.style.visibility = t >= 1 ? "hidden" : "visible";
  });
  return (
    <section ref={root} id={project.id} className="wk-ring" aria-labelledby={`h-${project.id}`}>
      <div className="wk-ring__screen">
        <div className="wk-ring__wall"><p>{workPage.places}</p><ul>
          {project.pieces.map((x) => <li key={x.id}><PieceLink piece={x} sizes="(max-aspect-ratio: 1/1) 33vw, 17vw" /></li>)}
        </ul></div>
        <div className="wk-ring__front">
          <svg className="wk-ring__sheet" viewBox="-336 -231 672 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <defs>
              <radialGradient id="rg-steel" gradientUnits="userSpaceOnUse" cx="-90" cy="-120" r="620">
                <stop offset="0" stopColor="#fbfbfb" /><stop offset=".3" stopColor="#d5d6d8" /><stop offset=".55" stopColor="#eeeeef" /><stop offset=".8" stopColor="#b9bbbe" /><stop offset="1" stopColor="#9a9da1" />
              </radialGradient>
              <linearGradient id="rg-red" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f5313a" /><stop offset=".5" stopColor="#df0d18" /><stop offset="1" stopColor="#a80811" /></linearGradient>
              <filter id="rg-soft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="9" /></filter>
            </defs>
            <path fillRule="evenodd" fill="url(#rg-steel)" d={`M-3000-3000H3000V3000H-3000Z${HOLE}`} />
            {[86, 120, 158, 200, 246, 296, 350].map((r) => <circle key={r} cx="0" cy="0" r={r} fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth=".7" />)}
            <g clipPath="url(#rg-out)"><path d={`${BODY}${HOLE}`} fillRule="evenodd" fill="#2b2d31" opacity=".32" transform="translate(12 16)" filter="url(#rg-soft)" /></g>
            <clipPath id="rg-out"><path clipRule="evenodd" d={`M-3000-3000H3000V3000H-3000Z${HOLE}`} /></clipPath>
            <path d={`${BODY}${HOLE}`} fillRule="evenodd" fill="url(#rg-red)" />
            <path d={BODY} fill="none" stroke="#ff8a86" strokeOpacity=".7" strokeWidth="1.6" transform="translate(0 -4) scale(.955)" />
            <path d={HOLE} fill="none" stroke="#7d050c" strokeWidth="2.2" />
            <circle cx="0" cy="-57" r="13" fill="#b20a13" /><circle cx="-1.5" cy="-59" r="10" fill="#ea2530" />
          </svg>
          <div className="wk-ring__words">
            <div>
              <Tag n={project.n} />
              <h2 id={`h-${project.id}`} className="h-section">{project.doubt}</h2>
            </div>
            <div>
              <p className="label">{project.name}</p>
              <p className="body-copy">{project.intro}</p>
              <p className="label wk-note">{project.note}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
