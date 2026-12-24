// The small parts every section of the work page shares: one piece as a link that opens large, and the gold tag.
import type { Piece } from "@/content/work";
import { asset } from "@/lib/story/asset";

export const src = (id: string, small = false) => asset(`/work/${id}${small ? "-s" : ""}.webp`);

export function Art({ id, alt, ratio, sizes = "50vw", eager = false }: { id: string; alt: string; ratio: string; sizes?: string; eager?: boolean }) {
  const [w, h] = ratio.split(" / ").map(Number);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src(id, true)} srcSet={`${src(id, true)} 720w, ${src(id)} ${id.startsWith("sb-") ? 1080 : 1400}w`} sizes={sizes} alt={alt}
      width={w * 180} height={h * 180} loading={eager ? "eager" : "lazy"} decoding="async" />
  );
}

/** A piece you can open. It is a plain link to the full picture, which Lens.tsx turns into the large view. */
export function PieceLink({ piece, sizes, className = "", eager, children }: { piece: Piece; sizes?: string; className?: string; eager?: boolean; children?: React.ReactNode }) {
  return (
    <a href={src(piece.id)} data-piece={piece.id} className={`wk-piece ${className}`} style={{ aspectRatio: piece.ratio }}>
      <Art id={piece.id} ratio={piece.ratio} sizes={sizes} eager={eager} alt={`${piece.brand}, ${piece.title}. ${piece.how}`} />
      {children}
    </a>
  );
}

/** The gold tag a project hangs from: an engraved numeral on an oval of brass, the site's line on its back.
    TagTouch.tsx makes it swing, spin and catch the light. */
export function Tag({ n }: { n: string }) {
  return (
    <svg className="wk-tag" viewBox="0 0 60 96" aria-hidden="true" data-hang="30 5">
      <defs>
        <linearGradient id="wk-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6dfa0" /><stop offset=".38" stopColor="#d3a548" /><stop offset=".62" stopColor="#b98a34" /><stop offset="1" stopColor="#8e6a27" />
        </linearGradient>
        <radialGradient id={`wk-light-${n}`} data-light="" cx=".3" cy=".22" r=".6">
          <stop offset="0" stopColor="#fff7da" stopOpacity=".85" /><stop offset=".35" stopColor="#ffe9ae" stopOpacity=".35" /><stop offset="1" stopColor="#ffe9ae" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g data-swing="">
      <circle cx="30" cy="12" r="8" fill="none" stroke="#a87c2f" strokeWidth="3" />
      <g data-edge=""><ellipse cx="30" cy="56" rx="27" ry="37" fill="#7a5718" /></g>
      <g data-body="">
        <ellipse cx="30" cy="56" rx="27" ry="37" fill="url(#wk-gold)" />
        <ellipse cx="30" cy="56" rx="27" ry="37" fill={`url(#wk-light-${n})`} />
        <ellipse cx="30" cy="56" rx="23.5" ry="33.5" fill="none" stroke="#7a5718" strokeOpacity=".55" />
        <text data-front="" x="30" y="64" textAnchor="middle">{n}</text>
        <path data-back="" display="none" d="M15 59 C 23 48, 34 68, 45 54" fill="none" stroke="#5c3f10" strokeWidth="2.2" strokeLinecap="round" />
      </g>
      <path data-spark="" d="M13 24 Q15 33 24 35 Q15 37 13 46 Q11 37 2 35 Q11 33 13 24Z" fill="#fffbe9" />
      </g>
    </svg>
  );
}
