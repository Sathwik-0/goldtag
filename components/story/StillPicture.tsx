// One painting as a plain <picture>: portrait crop under 900 px, 1600 or 2560 wide above.
// Served straight from /public (never next/image; see HANDOFF.md, Performance budget).
import { stillSrc } from "@/lib/story/scenes";
import { asset } from "@/lib/story/asset";

// these two paintings are 1672 px wide at full size, not 2560: say so, so big screens pick sensibly
const NARROW = new Set(["s02_last", "s06_last"]);

// sizes: how wide the painting is drawn (scene 20 is drawn wider than the screen to crop into it).
// wideAlways: no portrait crop at any size (a square frame on phones can hold two figures).
// cropTo: the widest window that gets the portrait crop (599 = phones only, tablets see the wide painting).
// wideOnLandscape: a phone held sideways gets the wide painting instead of the portrait crop.
type Props = { name: string; alt: string; priority?: boolean; className?: string; sizes?: string; wideOnLandscape?: boolean; wideAlways?: boolean; cropTo?: 599 | 899 };

export default function StillPicture({ name, alt, priority = false, className = "pic", sizes = "100vw", wideOnLandscape = false, wideAlways = false, cropTo = 899 }: Props) {
  const hero = name === "s01";
  const s = stillSrc(name);
  const portrait = hero ? asset("/hero/poster_portrait.webp") : s.portrait;
  const srcSet = hero
    ? `${asset("/hero/poster_1280.webp")} 1280w, ${asset("/hero/poster.webp")} 1600w, ${s.wide} 2560w`
    : `${s.mid} 1600w, ${s.wide} ${NARROW.has(name) ? 1672 : 2560}w`;
  return (
    <picture className={className}>
      {!wideAlways && <source media={`(max-width: ${cropTo}px)${wideOnLandscape ? " and (orientation: portrait)" : ""}`} srcSet={portrait} />}
      <img
        src={hero ? asset("/hero/poster.webp") : s.mid}
        srcSet={srcSet}
        sizes={sizes}
        alt={alt}
        width={1600}
        height={900}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
      />
    </picture>
  );
}
