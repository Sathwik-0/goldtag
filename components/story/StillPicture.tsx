// One painting as a plain <picture>: portrait crop under 900 px, 1600 or 2560 wide above.
// Served straight from /public (never next/image; see HANDOFF.md, Performance budget).
import { stillSrc } from "@/lib/story/scenes";

type Props = { name: string; alt: string; priority?: boolean; className?: string };

export default function StillPicture({ name, alt, priority = false, className = "pic" }: Props) {
  const hero = name === "s01";
  const s = stillSrc(name);
  const portrait = hero ? "/hero/poster_portrait.webp" : s.portrait;
  const srcSet = hero
    ? `/hero/poster_1280.webp 1280w, /hero/poster.webp 1600w, ${s.wide} 2560w`
    : `${s.mid} 1600w, ${s.wide} 2560w`;
  return (
    <picture className={className}>
      <source media="(max-width: 899px)" srcSet={portrait} />
      <img
        src={hero ? "/hero/poster.webp" : s.mid}
        srcSet={srcSet}
        sizes="100vw"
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
