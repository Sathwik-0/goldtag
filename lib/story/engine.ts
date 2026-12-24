// Scroll to picture for the painted canvas (HANDOFF.md, Scroll engine).
// The canvas paints the whole story: laptops from the arrival to the falling stars (the footer scrolls in over it),
// phones from scene 2 to the night sky (the form has its own layout there). The stills stay underneath as a fallback.
// Positions come from the scene sections; nothing is drawn from a scroll event, only in one animation frame loop.
import { Compositor, MODE, type DrawState, type Layer } from "./gl/compositor";
import { FrameLoader } from "./loader";
import { asset } from "./asset";
import { diag, note } from "./diag";
import { createStarfall } from "./starfall";
import { createAnswers, tagAt } from "./answers";

type Opts = {
  canvas: HTMLCanvasElement;
  sections: HTMLElement[];
  phone: boolean;
  /** the arrival has already been seen on this visit: start with the sharp painting */
  skipArrival?: boolean;
  /** the arrival has finished (or could not run): the hero words may come in */
  onArrived: () => void;
  /** WebGL failed or was lost: show the still story instead */
  onFail: () => void;
  /** the browser gave the canvas back after losing it: build a new engine */
  onRestored: () => void;
};

const FILMS = ["s02", "s03", "s04", "s05", "s06", "s09", "s10", "s11", "s13", "s14", "s15", "s17", "s18", "s19"];
const PHONE_FILMS = FILMS.filter((f) => f !== "s18" && f !== "s19");
const ORDER = ["s01", "s02", "s03", "s04", "s05", "s06", "s07", "s08", "s09", "s10", "s11", "s12", "s13", "s14", "s15", "s16", "s17", "s18", "s19"];
type Pt = { x: number; y: number };
const BOWL: Pt = { x: 0.578, y: 0.632 }; // the bowl in s01, image uv: scene 2's flash and breakup start here
const TAG: Pt = { x: 0.930, y: 0.614 }; // the tag in s06's last frame: scene 7's flood pours from here
const GLINT: Pt = { x: 0.258, y: 0.988 }; // the golden glint low in s08: scene 9 flies into it
const TAG9: Pt = { x: 0.535, y: 0.575 }; // the tag in s09's first frame: where that glint ends up
const RING = 0.44; // the halo's ring in s15's last frame, radius in image heights
// a scene arrives over the last 80% of a screen before its top reaches the top (Story.tsx uses the same share).
// Phones: scene 2 comes in over the hero's own words and scene 19 over the form, so those two wait a little longer.
export const arriveShare = (id: string, phone: boolean) => (phone && (id === "s02" || id === "s19") ? 0.65 : 0.8);
const ARRIVAL_MS = 1500; // the hero comes into focus from coarse pixels (HANDOFF: about 1.5 s)
// films that end early in their scene and settle on a still: share of the scene the film gets
const SETTLE: Record<string, [number, string]> = { s02: [0.75, "s02_last"], s11: [0.72, "s11_last"] };
// scenes whose words need a quiet picture: the film runs over this many screens, then holds
const SPAN: Record<string, number> = { s05: 1.5, s06: 1.9, s09: 2.2, s13: 2, s17: 2.2, s18: 1.2 };
// the stills that stand in for a film's start and end while its frames stream in
const ENDS: Record<string, [string, string]> = {
  s02: ["s01", "s02_last"], s03: ["s03_first", "s03_last"], s04: ["s03_last", "s04_last"], s05: ["s05_first", "s05_last"],
  s06: ["s06_first", "s06_last"], s09: ["s09_last", "s09_last"], s10: ["s10_last", "s10_last"], s11: ["s10_last", "s11_last"],
  s13: ["s13_first", "s13_last"], s14: ["s14_first", "s14_last"], s15: ["s15", "s15_last"], s17: ["s16", "s17_last"],
  s18: ["s18", "s18"], s19: ["s19_last", "s19_last"],
};
const HELD: Record<string, string> = { s01: "s01", s07: "s08", s08: "s08", s12: "s11_last", s16: "s16" }; // scenes that are one painting
// phone crop centres at a film's first and last frame (scripts/cut_frames.py), for points given in whole image uv
const CROP: Record<string, number> = { s01: 0.53, s02_last: 0.70, s06: 0.82, s08: 0.25, s09: 0.45 };
// words that sit over busy paint get bare paper behind them (laptops): where it has gone, how strong, which side
const VEIL: Record<string, { edge: number; amt: number; side: number }> = {
  s04: { edge: 0.56, amt: 0.94, side: -1 },
};
// the bowl's outer edge in s02_last (the rim close up), an ellipse in image uv fitted by eye to its silhouette:
// the crumble into the engraver starts there
const RIM_EDGE: [number, number, number, number] = [0.9, 0.86, 0.48, 0.76];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

export function createEngine({ canvas, sections, phone, skipArrival = false, onArrived, onFail, onRestored }: Opts) {
  const comp = Compositor.create(canvas);
  if (!comp) {
    diag.engine("off: no WebGL2 canvas, still story shown (see webgl2)");
    onFail();
    return null;
  }
  diag.engine(phone ? "running: phone, scenes 2 to 17" : "running: laptop, whole story");
  const films = phone ? PHONE_FILMS : FILMS;
  const loader = new FrameLoader(films, phone ? "port" : "1440");
  const video = phone ? null : sections[0]?.querySelector<HTMLVideoElement>(".hero-loop") ?? null;

  // ---- stills, fetched once from the same files the still story uses, so the browser cache serves them
  const stills = new Map<string, ImageBitmap | null>();
  const stillUrl = (name: string) => {
    if (phone) return asset(name === "s01" ? "/hero/poster_portrait.webp" : `/stills/${name}_portrait.webp`);
    const big = window.innerWidth * Math.min(2, window.devicePixelRatio || 1) > 1600;
    if (name === "s01") return asset(big ? "/stills/s01.webp" : "/hero/poster.webp");
    return asset(big ? `/stills/${name}.webp` : `/stills/${name}_1600.webp`);
  };
  const still = (name: string): Layer | null => {
    if (!stills.has(name)) {
      stills.set(name, null);
      fetch(stillUrl(name))
        .then((r) => r.blob())
        .then((b) => createImageBitmap(b))
        .then((bmp) => { if (dead) bmp.close(); else { stills.set(name, bmp); wake(); } })
        .catch((e) => note(`still would not load: ${stillUrl(name)} (${String(e)})`, true));
    }
    const bmp = stills.get(name);
    return bmp ? { key: `still:${name}`, src: bmp, w: bmp.width, h: bmp.height } : null;
  };

  // ---- geometry, measured on every ScrollTrigger refresh
  let T: Record<string, number> = {};
  let Hs: Record<string, number> = {};
  let H = window.innerHeight;
  const measure = () => {
    H = window.innerHeight;
    T = {};
    Hs = {};
    for (const s of sections) {
      const r = s.getBoundingClientRect();
      T[s.dataset.scene!] = r.top + window.scrollY;
      Hs[s.dataset.scene!] = r.height;
    }
    wake();
  };
  const AR = (id: string) => arriveShare(id, phone);
  const arrive = (id: string, y: number) => clamp((y - (T[id] - AR(id) * H)) / (AR(id) * H));
  // how far the scene's own film has run: from its top at the top of the screen until the next scene starts arriving
  // laptops: scene 6 steps back toward the right as it plays, so the man clears the words (its cream ground carries on)
  // wide but upright windows (a phone asking for the desktop site, a tablet stood up): he steps up and back, words below
  const shape = () => canvas.clientWidth / Math.max(1, canvas.clientHeight);
  const upright = () => !phone && shape() < 1;
  const s06Room = (p: number): Partial<Layer> => {
    if (phone) return {};
    const k = smooth(clamp((p - 0.1) / 0.5));
    const z = 1 - 0.47 * k;
    return upright() ? { zoom: z, oy: 0.3, sx: 0.22 * z * k } : { zoom: 1 - 0.17 * k, ox: 1, oy: 1 };
  };
  // screens narrower than the halo: step back until the whole ring fits between the sides
  // (phones only as far as their narrow film reaches)
  const s15Fit = (): Partial<Layer> => ({ zoom: Math.min(1, Math.max(phone ? shape() / 0.5625 : 0, (0.5 * shape()) / (RING + 0.02))) });
  // laptops: on screens squarer than the painting its sides are cut; scene 13 keeps its left edge in view, then steps
  // back as it becomes the plan, so the whole framed plan shows beside the words
  const s13Fit = (l: Layer, p: number): Layer => {
    const sa = canvas.clientWidth / Math.max(1, canvas.clientHeight), ia = l.w / l.h;
    if (phone || sa >= ia) return l;
    const w = smooth(clamp((p - 0.62) / 0.3));
    return { ...l, sx: (-(1 - sa / ia) / 2) * (1 - w), zoom: 1 - (1 - sa / ia) * w };
  };
  const fitted = (id: string, l: Layer, p: number): Layer =>
    id === "s06" ? { ...l, ...s06Room(p) } : id === "s13" ? s13Fit(l, p) : id === "s15" ? { ...l, ...s15Fit(), melt: 0.03 + 0.13 * (1 - smooth(clamp(p / 0.5))) } : l;
  const film = (id: string, y: number) =>
    clamp((y - T[id]) / Math.max(1, SPAN[id] ? Math.min(SPAN[id] * H, Hs[id] - 0.8 * H) : Hs[id] - 0.8 * H));
  const span = (y: number, from: number, to: number) => clamp((y - from) / Math.max(1, to - from));
  // the slow push in on scenes that are one painting; films carry their own movement
  const heldZoom = (id: string, y: number) => {
    if (id === "s01") return 1 + (phone ? 0.03 : 0.15) * span(y, T.s01, T.s02);
    if (id === "s12") return 1; // the parchment scene 11 ended on, lying still under the work
    if (id === "s16") return 1 + 0.06 * span(y, T.s16 - AR("s16") * H, T.s17 - AR("s17") * H);
    return 1 + 0.10 * span(y, T.s07 - AR("s07") * H, T.s09); // the open sky of scenes 7 and 8 is one painting
  };

  // ---- frames: a frame of a film as a layer, or the nearest still while frames stream in
  const frame = (id: string, p: number): Layer | null => {
    const n = loader.count(id);
    const f = n ? loader.frame(id, filmIdx(id, p)) : null;
    diag.drew(id, Boolean(f));
    const l = f ? { key: f.key, src: f.bmp, w: f.bmp.width, h: f.bmp.height } : still(ENDS[id][p < 0.5 ? 0 : 1]);
    if (!l) return null;
    return fitted(id, l, p);
  };
  // two neighbouring frames and how far the reader is between them, so a film moves on every screen refresh instead of
  // stepping. At rest it settles on the nearer frame, so nobody is left looking at a double exposure.
  let rest = 0;
  const between = (id: string, p: number): { a: Layer; b: Layer; t: number; mode: number; flow: NonNullable<DrawState["flow"]> } | null => {
    const at = clamp(p) * Math.max(0, loader.count(id) - 1), i = Math.floor(at), f = at - i;
    const t = f + (Math.round(f) - f) * smooth(rest);
    if (t < 0.02 || t > 0.98) return null; // one frame is enough: frame() picks the nearer one
    const a = loader.exact(id, i), b = loader.exact(id, i + 1);
    const flow = loader.flow(id, i);
    if (!a || !b || !flow) return null;
    const layer = (x: { key: string; bmp: ImageBitmap }): Layer => {
      const l: Layer = { key: x.key, src: x.bmp, w: x.bmp.width, h: x.bmp.height };
      return fitted(id, l, p);
    };
    return { a: layer(a), b: layer(b), t, mode: MODE.film, flow };
  };
  const filmIdx = (id: string, p: number) => Math.round(clamp(p) * Math.max(0, loader.count(id) - 1));
  // how a scene opens and how it ends, as one picture, for the hand overs
  const opens = (id: string, y: number): Layer | null => {
    if (!HELD[id]) return frame(id, 0);
    const l = still(HELD[id]);
    return l && { ...l, zoom: heldZoom(id, y) };
  };
  const ends = (id: string, y: number): Layer | null => (HELD[id] ? opens(id, y) : SETTLE[id] ? still(SETTLE[id][1]) : frame(id, 1));
  // a point of the whole painting in the phone's 9:16 crop
  const inCrop = (pt: Pt, name: string): Pt => (phone ? { x: (pt.x - CROP[name]) / 0.3164 + 0.5, y: pt.y } : pt);

  // ---- the hero: the poster still, then the loop once it plays (crossfaded over 0.6 s)
  let videoAt = 0;
  const hero = (now: number): { a: Layer; b: Layer | null; t: number } | null => {
    const s = still("s01");
    if (!s) return null;
    if (arrived && video && video.readyState >= 2 && (!video.paused || video.hasAttribute("data-held"))) {
      if (!videoAt) videoAt = now;
      const v: Layer = { key: "hero:loop", src: video, w: video.videoWidth || 1600, h: video.videoHeight || 900, live: true };
      const t = clamp((now - videoAt) / 600);
      return t >= 1 ? { a: v, b: null, t: 0 } : { a: s, b: v, t: smooth(t) };
    }
    return { a: s, b: null, t: 0 };
  };

  // ---- the arrival: coarse lapis pixels that resolve into the sharp painting, once, on load
  // The clock advances at most 50 ms per drawn frame, so a stall (the first texture upload, the page hydrating)
  // cannot swallow the arrival: the visitor always sees the pixels resolve.
  let arrivalMs = 0;
  let arrivalLast = 0;
  let arrived = skipArrival;
  const finishArrival = () => {
    if (arrived) return;
    arrived = true;
    diag.mark("arrived");
    onArrived();
  };
  const arrivalAmount = (now: number) => {
    if (arrived) return 0;
    if (arrivalLast) arrivalMs += Math.min(50, now - arrivalLast);
    arrivalLast = now;
    const k = clamp(arrivalMs / ARRIVAL_MS);
    if (k >= 1) {
      finishArrival();
      if (!phone) setTimeout(startLoading, 1200);
    }
    return 1 - easeOut(k);
  };

  // ---- what to draw at a scroll position
  type Shot = Omit<DrawState, "time"> & { show?: number };

  // how one scene becomes the next, t from 0 to 1 while the next one arrives (HANDOFF.md, scene table)
  const handOver = (prev: string, id: string, t: number, y: number, now: number): Shot | null => {
    if (id === "s02") {
      // a flash from the bowl, the edges break into lapis pixels, the film's first frame shows through
      const b = frame("s02", 0);
      if (phone) return b && { a: b, mode: MODE.none, t: 0, show: smooth(t) };
      const h = hero(now);
      if (!h || !b) return null;
      const a = h.b && h.t > 0.5 ? h.b : h.a;
      a.zoom = heldZoom("s01", y);
      return { a, b, mode: MODE.breakup, t, flash: { ...BOWL, amt: Math.sin(Math.PI * t) * 0.9 } };
    }
    const a = ends(prev, y), b = opens(id, y);
    if (!a || !b) return null;
    if (id === "s03") return crumble(a, b, t);
    if (id === "s09") {
      // fly into the golden glint on the horizon: it slides to where the tag is, flares, and the tag is there
      const k = smooth(t), z = 1 + 5 * k * k;
      const g = inCrop(GLINT, "s08"), to = toImage(toScreen(inCrop(TAG9, "s09"), b), a);
      const w = smooth(clamp(t / 0.7));
      Object.assign(a, { zoom: (a.zoom ?? 1) * z, ox: g.x, oy: g.y, sx: (g.x - to.x) * w, sy: (g.y - to.y) * w });
      b.zoom = 1 + 0.35 * (1 - easeOut(clamp((t - 0.45) / 0.55)));
      b.ox = inCrop(TAG9, "s09").x; b.oy = TAG9.y;
      const at = { x: toScreen(g, a).x + (toScreen(to, a).x - toScreen(g, a).x) * w, y: toScreen(g, a).y + (toScreen(to, a).y - toScreen(g, a).y) * w };
      return { a, b, mode: MODE.crossfade, t: smooth(clamp((t - 0.42) / 0.38)), flash: { ...at, amt: Math.exp(-Math.pow((t - 0.55) / 0.2, 2)) * 1.25 } };
    }
    if (id === "s13") return { a, b, mode: MODE.paper, t };
    if (id === "s14") return { a, b, mode: MODE.rise, t };
    if (id === "s16") {
      // push through the halo: the ring grows past the edges of the screen with the canopy inside it
      const z = 1 + 2.4 * t * t;
      a.zoom = (a.zoom ?? 1) * z;
      const c = toScreen({ x: 0.5, y: 0.5 }, a);
      const tall = Math.max(1, (canvas.clientWidth / Math.max(1, H)) / (a.w / a.h));
      b.zoom = (b.zoom ?? 1) * (1.18 - 0.18 * easeOut(t));
      return { a, b, mode: MODE.portal, t, portal: { ...c, r: RING * tall * a.zoom }, drift: t };
    }
    if (id === "s17") b.zoom = (a.zoom ?? 1); // the film opens on the same canopy: carry its size over
    return { a, b, mode: MODE.crossfade, t: smooth(t), ...(id === "s18" || id === "s15" ? { drift: 1 - t } : {}) };
  };

  // one scene on its own
  const alone = (id: string, y: number, now: number): Shot | null => {
    if (id === "s01") {
      if (phone) return null; // the hero is laid out in the page there
      const h = hero(now);
      if (!h) return null;
      h.a.zoom = heldZoom("s01", y);
      if (h.b) h.b.zoom = h.a.zoom;
      return { a: h.a, b: h.b, mode: MODE.crossfade, t: h.t, dither: arrivalAmount(now) };
    }
    if (HELD[id]) { const a = opens(id, y); return a && { a, mode: MODE.none, t: 0 }; }
    const p = film(id, y);
    const drift = id === "s18" || id === "s15" ? 0 : 1; // the constellation and the engraving are drawn over these two, so they stand still
    const [share, name] = SETTLE[id] ?? [1, ""];
    const a = frame(id, p / share);
    if (!a) return null;
    const mid = p <= share ? between(id, p / share) : null;
    if (mid) {
      if (id === "s17") mid.a.zoom = mid.b.zoom = 1 + 0.06 * (1 - smooth(clamp(p / 0.4)));
      return { ...mid, drift };
    }
    if (id === "s17") a.zoom = 1 + 0.06 * (1 - smooth(clamp(p / 0.4)));
    if (p <= share || !name) return { a, mode: MODE.none, t: 0, drift };
    const b = still(name);
    return b && { a, b, mode: MODE.crossfade, t: smooth((p - share) / (1 - share)), drift };
  };

  const paint = (y: number, now: number): Shot | null => {
    // the scene the reader is in, or arriving in
    let i = 0;
    while (i + 1 < ORDER.length && y >= T[ORDER[i + 1]] - AR(ORDER[i + 1]) * H) i++;
    const id = ORDER[i], prev = ORDER[i - 1];
    if (phone && (id === "s18" || id === "s19")) {
      // the night sky fades into the form's own layout, which holds the Herald in a band at the foot
      const a = ends("s17", y), t = arrive("s18", y);
      return id === "s18" && t < 1 && a ? { a, mode: MODE.none, t: 0, show: 1 - smooth(t) } : null;
    }
    let shot: Shot | null;
    if (id === "s07" || (id === "s08" && y < T.s08)) {
      // scene 7: the tag flashes, lapis pixels pour out from it over the cream and clear to the open sky of scene 8
      const t = span(y, T.s07 - AR("s07") * H, T.s08);
      const a = ends("s06", y), b = opens("s08", y);
      if (!a || !b) return null;
      const tag = inCrop(TAG, "s06"), za = a.zoom ?? 1, ox = a.ox ?? 0.5, oy = a.oy ?? 0.5;
      const from = toScreen(phone ? tag : { x: ox + (tag.x - ox) * za - (a.sx ?? 0), y: oy + (tag.y - oy) * za }, a);
      shot = { a, b, mode: MODE.flood, t: smooth(t), flood: from, flash: { ...from, amt: Math.max(0, 1 - t / 0.18) * 0.8 } };
    } else shot = i > 0 && y < T[id] ? handOver(prev, id, arrive(id, y), y, now) : alone(id, y, now);

    if (shot && !phone) {
      // the bare paper comes in just before a scene's words and has gone before its picture leaves
      const v = VEIL[id] ?? VEIL[prev];
      if (v) {
        const own = VEIL[id] ? id : prev, next = ORDER[ORDER.indexOf(own) + 1];
        const amt = smooth(span(y, T[own] - 0.35 * H, T[own] + 0.1 * H)) * (1 - smooth(span(y, T[next] - 0.78 * H, T[next] - 0.42 * H)));
        if (amt > 0) shot.veil = { ...v, amt: v.amt * amt };
      }
    }
    return shot;
  };

  // the bowl's crumble into scene 3; asked for less motion mid visit, a plain crossfade instead
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const crumble = (a: Layer, b: Layer, t: number): Shot => {
    if (reduce.matches) return { a, b, mode: MODE.crossfade, t: smooth(t) };
    const c = inCrop({ x: RIM_EDGE[0], y: RIM_EDGE[1] }, "s02_last");
    return { a, b, mode: MODE.crumble, t, cell: phone ? 22 : 30, edge: [c.x, c.y, RIM_EDGE[2] / (phone ? 0.3164 : 1), RIM_EDGE[3]] };
  };

  // image uv to screen uv for the cover fit, for flood and flash origins
  const toScreen = (pt: { x: number; y: number }, img: { w: number; h: number }) => {
    const sa = canvas.clientWidth / Math.max(1, canvas.clientHeight), ia = img.w / img.h;
    const s = sa > ia ? { x: 1, y: ia / sa } : { x: sa / ia, y: 1 };
    return { x: (pt.x - 0.5) / s.x + 0.5, y: (pt.y - 0.5) / s.y + 0.5 };
  };

  const toImage = (pt: Pt, img: { w: number; h: number }): Pt => {
    const sa = canvas.clientWidth / Math.max(1, canvas.clientHeight), ia = img.w / img.h;
    const s = sa > ia ? { x: 1, y: ia / sa } : { x: sa / ia, y: 1 };
    return { x: (pt.x - 0.5) * s.x + 0.5, y: (pt.y - 0.5) * s.y + 0.5 };
  };

  // ---- laptops: the painting leans a few pixels with the pointer, like a print held in the hand
  const lean = { x: 0, y: 0, tx: 0, ty: 0 };
  const onPointer = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    lean.tx = e.clientX / window.innerWidth - 0.5;
    lean.ty = e.clientY / window.innerHeight - 0.5;
  };
  if (!phone && !reduce.matches) window.addEventListener("pointermove", onPointer, { passive: true });
  const stars = createStarfall(canvas);
  const answers = createAnswers(canvas);
  const answer = (y: number) => {
    const t = arrive("s16", y), show = smooth(clamp((arrive("s15", y) - 0.55) / 0.45)) * (1 - clamp(t / 0.28));
    if (show <= 0) return answers.clear();
    const p = film("s15", y), g = tagAt(p), z = (s15Fit().zoom ?? 1) * (1 + 2.4 * t * t);
    const img = phone ? { w: 9, h: 16 } : { w: 16, h: 9 }, W = canvas.clientWidth, h = canvas.clientHeight;
    const c = toScreen({ x: 0.5 + ((phone ? (g.x - 0.5) / 0.3164 : g.x - 0.5)) * z, y: 0.5 + (g.y - 0.5) * z }, img);
    const tall = Math.max(1, W / Math.max(1, h) / (img.w / img.h));
    answers.draw(show, p, { x: c.x * W, y: c.y * h, ry: g.ry * z * tall * h });
  };

  // ---- the loop: runs while the canvas has something to show, sleeps otherwise
  let raf = 0;
  let dead = false;
  let lastShow = -1;
  let lastFocus = "";
  const setShow = (v: number) => {
    if (Math.abs(v - lastShow) < 0.001) return;
    lastShow = v;
    canvas.style.opacity = v.toFixed(3);
    canvas.style.visibility = v > 0 ? "visible" : "hidden";
  };
  const focusLoader = (y: number) => {
    // where the reader is, by film, so the loader keeps the frames around them decoded
    let k = 0;
    for (let j = 0; j < films.length; j++) if (T[films[j]] !== undefined && y >= T[films[j]] - AR(films[j]) * H) k = j;
    const id = films[k];
    const p = film(id, y) / (SETTLE[id]?.[0] ?? 1);
    const key = `${id}:${filmIdx(id, p)}`;
    if (key === lastFocus) return;
    lastFocus = key;
    // the film being watched, the one before it and the next two
    loader.focus(id, filmIdx(id, p), films.slice(Math.max(0, k - 1), k + 3));
    // and the stills those scenes open and close on
    if (loading) for (const f of films.slice(k, k + 3)) for (const n of ENDS[f]) still(n);
    if (loading && y > T.s05) still("s08");
    if (loading && y > T.s13) still("s16");
  };
  // The picture follows the scroll like something with weight: it starts softly, has a top speed and lands softly, so a
  // flick of the wheel plays the film instead of skipping it. It never trails by more than LAG of a screen, and a long
  // jump (a link, the End key) goes straight there.
  let eased = -1;
  let speed = 0;
  let last = 0;
  let idle = 0;
  const TIME = phone ? 0.13 : 0.24, TOP = 1.5, LAG = 0.75;
  const glide = (y: number, ms: number) => {
    if (eased < 0 || Math.abs(y - eased) > 2.5 * H || reduce.matches) { speed = 0; return (eased = y); }
    // a critically damped spring (it cannot overshoot), stepped exactly for any frame length
    const dt = ms / 1000, w = 2 / TIME, x = w * dt, k = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
    const reach = TOP * H * TIME, off = Math.max(-reach, Math.min(reach, eased - y)), aim = eased - off;
    const tmp = (speed + w * off) * dt;
    speed = (speed - w * tmp) * k;
    let next = aim + (off + tmp) * k;
    if ((y - eased > 0) === (next > y)) { next = y; speed = 0; }
    next = Math.max(y - LAG * H, Math.min(y + LAG * H, next));
    if (Math.abs(y - next) < 0.3 && Math.abs(speed) < 8) { next = y; speed = 0; }
    return (eased = next);
  };
  // phones: the hero and the form are laid out in the page, so the canvas has to come and go with the page itself
  const inPage = (y: number, real: number) => {
    if (!phone) return y;
    const from = T.s02 - AR("s02") * H;
    return real <= from || real >= T.s18 ? real : Math.max(from + 1, Math.min(T.s18 - 1, y));
  };
  // a machine that cannot keep up gets a slightly softer picture, not a stuttering one
  let slow = 0;
  const keepUp = (gap: number, moving: boolean) => {
    if (!moving || gap > 200) return;
    slow = clamp(slow + (gap > 24 ? 1 : -0.7), 0, 40);
    if (slow >= 40) { slow = 0; comp.soften(); }
  };
  // scene 19's falling stars, over the canvas on laptops and over the still on phones
  const fall = (y: number, now: number) =>
    stars.draw(span(y, T.s19 - 0.45 * H, T.s20 - 0.75 * H), now, (pt) =>
      phone ? toScreen({ x: (pt.x - 0.21) / 0.3164 + 0.5, y: pt.y }, { w: 9, h: 16 }) : toScreen(pt, { w: 16, h: 9 }));
  const tick = (now: number) => {
    raf = 0;
    if (dead) return;
    if (T.s02 === undefined) measure();
    const real = window.scrollY;
    const dt = Math.min(64, now - last || 16);
    const y = inPage(glide(real, dt), real);
    // nothing scrolling and no loop playing: half the frames are plenty for the slow drift
    idle = y === real ? idle + 1 : 0;
    if (idle > 30 && idle % 2 && y > T.s02) { raf = requestAnimationFrame(tick); return; }
    keepUp(now - last, y !== real);
    last = now;
    rest = clamp(rest + (y === real ? dt / 320 : -dt / 160));
    focusLoader(y);
    // a visitor already past the hero (an early scroll, a reload mid page, the back button) has no arrival to wait for
    if (!phone && !arrived && arrive("s02", y) > 0) { finishArrival(); startLoading(); }
    const over = !phone && real >= (T.s20 ?? Infinity); // the footer covers the screen
    const s = over ? null : paint(y, now);
    if (!s) {
      answers.clear();
      // nothing to show here (or before the first picture is ready): let the still story through
      const night = phone && y > T.s19 - AR("s19") * H && y < (T.s20 ?? 0);
      if (night) fall(y, now);
      else stars.clear();
      const before = !phone && !arrived;
      setShow(before ? Math.max(0, lastShow) : 0);
      if (before || night || y !== real) raf = requestAnimationFrame(tick);
      return;
    }
    if (!phone) {
      lean.x += (lean.tx - lean.x) * (1 - Math.exp(-dt / 260));
      lean.y += (lean.ty - lean.y) * (1 - Math.exp(-dt / 260));
      const k = s.drift ?? 1;
      for (const l of [s.a, s.b]) if (l) { l.sx = (l.sx ?? 0) + lean.x * 0.009 * k; l.sy = (l.sy ?? 0) + lean.y * 0.007 * k; }
    }
    comp.resize(canvas);
    comp.draw({ ...s, time: now / 1000 });
    answer(y);
    // phones: how much of the canvas shows follows the page, not the glide
    setShow(!phone ? s.show ?? 1 : real < T.s02 ? smooth(arrive("s02", real)) : 1 - smooth(arrive("s18", real)));
    fall(y, now);
    // keep drawing while on screen: the drift, the hero loop and the arrival all move with time
    raf = requestAnimationFrame(tick);
  };
  const wake = () => {
    if (!raf && !dead) raf = requestAnimationFrame(tick);
  };

  const onScroll = () => wake();
  const firstScroll = () => startLoading();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  window.addEventListener("scroll", firstScroll, { passive: true, once: true });
  const lost = (e: Event) => {
    e.preventDefault();
    dead = true;
    cancelAnimationFrame(raf);
    setShow(0);
    diag.engine("off: WebGL context lost, still story shown");
    onFail();
  };
  canvas.addEventListener("webglcontextlost", lost);
  canvas.addEventListener("webglcontextrestored", onRestored);

  loader.onFrame = wake;
  loader.init().then(() => {
    if (dead) return;
    // frames wait for the picture the visitor sees first: on laptops the arrival, on phones the page load
    if (phone) {
      // a short breath after the load, so the first screen has the phone to itself; the first scroll starts it at once
      if (document.readyState === "complete") later();
      else window.addEventListener("load", later, { once: true });
    }
    wake();
  });
  // The films stream from whichever comes first: the first scroll, 1.2 s after the arrival, or 4 s after the page
  // loads. It never depends on the arrival alone. The stills that stand in for frames still on their way come with it.
  let loading = false;
  let breath = 0;
  function later() { breath = window.setTimeout(startLoading, 1500); }
  function startLoading() {
    if (dead || loading) return;
    loading = true;
    loader.start();
    for (const n of ["s02_last", "s03_first", "s03_last"]) still(n);
    lastFocus = "";
    wake();
  }
  if (!phone) still("s01");
  const loadTimer = window.setTimeout(startLoading, skipArrival ? 0 : 4000);
  measure();
  wake();

  return {
    measure,
    destroy() {
      dead = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("pointermove", onPointer);
      stars.destroy();
      answers.destroy();
      window.removeEventListener("scroll", firstScroll);
      window.removeEventListener("load", later);
      window.clearTimeout(breath);
      window.clearTimeout(loadTimer);
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      loader.destroy();
      for (const b of stills.values()) b?.close();
      stills.clear();
      comp.destroy();
      canvas.style.opacity = "0";
      canvas.style.visibility = "hidden";
    },
  };
}

export type Engine = NonNullable<ReturnType<typeof createEngine>>;
