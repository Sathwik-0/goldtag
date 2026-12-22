// Scroll to picture for the painted canvas (HANDOFF.md, Scroll engine; Phase 2: arrival and chapter 1).
// The canvas sits over the still story from the hero to scene 7 and steps aside at scene 8, where the still
// story (and every motion added in the polish) carries on. On phones it only plays scene 2's frames.
// Positions come from the scene sections; nothing is drawn from a scroll event, only in one animation frame loop.
import { Compositor, MODE, type DrawState, type Layer } from "./gl/compositor";
import { FrameLoader } from "./loader";
import { push } from "../motion";
import { asset } from "./asset";
import { diag, note } from "./diag";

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

const FILMS = ["s02", "s03", "s04", "s05", "s06"];
const BOWL = { x: 0.578, y: 0.632 }; // the bowl in s01, image uv: scene 2's flash and breakup start here
const TAG = { x: 0.930, y: 0.614 }; // the tag in s06's last frame: scene 7's flood pours from here
const ARRIVE = 0.65; // a scene arrives over the last 65% of a screen before its top reaches the top (Story.tsx: top 35%)
const ARRIVAL_MS = 1500; // the hero comes into focus from coarse pixels (HANDOFF: about 1.5 s)
const S02_FILM = 0.75; // scene 2: the trimmed clip fills the first three quarters, then it settles on s02_last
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
  diag.engine(phone ? "running: phone, scene 2 frames" : "running: laptop, arrival and chapter 1");
  const loader = new FrameLoader(phone ? ["s02"] : FILMS, phone ? "768" : "1440");
  const video = phone ? null : sections[0]?.querySelector<HTMLVideoElement>(".hero-loop") ?? null;

  // ---- stills, fetched once from the same files the still story uses, so the browser cache serves them
  const stills = new Map<string, ImageBitmap | null>();
  const stillUrl = (name: string) => {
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
  const arrive = (id: string, y: number) => clamp((y - (T[id] - ARRIVE * H)) / (ARRIVE * H));
  // how far the scene's own film has run: from its top at the top of the screen until the next scene starts arriving
  const film = (id: string, y: number) => clamp((y - T[id]) / Math.max(1, Hs[id] - ARRIVE * H));
  // the still story's slow push for a scene (Story.tsx 2b), so the hand over to it at scene 8 is seamless
  const pushOf = (id: string, y: number, from: number) => {
    const amount = phone ? push.phone : push.desk;
    const first = sections[0]?.dataset.scene === id;
    const p = first ? clamp((y - T[id]) / Hs[id]) : clamp((y - (T[id] - H)) / (Hs[id] + H));
    return from + (amount - 1) * p;
  };

  // ---- frames: a frame of a film as a layer, or the nearest still while frames stream in
  const fallback: Record<string, [string, string]> = {
    s02: ["s01", "s02_last"], s03: ["s03_first", "s03_last"], s04: ["s04_last", "s04_last"],
    s05: ["s05_first", "s05_last"], s06: ["s06_first", "s06_last"],
  };
  const phoneShift = (img: { w: number; h: number }, focus: number): Partial<Layer> => {
    const sa = canvas.clientWidth / Math.max(1, canvas.clientHeight), ia = img.w / img.h;
    if (sa >= ia) return {};
    const half = (1 - sa / ia) / 2;
    return { sx: clamp(focus - 0.5, -half, half) };
  };
  const frame = (id: string, p: number): Layer | null => {
    const n = loader.count(id);
    const idx = Math.round(clamp(p) * Math.max(0, n - 1));
    const f = n ? loader.frame(id, idx) : null;
    diag.drew(id, Boolean(f));
    const l: Layer | null = f
      ? { key: f.key, src: f.bmp, w: f.bmp.width, h: f.bmp.height }
      : still(fallback[id][p < 0.5 ? 0 : 1]);
    if (l && phone) Object.assign(l, phoneShift(l, 0.6));
    return l;
  };
  const filmIdx = (id: string, p: number) => Math.round(clamp(p) * Math.max(0, loader.count(id) - 1));

  // ---- the hero: the poster still, then the loop once it plays (crossfaded over 0.6 s)
  let videoAt = 0;
  const hero = (now: number): { a: Layer; b: Layer | null; t: number } | null => {
    const s = still("s01");
    if (!s) return null;
    if (arrived && video && video.readyState >= 2 && !video.paused) {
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

  // ---- what to draw at a scroll position (desktop): the whole of chapter 1, ending on scene 8's still
  const desk = (y: number, now: number): (DrawState & { show: number }) | null => {
    const out = (s: Omit<DrawState, "time">, show = 1) => ({ ...s, time: now / 1000, show });
    if (y >= T.s08) return null;

    if (arrive("s02", y) <= 0) {
      const h = hero(now);
      if (!h) return null;
      const z = pushOf("s01", y, 1);
      h.a.zoom = z;
      if (h.b) h.b.zoom = z;
      return out({ a: h.a, b: h.b, mode: MODE.crossfade, t: h.t, dither: arrivalAmount(now) });
    }
    if (y < T.s02) {
      // scene 2 arrives: a flash from the bowl, the edges break into lapis pixels, the film's first frame shows through
      const t = arrive("s02", y);
      const h = hero(now);
      const b = frame("s02", 0);
      if (!h || !b) return null;
      h.a.zoom = pushOf("s01", y, 1);
      return out({ a: h.b && h.t > 0.5 ? h.b : h.a, b, mode: MODE.breakup, t, flash: { ...BOWL, amt: Math.sin(Math.PI * t) * 0.9 } });
    }
    if (y < T.s03 - ARRIVE * H) {
      const p = film("s02", y);
      if (p < S02_FILM) {
        const a = frame("s02", p / S02_FILM);
        return a ? out({ a, mode: MODE.none, t: 0 }) : null;
      }
      const a = frame("s02", 1), b = still("s02_last");
      return a && b ? out({ a, b, mode: MODE.crossfade, t: smooth((p - S02_FILM) / (1 - S02_FILM)) }) : null;
    }
    if (y < T.s03) {
      // scene 3: the bowl crumbles from its outer edge and the engraver shows through (a crossfade under reduced motion)
      const a = still("s02_last"), b = frame("s03", 0);
      return a && b ? out(crumble(a, b, arrive("s03", y))) : null;
    }
    // scenes 3 to 6: each film scrubs through its own range; the next one crossfades in as it arrives
    for (const [id, next] of [["s03", "s04"], ["s04", "s05"], ["s05", "s06"]] as const) {
      if (y < T[next] - ARRIVE * H) {
        const a = frame(id, film(id, y));
        return a ? out({ a, mode: MODE.none, t: 0 }) : null;
      }
      if (y < T[next]) {
        const a = frame(id, 1), b = frame(next, 0);
        return a && b ? out({ a, b, mode: MODE.crossfade, t: smooth(arrive(next, y)) }) : null;
      }
    }
    if (y < T.s07 - ARRIVE * H) {
      const a = frame("s06", film("s06", y));
      return a ? out({ a, mode: MODE.none, t: 0 }) : null;
    }
    // scene 7: the tag flashes, lapis pixels pour out from it over the cream and clear to the open sky of scene 8.
    // The sky is drawn at the still story's own push, and the drift dies away, so scene 8 takes over without a seam.
    const t = clamp((y - (T.s07 - ARRIVE * H)) / (T.s08 - (T.s07 - ARRIVE * H)));
    const a = frame("s06", 1), b = still("s08");
    if (!a || !b) return null;
    // the still story shows s08 twice here (scene 7 pushing from 1, scene 8 from where that ends), crossfading
    // between them as scene 8 arrives; follow the same blend so the hand over at scene 8 is exact
    const amount = phone ? push.phone : push.desk;
    b.zoom = pushOf("s07", y, 1) + (pushOf("s08", y, amount) - pushOf("s07", y, 1)) * arrive("s08", y);
    return out({
      a, b, mode: MODE.flood, t: smooth(t), flood: toScreen(TAG, a),
      flash: { ...toScreen(TAG, a), amt: Math.max(0, 1 - t / 0.18) * 0.8 },
      drift: 1 - smooth(clamp((t - 0.6) / 0.4)),
    });
  };

  // the bowl's crumble into scene 3; asked for less motion mid visit, a plain crossfade instead
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const crumble = (a: Layer, b: Layer, t: number): Omit<DrawState, "time"> =>
    reduce.matches
      ? { a, b, mode: MODE.crossfade, t: smooth(t) }
      : { a, b, mode: MODE.crumble, t, cell: phone ? 22 : 30, edge: RIM_EDGE };

  // ---- phones: only scene 2 plays, over the still story; the canvas fades in as it arrives and out to s02_last
  const mobile = (y: number, now: number): (DrawState & { show: number }) | null => {
    const inA = arrive("s02", y);
    if (inA <= 0 || y >= T.s03) return null;
    if (y >= T.s03 - ARRIVE * H) {
      // the bowl crumbles into the engraver, on the two stills, cropped and pushed like the still story's
      const a = still("s02_last"), b = still("s03_first");
      if (!a || !b) return null;
      Object.assign(a, phoneShift(a, 0.70), { zoom: pushOf("s02", y, 1) });
      Object.assign(b, phoneShift(b, 0.72), { zoom: pushOf("s03", y, 1) });
      return { ...crumble(a, b, arrive("s03", y)), time: now / 1000, show: 1 };
    }
    const p = film("s02", y);
    const k = y < T.s02 ? 0 : Math.min(1, p / S02_FILM);
    const a = frame("s02", k);
    if (!a) return null;
    // line up with the portrait crops it fades over: the hero's at the start (x 0.53), s02_last's at the end (0.70),
    // and the same push the still story gives them
    Object.assign(a, phoneShift(a, 0.53 + 0.17 * smooth(k)));
    a.zoom = y < T.s02 ? pushOf("s01", y, 1) : pushOf("s02", y, 1);
    if (y >= T.s02 && p >= S02_FILM) {
      // the clip settles on s02_last, here on the canvas so the crumble can start from it
      const b = still("s02_last");
      if (b) {
        Object.assign(b, phoneShift(b, 0.70), { zoom: a.zoom });
        return { a, b, mode: MODE.crossfade, t: smooth(clamp((p - S02_FILM) / (1 - S02_FILM))), time: now / 1000, show: 1 };
      }
    }
    return { a, mode: MODE.none, t: 0, time: now / 1000, show: y < T.s02 ? smooth(inA) : 1 };
  };

  // image uv to screen uv for the cover fit, for flood and flash origins
  const toScreen = (pt: { x: number; y: number }, img: { w: number; h: number }) => {
    const sa = canvas.clientWidth / Math.max(1, canvas.clientHeight), ia = img.w / img.h;
    const s = sa > ia ? { x: 1, y: ia / sa } : { x: sa / ia, y: 1 };
    return { x: (pt.x - 0.5) / s.x + 0.5, y: (pt.y - 0.5) / s.y + 0.5 };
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
    let id = "s02";
    for (const f of loader.tier === "768" ? ["s02"] : FILMS) if (T[f] !== undefined && y >= T[f] - ARRIVE * H) id = f;
    const p = id === "s02" ? film("s02", y) / S02_FILM : film(id, y);
    const key = `${id}:${filmIdx(id, p)}`;
    if (key !== lastFocus) {
      lastFocus = key;
      loader.focus(id, filmIdx(id, p), loader.tier === "768" ? ["s02"] : FILMS);
    }
  };
  const tick = (now: number) => {
    raf = 0;
    if (dead) return;
    const y = window.scrollY;
    if (T.s02 === undefined) measure();
    focusLoader(y);
    // a visitor already past the hero (an early scroll, a reload mid page, the back button) has no arrival to wait for
    if (!phone && !arrived && arrive("s02", y) > 0) { finishArrival(); startLoading(); }
    const s = phone ? mobile(y, now) : desk(y, now);
    if (!s) {
      // nothing to show here (past scene 7, or before the first picture is ready): let the still story through
      setShow(phone || y >= (T.s08 ?? Infinity) || arrived ? 0 : Math.max(0, lastShow));
      if (!phone && !arrived && y < (T.s08 ?? Infinity)) raf = requestAnimationFrame(tick);
      return;
    }
    comp.resize(canvas);
    comp.draw(s);
    setShow(s.show);
    // keep drawing while on screen: film grain, the hero loop and the arrival all move with time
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
      // the two stills the crumble runs on
      still("s02_last");
      still("s03_first");
      if (document.readyState === "complete") startLoading();
      else window.addEventListener("load", startLoading, { once: true });
    }
    wake();
  });
  // Chapter 1 streams from whichever comes first: the first scroll, 1.2 s after the arrival, or 4 s after the page
  // loads. It never depends on the arrival alone. The stills that stand in for frames still on their way come with it.
  let loading = false;
  function startLoading() {
    if (dead || loading) return;
    loading = true;
    loader.start();
    if (phone) return;
    for (const n of ["s02_last", "s03_first", "s08", "s04_last", "s05_first", "s06_first", "s06_last", "s03_last", "s05_last"]) still(n);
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
      window.removeEventListener("scroll", firstScroll);
      window.removeEventListener("load", startLoading);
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
