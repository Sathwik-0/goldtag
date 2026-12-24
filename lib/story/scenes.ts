// The home story as data (HANDOFF.md, The home story, scene by scene).
// Phase 1: every scene shows stills with code crossfades. Phases 2 and 3 flip scrub scenes to frames.

export type Transition = "cut" | "crossfade" | "ditherIn" | "pixelFlood" | "burn" | "paperDraw" | "zoomCrossfade";
export type Ground = "sky" | "cream" | "parchment" | "night";
export type CopyId =
  | "hero" | "s04" | "s05" | "s06" | "s08" | "s09" | "s10" | "s12"
  | "cap" | "terms" | "fit" | "questions" | "form" | "footer";

export type Scene = {
  id: string;                     // s01 ... s20
  num: number;                    // scene number in HANDOFF
  chapter: "arrival" | "method" | "work" | "terms" | "questions" | "audit" | "footer";
  label?: string;                 // left margin running head
  mode: "still" | "scrub" | "code";
  finalMode: "still" | "scrub" | "code"; // what Phases 2 and 3 turn it into
  screens: number;                // scroll length in viewport heights, laptop
  stills: string[];               // still names in public/stills, crossfaded in order through the scene
  film?: string;                  // /films/sNN once frames exist
  holdEnd?: string;
  enter: Transition;
  origin?: { x: number; y: number }; // flood or zoom origin (scene 7 tag, scene 8 glint), 0 to 1
  copy?: CopyId;
  copySide: "left" | "right" | "center";
  caption?: string;               // one line for a scene with no other words (copy: "cap")
  copyAt?: number;                // when the words come in, percent of a screen after the scene starts
  copyFlow?: boolean;             // tall copy scrolls through instead of holding in place
  chapterEnd?: boolean;           // last words of a chapter: the audit button repeats under them
  ground: Ground;
  tone: "light" | "dark";         // top bar and running head colour over this scene
  alt: string;
  frame?: [number, number, number, number]; // crop mark frame around the subject, image uv: x0, y0, x1, y1
};

import { chapters, captions } from "@/content/copy";
import { asset } from "./asset";

export const scenes: Scene[] = [
  {
    id: "s01", num: 1, chapter: "arrival", mode: "still", finalMode: "still", screens: 1.3, stills: ["s01"],
    enter: "ditherIn", copy: "hero", copySide: "left", ground: "sky", tone: "light",
    alt: "A painted terrace under a summer sky. A woman in lapis blue pours food from a brass scoop into a golden bowl on a marble plinth, a woman in ivory silk polishes it, a woman in terracotta watches with a hand on her heart, and a golden retriever sits by the plinth.",
  },
  {
    id: "s02", num: 2, chapter: "method", label: chapters.method, mode: "still", finalMode: "scrub", screens: 3.4,
    stills: ["s02_last"], holdEnd: "s02_last", enter: "crossfade", copy: "cap", caption: captions.s02, copyAt: 150, copySide: "center", ground: "cream", tone: "dark",
    alt: "Close up of the golden bowl’s rim, with a fine engraved pattern catching the light.",
  },
  {
    id: "s03", frame: [0.64, 0.38, 0.80, 0.62], num: 3, chapter: "method", label: chapters.method, mode: "still", finalMode: "scrub", screens: 3.2,
    stills: ["s03_first", "s03_last"], enter: "burn", copy: "cap", caption: captions.s03, copyAt: 80, copySide: "center", ground: "cream", tone: "light",
    alt: "Hands in green velvet sleeves with gold cuffs engrave a line into a brass tag, then hang it on an olive branch.",
  },
  {
    id: "s04", frame: [0.46, 0.20, 0.76, 0.56], num: 4, chapter: "method", label: chapters.method, mode: "still", finalMode: "scrub", screens: 2.9,
    stills: ["s04_last"], enter: "crossfade", copy: "s04", copySide: "left", ground: "cream", tone: "light",
    alt: "An old olive tree on a marble terrace, its branches hung with many small brass tags.",
  },
  {
    id: "s05", frame: [0.52, 0.33, 0.655, 0.60], num: 5, chapter: "method", label: chapters.method, mode: "still", finalMode: "scrub", screens: 3,
    stills: ["s05_first", "s05_last"], enter: "crossfade", copy: "s05", copyAt: 125, copySide: "left", ground: "cream", tone: "light",
    alt: "Among the brass tags on the olive tree one tag turns gold, and a hand holds the golden tag up against a cream ground.",
  },
  {
    id: "s06", frame: [0.48, 0.20, 0.97, 0.93], num: 6, chapter: "method", label: chapters.method, mode: "still", finalMode: "scrub", screens: 3.2,
    stills: ["s06_first", "s06_last"], enter: "crossfade", copy: "s06", copyAt: 115, chapterEnd: true, copySide: "left", ground: "cream", tone: "light",
    alt: "A young man in green velvet kneels and clips the golden tag onto a golden retriever’s collar. The dog trots off, the tag flashing.",
  },
  {
    id: "s07", num: 7, chapter: "work", mode: "still", finalMode: "code", screens: 1.4,
    stills: ["s08"], enter: "pixelFlood", origin: { x: 0.8, y: 0.45 }, copySide: "left", ground: "sky", tone: "light",
    alt: "Lapis pixels pour from the tag and clear to an open blue sky.",
  },
  {
    id: "s08", num: 8, chapter: "work", label: chapters.work, mode: "still", finalMode: "still", screens: 2,
    stills: ["s08"], enter: "cut", origin: { x: 0.254, y: 0.99 }, copy: "s08", copySide: "right", ground: "sky", tone: "light",
    alt: "Open blue sky with soft clouds, and a small golden glint low on the horizon.",
  },
  {
    id: "s09", frame: [0.22, 0.36, 0.40, 0.58], num: 9, chapter: "work", label: chapters.work, mode: "still", finalMode: "scrub", screens: 3.8,
    stills: ["s09_last"], enter: "zoomCrossfade", copy: "s09", copyAt: 200, copySide: "right", ground: "sky", tone: "light",
    alt: "A giant gilded statue of a golden retriever against the sky, half gold and half bare stone, a man in a linen smock gilding it from a scaffold.",
  },
  {
    id: "s10", frame: [0.14, 0.52, 0.34, 0.80], num: 10, chapter: "work", label: chapters.work, mode: "still", finalMode: "scrub", screens: 2.5,
    stills: ["s10_last"], enter: "crossfade", copy: "s10", chapterEnd: true, copySide: "right", ground: "sky", tone: "light",
    alt: "The statue’s plinth with scaffold, rope and pulley, a woman in sage green holding up a storyboard while a worker climbs.",
  },
  {
    id: "s11", num: 11, chapter: "work", label: chapters.work, mode: "still", finalMode: "scrub", screens: 3,
    stills: ["s11_last"], holdEnd: "s11_last", enter: "crossfade", copy: "cap", caption: captions.s11, copyAt: 70, copySide: "center", ground: "parchment", tone: "light",
    alt: "Plain parchment fills the frame.",
  },
  {
    id: "s12", num: 12, chapter: "work", label: chapters.work, mode: "still", finalMode: "still", screens: 2.6,
    stills: ["s11_last"], enter: "cut", copy: "s12", copySide: "center", ground: "parchment", tone: "light",
    alt: "",
  },
  {
    id: "s13", frame: [0.052, 0.074, 0.546, 0.946], num: 13, chapter: "terms", label: chapters.terms, mode: "still", finalMode: "scrub", screens: 4.2,
    stills: ["s13_first", "s13_last"], enter: "paperDraw", copy: "terms", copySide: "right", copyFlow: true,
    ground: "parchment", tone: "light",
    alt: "A hand coloured engraving: a crew lowers the golden bowl onto a plinth with a winch. Seen from above, it becomes a framed plan with a Greek key border and a paw print in each corner.",
  },
  {
    id: "s14", frame: [0.48, 0.08, 0.72, 0.55], num: 14, chapter: "terms", label: chapters.terms, mode: "still", finalMode: "scrub", screens: 2.7,
    stills: ["s14_first", "s14_last"], enter: "crossfade", copy: "fit", chapterEnd: true, copySide: "left", ground: "sky", tone: "light",
    alt: "A woman in sage green prunes a small potted olive tree hung with golden tags; a cut branch falls away in pixels.",
  },
  {
    id: "s15", frame: [0.40, 0.30, 0.60, 0.72], num: 15, chapter: "terms", label: chapters.terms, mode: "still", finalMode: "scrub", screens: 2.4,
    stills: ["s15", "s15_last"], enter: "crossfade", copy: "cap", caption: captions.s15, copyAt: 35, copySide: "center", ground: "sky", tone: "light",
    alt: "One golden tag floats in the sky inside a rainbow halo.",
  },
  {
    id: "s16", num: 16, chapter: "questions", label: chapters.questions, mode: "still", finalMode: "still", screens: 3.8,
    stills: ["s16"], enter: "crossfade", copy: "questions", chapterEnd: true, copySide: "center", ground: "cream", tone: "light",
    alt: "Looking straight up through olive branches hung with golden tags to a cloud in the sky.",
  },
  {
    id: "s17", num: 17, chapter: "questions", label: chapters.questions, mode: "still", finalMode: "scrub", screens: 3.2,
    stills: ["s17_last"], enter: "crossfade", copy: "cap", caption: captions.s17, copyAt: 170, copySide: "center", ground: "night", tone: "dark",
    alt: "A deep navy night sky full of stars above a thin bank of cloud.",
  },
  {
    id: "s18", num: 18, chapter: "audit", label: chapters.audit, mode: "still", finalMode: "scrub", screens: 2.7,
    stills: ["s18"], enter: "crossfade", copy: "form", copySide: "right", copyFlow: true, ground: "night", tone: "dark",
    alt: "A bearded man in a white robe and laurel wreath stands on marble steps at night, pointing up at the stars.",
  },
  {
    id: "s19", frame: [0.03, 0.38, 0.20, 0.98], num: 19, chapter: "audit", label: chapters.audit, mode: "still", finalMode: "scrub", screens: 2.3,
    stills: ["s19_last"], enter: "crossfade", copy: "cap", caption: captions.s19, copyAt: 50, copySide: "center", ground: "night", tone: "dark",
    alt: "A young olive sapling in a marble pot on the steps, small points of light resting on its branches, a thin band of dawn.",
  },
  {
    id: "s20", num: 20, chapter: "footer", mode: "still", finalMode: "scrub", screens: 1,
    stills: ["s20_last"], enter: "zoomCrossfade", copy: "footer", copySide: "center", ground: "sky", tone: "light",
    alt: "Morning on the terrace: the woman in sage green waters the young tree, the man in laurels trims it, the golden retriever rests with its gold tag, and golden tags hang on the branches.",
  },
];

export const stillSrc = (name: string) => ({
  wide: asset(`/stills/${name}.webp`),
  mid: asset(`/stills/${name}_1600.webp`),
  portrait: asset(`/stills/${name}_portrait.webp`),
});
