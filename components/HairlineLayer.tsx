// The hairline layer: Goldtag's printed plate drawn over every page.
// Two rails with ticks and a base line frame the viewport like an engraver's plate; the section label sits on a
// tick off the left rail. On the home story each scene can also get a crop mark frame with gold sparkles around
// the thing it is about, and The Work chapter gets a progress ruler with its counter.
// Pure markup and CSS. The story engine (components/story/Story.tsx) moves the frames and sets the tone.
import type { Scene } from "@/lib/story/scenes";

export function Sparkle({ className = "" }: { className?: string }) {
  return (
    <svg className={`sparkle ${className}`} viewBox="-1 -1 2 2" aria-hidden="true">
      <path d="M0-1C.1-.1.1-.1 1 0 .1.1.1.1 0 1-.1.1-.1.1-1 0-.1-.1-.1-.1 0-1Z" />
    </svg>
  );
}

/** A crop mark frame: four hairlines that run past each corner, a sparkle on two opposite corners. */
export function CropFrame({ className = "", all = false, id }: { className?: string; all?: boolean; id?: string }) {
  return (
    <span className={`crop ${className}`} data-for={id} aria-hidden="true">
      <i className="crop__t" />
      <i className="crop__r" />
      <i className="crop__b" />
      <i className="crop__l" />
      <Sparkle className="crop__s crop__s--tl" />
      <Sparkle className="crop__s crop__s--br" />
      {all && <Sparkle className="crop__s crop__s--tr" />}
      {all && <Sparkle className="crop__s crop__s--bl" />}
    </span>
  );
}

type Props =
  | { variant: "story"; scenes: Scene[]; label?: never; tone?: never }
  | { variant: "page"; label?: string; tone?: "light" | "dark"; scenes?: never };

export default function HairlineLayer(props: Props) {
  const story = props.variant === "story";
  return (
    <div
      className={`hl hl--${props.variant}`}
      data-tone={story ? "light" : (props.tone ?? "light")}
      aria-hidden="true"
    >
      <i className="hl__rail hl__rail--l" />
      <i className="hl__rail hl__rail--r" />
      <i className="hl__base" />
      <p className="hl__label label" data-hl-label="">{story ? "" : props.label}</p>
      {story &&
        props.scenes
          .filter((s) => s.frame)
          .map((s) => (
            <CropFrame key={s.id} className="hl__frame" all={s.id === "s13"} id={s.id} />
          ))}
      {story && (
        <div className="hl__ruler" data-hl-ruler="">
          <i className="hl__ruler-line" />
          <i className="hl__ruler-mark" />
          <p className="hl__count label" data-hl-count="">0%</p>
        </div>
      )}
    </div>
  );
}
