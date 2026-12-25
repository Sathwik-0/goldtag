// The home story as data (HANDOFF.md, The home story, scene by scene).
// Sell first (2026-12-24, asked for by Athindra): the ads and a sample audit come right after the hero, and scenes 2, 3, 7 to
// 11, 15, 17 and 19 are gone from the page. Their art and films stay in the repo; scene 17’s film is still the dusk before the form.

export type Transition = "cut" | "crossfade" | "ditherIn" | "breakup" | "paperDraw" | "zoomCrossfade";
export type Ground = "sky" | "cream" | "parchment" | "night";
export type CopyId =
  | "hero" | "s12" | "sample" | "s04" | "s05" | "s06" | "terms" | "fit" | "questions" | "form" | "footer";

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
  copy?: CopyId;
  copySide: "left" | "right" | "center";
  copyAt?: number;                // when the words come in, percent of a screen after the scene starts
  short?: { screens: number; copyAt?: number }; // phones (599 px and narrower): less scrolling where there are no words
  copyFlow?: boolean;             // tall copy scrolls through instead of holding in place
  chapterEnd?: boolean;           // last words of a chapter: the audit button repeats under them
  ground: Ground;
  tone: "light" | "dark";         // top bar and running head colour over this scene
  alt: string;
  frame?: [number, number, number, number]; // crop mark frame around the subject, image uv: x0, y0, x1, y1
};

import { chapters } from "@/content/copy";
import { sampleAudit } from "@/content/sample-audit";
import { asset } from "./asset";

export const scenes: Scene[] = [
  {
    id: "s01", num: 1, chapter: "arrival", mode: "still", finalMode: "still", screens: 1.3, stills: ["s01"],
    enter: "ditherIn", copy: "hero", copySide: "left", ground: "sky", tone: "light",
    alt: "A painted terrace under a summer sky. A woman in lapis blue pours food from a brass scoop into a golden bowl on a marble plinth, a woman in ivory silk polishes it, a woman in terracotta watches with a hand on her heart, and a golden retriever sits by the plinth.",
  },
  {
    id: "s12", num: 12, chapter: "work", label: chapters.work, mode: "still", finalMode: "still", screens: 2,
    stills: ["s11_last"], enter: "breakup", copy: "s12", copySide: "center", ground: "parchment", tone: "light",
    alt: "",
  },
  // the same sheet of parchment carries on under the sample audit; left out when content/sample-audit.ts is null
  ...(sampleAudit ? [{
    id: "sample", num: 12, chapter: "work", label: chapters.work, mode: "still", finalMode: "still", screens: 1.2,
    stills: ["s11_last"], enter: "cut", copy: "sample", copySide: "center", copyFlow: true, ground: "parchment", tone: "light",
    alt: "",
  } satisfies Scene] : []),
  {
    id: "s04", frame: [0.46, 0.20, 0.76, 0.56], num: 4, chapter: "method", label: chapters.method, mode: "still", finalMode: "scrub", screens: 2.4, short: { screens: 1.75 },
    stills: ["s04_last"], enter: "paperDraw", copy: "s04", copySide: "left", ground: "cream", tone: "light",
    alt: "An old olive tree on a marble terrace, its branches hung with many small brass tags.",
  },
  {
    id: "s05", frame: [0.52, 0.33, 0.655, 0.60], num: 5, chapter: "method", label: chapters.method, mode: "still", finalMode: "scrub", screens: 2.7, short: { screens: 1.6, copyAt: 55 },
    stills: ["s05_first", "s05_last"], enter: "crossfade", copy: "s05", copyAt: 125, copySide: "left", ground: "cream", tone: "light",
    alt: "Among the brass tags on the olive tree one tag turns gold, and a hand holds the golden tag up against a cream ground.",
  },
  {
    id: "s06", frame: [0.48, 0.20, 0.97, 0.93], num: 6, chapter: "method", label: chapters.method, mode: "still", finalMode: "scrub", screens: 3.2, short: { screens: 1.95, copyAt: 55 },
    stills: ["s06_first", "s06_last"], enter: "crossfade", copy: "s06", copyAt: 115, chapterEnd: true, copySide: "left", ground: "cream", tone: "light",
    alt: "A young man in green velvet kneels and clips the golden tag onto a golden retriever’s collar. The dog trots off, the tag flashing.",
  },
  {
    id: "s13", frame: [0.052, 0.074, 0.546, 0.946], num: 13, chapter: "terms", label: chapters.terms, mode: "still", finalMode: "scrub", screens: 4.2,
    stills: ["s13_first", "s13_last"], enter: "paperDraw", copy: "terms", copySide: "right", copyFlow: true,
    ground: "parchment", tone: "light",
    alt: "A hand coloured engraving: a crew lowers the golden bowl onto a plinth with a winch. Seen from above, it becomes a framed plan with a Greek key border and a paw print in each corner.",
  },
  {
    id: "s14", frame: [0.48, 0.08, 0.72, 0.55], num: 14, chapter: "terms", label: chapters.terms, mode: "still", finalMode: "scrub", screens: 2.2, short: { screens: 1.35, copyAt: 15 },
    stills: ["s14_first", "s14_last"], enter: "crossfade", copy: "fit", chapterEnd: true, copySide: "left", ground: "sky", tone: "light",
    alt: "A woman in sage green prunes a small potted olive tree hung with golden tags; a cut branch falls away in pixels.",
  },
  {
    id: "s16", num: 16, chapter: "questions", label: chapters.questions, mode: "still", finalMode: "still", screens: 4.4, short: { screens: 3.7 },
    stills: ["s16"], enter: "crossfade", copy: "questions", chapterEnd: true, copySide: "center", ground: "cream", tone: "light",
    alt: "Looking straight up through olive branches hung with golden tags to a cloud in the sky.",
  },
  {
    id: "s18", num: 18, chapter: "audit", label: chapters.audit, mode: "still", finalMode: "scrub", screens: 2.1,
    stills: ["s18"], enter: "crossfade", copy: "form", copySide: "right", copyFlow: true, ground: "night", tone: "dark",
    alt: "A bearded man in a white robe and laurel wreath stands on marble steps at night, pointing up at the stars.",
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
