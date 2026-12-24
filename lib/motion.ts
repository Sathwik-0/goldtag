// One place for every timing and ease on the site (docs/pear-motion-study.md, fix plan item 1).
// The same values live in app/globals.css as --ease-out, --ease-in-out and --dur-* for CSS motion.
// Rules from the study: the picture leads and scrubs with the scroll; words wait until it settles,
// then play once with a short blur to sharp; supporting lines follow a beat later; exits are quick.
import { gsap } from "gsap";
import { CustomEase } from "gsap/CustomEase";

let ready = false;

/** Register the shared eases once (client only). Call before building any tween. */
export function setupMotion() {
  if (ready || typeof window === "undefined") return;
  gsap.registerPlugin(CustomEase);
  gsap.config({ nullTargetWarn: false }); // some scenes have no second still, no script word and so on
  CustomEase.create("gold.out", "0.23,1,0.32,1"); // same curve as --ease-out
  CustomEase.create("gold.inOut", "0.77,0,0.175,1"); // same curve as --ease-in-out
  ready = true;
}

export const ease = {
  out: "gold.out", // entrances and exits
  inOut: "gold.inOut", // things moving on screen
  scrub: "none", // anything tied to the scroll
} as const;

/** Lengths in seconds. */
export const dur = {
  enter: 0.5, // headline blur to sharp
  follow: 0.45, // chip, body, button after the headline
  exit: 0.3, // whole block leaves at once
  draw: 0.6, // hairlines and frames drawing on
} as const;

/** Gaps in seconds. */
export const gap = {
  settle: 0.15, // after the picture has settled, before the headline
  follow: 0.22, // headline to the lines that support it
  decor: 0.3, // words to frames and sparkles
} as const;

/** Distances. */
export const move = {
  blur: 8, // px of blur a headline sharpens from
  rise: 14, // px a headline rises
  riseSmall: 8, // px supporting lines rise
} as const;

/** How far a painting slowly pushes in across its scene (scrubbed). Desktop stills are 2560 wide, so
 *  1.15 stays sharp at 1440; phone portraits have no spare pixels, so they barely move. */
export const push = { desk: 1.15, phone: 1.06 } as const;

/** How chapter breaks hand over (docs/pear-motion-study.md, fix 4). Every other scene crossfades.
 *  rise: the next painting is uncovered by a soft edge rising from the foot.
 *  sweep: a soft edge sweeps across from the left.
 *  zoomOut: the next painting settles from slightly large while it fades in.
 *  zoomThrough: the outgoing painting zooms into its framed detail while the next fades in. */
export type Handover = "rise" | "sweep" | "zoomOut" | "zoomThrough";
export const handover: Record<string, Handover> = {
  s09: "zoomOut",
  s13: "rise",
  s16: "zoomThrough",
  s17: "sweep",
};
