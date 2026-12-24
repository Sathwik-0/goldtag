// Why the painted canvas is or is not playing, in one place.
// Every switch that hands the home page back to the still story records its reason here instead of failing
// silently. In development a missing or broken frame is a console error (the Next.js overlay shows it).
// On preview deployments (*.vercel.app, never the production domain) the report is sent once to /api/diag,
// which writes it to the deployment's runtime log. Add ?diag to the URL to see the report on the page.

type Report = {
  t: number;
  page: string;
  ua: string;
  screen: string;
  html: string;
  reduce: boolean;
  saveData: boolean;
  webgl2: string;
  probe: string; // the real getContext test made before first paint (app/layout.tsx)
  gate: string; // window width when the page chose the laptop or phone path
  marks: Record<string, number>; // ms after load when things happened (arrived, loaderStarted)
  engine: string;
  frames: Record<string, { ok: number; missing: number; bad: number; drawn: number; fallback: number }>;
  notes: string[];
};

const dev = process.env.NODE_ENV !== "production";
const r: Report = {
  t: 0, page: "", ua: "", screen: "", html: "", reduce: false, saveData: false,
  webgl2: "not checked", probe: "", gate: "", marks: {}, engine: "not started", frames: {}, notes: [],
};

const film = (f: string) => (r.frames[f] ??= { ok: 0, missing: 0, bad: 0, drawn: 0, fallback: 0 });

/** Something the reader should have seen did not happen: keep the reason (and shout in development). */
export function note(msg: string, loud = false) {
  if (r.notes.length < 40 && !r.notes.includes(msg)) r.notes.push(msg);
  if (dev && loud) console.error(`[goldtag canvas] ${msg}`);
}

export const diag = {
  /** remember when something first happened, in ms since the page began to load */
  mark(name: string) { r.marks[name] ??= Math.round(performance.now()); },
  engine(state: string) { r.engine = state; },
  webgl2(info: string) { r.webgl2 = info; },
  frameOk(f: string) { film(f).ok++; },
  frameMissing(f: string, url: string, status: number | string) {
    film(f).missing++;
    note(`frame missing: ${url} (${status})`, true);
  },
  frameBad(f: string, url: string, err: unknown) {
    film(f).bad++;
    note(`frame would not decode: ${url} (${String(err)})`, true);
  },
  drew(f: string, real: boolean) { if (real) film(f).drawn++; else film(f).fallback++; },
};

function snapshot(): Report {
  const d = document.documentElement;
  const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
  const g = (window as unknown as { __gt?: { gl: boolean; w: number } }).__gt;
  r.probe = g ? (g.gl ? "ok" : "null") : "did not run";
  r.gate = g ? `${g.w}px` : "unknown";
  r.t = Math.round(performance.now());
  r.page = location.pathname;
  r.ua = navigator.userAgent;
  r.screen = `${innerWidth}x${innerHeight} @${devicePixelRatio}`;
  r.html = [...d.classList].filter((c) => !c.includes("_")).join(" ");
  r.reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  r.saveData = Boolean(nav.connection?.saveData);
  if (r.reduce) note("still story: the device asks for reduced motion");
  if (r.saveData) note("still story: the browser asks to save data");
  return r;
}

const preview = () => location.hostname.endsWith(".vercel.app") || location.hostname === "localhost";

let started = false;
/** Called once on the home page, whether or not the canvas runs. */
export function startDiag() {
  if (started || typeof window === "undefined") return;
  started = true;
  (window as unknown as { __goldtag: () => Report }).__goldtag = snapshot;
  let sent = false;
  const send = () => {
    if (sent || !preview()) return;
    sent = true;
    const body = JSON.stringify(snapshot());
    if (!navigator.sendBeacon?.("/api/diag", new Blob([body], { type: "application/json" }))) {
      fetch("/api/diag", { method: "POST", body, keepalive: true, headers: { "content-type": "application/json" } }).catch(() => {});
    }
  };
  // once the reader has scrolled into chapter 1 for a while, or when they leave
  let timer = 0;
  const arm = () => {
    if (timer || window.scrollY < innerHeight * 2) return;
    timer = window.setTimeout(send, 8000);
  };
  window.addEventListener("scroll", arm, { passive: true });
  window.addEventListener("pagehide", send);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") send(); });

  if (new URLSearchParams(location.search).has("diag")) {
    const box = document.createElement("pre");
    box.setAttribute("aria-hidden", "true");
    box.style.cssText = "position:fixed;left:8px;bottom:8px;z-index:9999;max-width:min(92vw,560px);max-height:45vh;overflow:auto;margin:0;padding:8px 10px;font:11px/1.35 ui-monospace,monospace;background:rgba(11,10,9,.86);color:#f2f1ed;white-space:pre-wrap;pointer-events:auto";
    document.body.appendChild(box);
    const paint = () => {
      const s = snapshot();
      const fr = Object.entries(s.frames).map(([k, v]) => `${k} ok ${v.ok} missing ${v.missing} bad ${v.bad} drawn ${v.drawn} still ${v.fallback}`).join("\n");
      box.textContent = `html: ${s.html}\nreduced motion: ${s.reduce}  save data: ${s.saveData}\nscreen: ${s.screen}  width at load: ${s.gate}\narrived: ${s.marks.arrived ?? "not yet"}  loader started: ${s.marks.loaderStarted ?? "not yet"}  now: ${s.t}\nwebgl2 test: ${s.probe}\nwebgl2: ${s.webgl2}\nengine: ${s.engine}\n${fr}\n${s.notes.join("\n")}`;
    };
    paint();
    window.setInterval(paint, 1000);
  }
}
