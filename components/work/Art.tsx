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

/** The gold tag a project hangs from: an engraved numeral on an oval of brass. */
export function Tag({ n }: { n: string }) {
  return (
    <svg className="wk-tag" viewBox="0 0 60 96" aria-hidden="true">
      <defs>
        <linearGradient id="wk-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6dfa0" /><stop offset=".38" stopColor="#d3a548" /><stop offset=".62" stopColor="#b98a34" /><stop offset="1" stopColor="#8e6a27" />
        </linearGradient>
      </defs>
      <circle cx="30" cy="12" r="8" fill="none" stroke="#a87c2f" strokeWidth="3" />
      <ellipse cx="30" cy="56" rx="27" ry="37" fill="url(#wk-gold)" />
      <ellipse cx="30" cy="56" rx="23.5" ry="33.5" fill="none" stroke="#7a5718" strokeOpacity=".55" />
      <text x="30" y="64" textAnchor="middle">{n}</text>
    </svg>
  );
}
