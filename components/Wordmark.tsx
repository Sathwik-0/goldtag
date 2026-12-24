// goldtag. in Source Serif 4, lower case. The o is a round gold collar tag hanging from a small ring,
// gold gradient (gold-light to gold-deep) with one faint engraved line. The full stop is gold.
// tone="light" for light grounds (ink letters), tone="dark" for dark grounds (cream letters).
import { useId } from "react";

// metal: gold (the wordmark), brass (a doubt), or polishing (half way). Used as the Doubt to Gold icons.
const METALS = {
  gold: ["var(--gold-light)", "var(--gold)", "var(--gold-deep)"],
  polishing: ["#d2b778", "#a8874a", "#6f5a36"],
  brass: ["#a89470", "#7d6a4b", "#55472f"],
} as const;

export function TagGlyph({ className, metal = "gold" }: { className?: string; metal?: keyof typeof METALS }) {
  const id = useId().replace(/:/g, "");
  const [a, b, c] = METALS[metal];
  return (
    <svg className={className} viewBox="0 0 100 130" aria-hidden="true" focusable="false" data-hang="50 12">
      <defs>
        <linearGradient id={`g${id}`} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="0.55" stopColor={b} />
          <stop offset="1" stopColor={c} />
        </linearGradient>
        <radialGradient id={`l${id}`} data-light="" cx=".3" cy=".22" r=".6">
          <stop offset="0" stopColor="#fff7da" stopOpacity={metal === "gold" ? 0.7 : 0.25} />
          <stop offset="1" stopColor="#ffe9ae" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g data-swing="">
      {/* ring */}
      <circle cx="50" cy="22" r="13" fill="none" stroke="var(--gold-deep)" strokeWidth="5" />
      {/* tag */}
      <g data-edge=""><circle cx="50" cy="80" r="46" fill="var(--gold-deep)" /></g>
      <g data-body="">
      <circle cx="50" cy="80" r="46" fill={`url(#g${id})`} />
      <circle cx="50" cy="80" r="46" fill={`url(#l${id})`} />
      {/* one faint engraved line */}
      <path data-front="" d="M26 86 C 38 72, 50 98, 74 80" fill="none" stroke="var(--gold-deep)" strokeWidth="3" strokeLinecap="round" opacity="0.55" />
      <circle data-back="" display="none" cx="50" cy="80" r="36" fill="none" stroke="var(--gold-deep)" strokeWidth="3" opacity="0.55" />
      {/* the other side: a paw */}
      <g data-back="" display="none" fill="var(--gold-deep)" opacity="0.75">
        <path d="M50 80 C 59 80, 67 90, 64 97 C 61 103, 55 99, 50 99 C 45 99, 39 103, 36 97 C 33 90, 41 80, 50 80Z" />
        <ellipse cx="33" cy="78" rx="5" ry="7" transform="rotate(-24 33 78)" /><ellipse cx="43.500" cy="67" rx="5" ry="7.500" transform="rotate(-8 43.500 67)" />
        <ellipse cx="56.500" cy="67" rx="5" ry="7.500" transform="rotate(8 56.500 67)" /><ellipse cx="67" cy="78" rx="5" ry="7" transform="rotate(24 67 78)" />
      </g>
      </g>
      <path data-spark="" d="M22 34 Q25 49 40 52 Q25 55 22 70 Q19 55 4 52 Q19 49 22 34Z" fill="#fffbe9" />
      </g>
    </svg>
  );
}

export default function Wordmark({ tone = "light", className = "" }: { tone?: "light" | "dark"; className?: string }) {
  return (
    <span className={`wordmark wordmark--${tone} ${className}`} role="img" aria-label="goldtag.">
      <span aria-hidden="true">g</span>
      <TagGlyph className="wordmark__tag" />
      <span aria-hidden="true">ldtag</span>
      <span aria-hidden="true" className="wordmark__dot">.</span>
    </span>
  );
}
