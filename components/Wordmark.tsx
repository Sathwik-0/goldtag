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
    <svg className={className} viewBox="0 0 100 130" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`g${id}`} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="0.55" stopColor={b} />
          <stop offset="1" stopColor={c} />
        </linearGradient>
      </defs>
      {/* ring */}
      <circle cx="50" cy="22" r="13" fill="none" stroke="var(--gold-deep)" strokeWidth="5" />
      {/* tag */}
      <circle cx="50" cy="80" r="46" fill={`url(#g${id})`} />
      {/* one faint engraved line */}
      <path d="M26 86 C 38 72, 50 98, 74 80" fill="none" stroke="var(--gold-deep)" strokeWidth="3" strokeLinecap="round" opacity="0.55" />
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
