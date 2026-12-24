// A pet's gold tag: four shapes, the name engraved on the front, a paw on the back. TagTouch.tsx makes it swing and turn.
import { useId } from "react";
import type { Shape } from "@/content/tags";

// centre of the words, how wide they may run, and how low the tag reaches
const SHAPES: Record<Shape, { d: string; rim: string; y: number; w: number }> = {
  round: { d: "M4 80a46 46 0 1 0 92 0a46 46 0 1 0-92 0Z", rim: "M9 80a41 41 0 1 0 82 0a41 41 0 1 0-82 0Z", y: 80, w: 76 },
  oval: { d: "M13 82a37 47 0 1 0 74 0a37 47 0 1 0-74 0Z", rim: "M18 82a32 42 0 1 0 64 0a32 42 0 1 0-64 0Z", y: 82, w: 60 },
  bone: { d: "M22 44H78A15 15 0 1 1 95 62A15 15 0 1 1 78 80H22A15 15 0 1 1 5 62A15 15 0 1 1 22 44Z", rim: "M24 49H76A10.500 10.500 0 1 1 89 62A10.500 10.500 0 1 1 76 75H24A10.500 10.500 0 1 1 11 62A10.500 10.500 0 1 1 24 49Z", y: 62, w: 72 },
  heart: { d: "M50 122C22 102 3 84 3 61C3 44 16 33 30 33C40 33 47 38 50 45C53 38 60 33 70 33C84 33 97 44 97 61C97 84 78 102 50 122Z", rim: "M50 115C26 97 8.500 81 8.500 61C8.500 47 19 38.500 30 38.500C41 38.500 47 45 50 54C53 45 59 38.500 70 38.500C81 38.500 91.500 47 91.500 61C91.500 81 74 97 50 115Z", y: 72, w: 74 },
};

// how wide a word runs, in ems: a W is three times an i
const wide = (t: string) => [...t].reduce((n, c) => n + (/[WMQ@]/.test(c) ? 1 : /[mw]/.test(c) ? 0.88 : /[ijltfrI .'’-]/.test(c) ? 0.36 : c !== c.toLowerCase() ? 0.72 : /\p{M}/u.test(c) ? 0.2 : /[a-z0-9]/.test(c) ? 0.56 : 0.7), 0);

export default function PetTag({ name, shape, className = "", blank = false }: { name: string; shape: Shape; className?: string; blank?: boolean }) {
  const id = useId().replace(/:/g, ""), s = SHAPES[shape];
  // a long name of two words is engraved on two lines, split where they come out most even
  const long = (t: string) => [...t].length, cuts = [...name.matchAll(/ /g)].map((m) => [name.slice(0, m.index), name.slice(m.index + 1)]);
  const best = cuts.sort((a, b) => Math.max(...a.map(long)) - Math.max(...b.map(long)))[0];
  const lines = best && long(name) > 7 ? best : [name];
  const size = Math.min(lines.length > 1 ? 18 : 24, s.w / Math.max(...lines.map(wide), 0.5));
  const at = (i: number) => s.y + size * (0.32 + (i - (lines.length - 1) / 2) * 1.02);
  return (
    <svg className={`pet-tag ${className}`} viewBox="0 0 100 130" aria-hidden="true" focusable="false" data-hang="50 10" data-blank={blank ? "" : undefined}>
      <defs>
        <linearGradient id={`g${id}`} x1=".1" y1="0" x2=".85" y2="1">
          <stop offset="0" stopColor="#f6dfa0" /><stop offset=".36" stopColor="#d3a548" /><stop offset=".64" stopColor="#bb8c36" /><stop offset="1" stopColor="#8e6a27" />
        </linearGradient>
        <radialGradient id={`l${id}`} data-light="" cx=".3" cy=".22" r=".6">
          <stop offset="0" stopColor="#fff7da" stopOpacity=".85" /><stop offset=".4" stopColor="#ffe9ae" stopOpacity=".3" /><stop offset="1" stopColor="#ffe9ae" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g data-swing="">
        <path className="pet-tag__cord" d="M50 10V-400" />
        <circle cx="50" cy="23" r="12" fill="none" stroke="#a87c2f" strokeWidth="4.500" />
        <g data-edge=""><path d={s.d} fill="#7a5718" transform="translate(0 1.500)" /></g>
        <g data-body="">
          <path d={s.d} fill={`url(#g${id})`} /><path d={s.d} fill={`url(#l${id})`} />
          <path d={s.rim} fill="none" stroke="#7a5718" strokeOpacity=".5" strokeWidth="1.200" />
          <g data-front="" className="pet-tag__name" fontSize={size.toFixed(1)} textAnchor="middle">
            {lines.map((l, i) => <text key={`a${i}`} x="50.500" y={at(i) + 0.9} fill="#ffeebc" fillOpacity=".75">{l}</text>)}
            {lines.map((l, i) => <text key={`b${i}`} x="50" y={at(i)} fill="#4d340b">{l}</text>)}
          </g>
          <g data-back="" display="none" fill="#6b4a12" transform={`translate(50 ${s.y}) scale(.82) translate(-50 -82)`}>
            <path d="M50 80C59 80 67 90 64 97C61 103 55 99 50 99C45 99 39 103 36 97C33 90 41 80 50 80Z" />
            <ellipse cx="33" cy="78" rx="5" ry="7" transform="rotate(-24 33 78)" /><ellipse cx="43.500" cy="67" rx="5" ry="7.500" transform="rotate(-8 43.500 67)" />
            <ellipse cx="56.500" cy="67" rx="5" ry="7.500" transform="rotate(8 56.500 67)" /><ellipse cx="67" cy="78" rx="5" ry="7" transform="rotate(24 67 78)" />
          </g>
        </g>
        <path data-spark="" d="M22 34Q25 49 40 52Q25 55 22 70Q19 55 4 52Q19 49 22 34Z" fill="#fffbe9" />
      </g>
    </svg>
  );
}
