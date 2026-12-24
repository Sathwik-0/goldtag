// Scene 15, "The doubt, answered.": three doubts hang around the golden tag as paper slips. A gold thread runs from the
// tag to each one and marks it answered, then the tag is engraved with the line it has carried since scene 3.
// Everything follows the scroll and stays locked to the painted tag, whose place was measured in the film's own frames.
import { doubtSlips } from "@/content/copy";

const NS = "http://www.w3.org/2000/svg";
// the foot of the tag's disc at 14 even steps through the film, image uv
const FOOT = [0.600, 0.604, 0.611, 0.621, 0.635, 0.647, 0.660, 0.674, 0.688, 0.700, 0.706, 0.711, 0.714, 0.714];
// where the slips hang (their middles), share of the screen: tall screens above and below the halo, wide ones beside it
const TALL = [[0.31, 0.175], [0.67, 0.25], [0.5, 0.775]], SHORT = [[0.3, 0.14], [0.7, 0.238], [0.5, 0.79]], WIDE = [[0.135, 0.27], [0.865, 0.42], [0.145, 0.67]];
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
const part = (p: number, from: number, len: number) => smooth(clamp((p - from) / len));

/** the tag's disc at film position p, in whole image uv (ry in image heights) */
export const tagAt = (p: number) => {
  const x = clamp(p) * (FOOT.length - 1), i = Math.min(FOOT.length - 2, Math.floor(x));
  const foot = FOOT[i] + (FOOT[i + 1] - FOOT[i]) * (x - i), ry = 0.095 + (foot - 0.6) * 0.868;
  return { x: 0.503, y: foot - ry, ry };
};

export function createAnswers(over: HTMLCanvasElement) {
  const root = document.createElement("div");
  root.className = "answers";
  root.setAttribute("aria-hidden", "true"); // the same questions are in scene 8's words
  const svg = document.createElementNS(NS, "svg");
  const line = (d: string, cls: string) => `<path d="${d}" pathLength="1" class="${cls}"/>`;
  const rim = "M34 -73 C62 -56 63 -20 62 8 C60 52 34 88 0 88 C-34 88 -60 52 -62 8 C-63 -20 -62 -56 -34 -73";
  const wave = "M-45 6 C-32 -13 -16 -13 0 0 S32 13 45 -6";
  const paw = '<ellipse cx="0" cy="49" rx="9.5" ry="8"/><ellipse cx="-13" cy="38" rx="3.7" ry="5"/><ellipse cx="-4.7" cy="31.5" rx="3.8" ry="5.4"/><ellipse cx="4.7" cy="31.5" rx="3.8" ry="5.4"/><ellipse cx="13" cy="38" rx="3.7" ry="5"/>';
  svg.innerHTML = doubtSlips.map(() => '<path class="answers__thread" pathLength="1"/>').join("")
    + `<g class="answers__cut"><g class="answers__light" transform="translate(.9 1.1)">${line(rim, "r")}${line(wave, "w")}<g class="p">${paw}</g></g>`
    + `<g class="answers__dark">${line(rim, "r")}${line(wave, "w")}<g class="p">${paw}</g></g></g>`;
  root.append(svg);
  const slips = doubtSlips.map((text) => {
    const el = document.createElement("p");
    el.className = "answers__slip";
    el.textContent = text;
    el.insertAdjacentHTML("beforeend", '<svg class="answers__seal" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11"/><path d="M7 12.4l3.4 3.4L17.2 8.6" pathLength="1"/></svg>');
    root.append(el);
    return el;
  });
  over.after(root);
  const threads = [...svg.querySelectorAll<SVGPathElement>(".answers__thread")];
  const cut = svg.querySelector<SVGGElement>(".answers__cut")!;
  const rims = [...svg.querySelectorAll<SVGPathElement>(".r")], waves = [...svg.querySelectorAll<SVGPathElement>(".w")];
  const paws = [...svg.querySelectorAll<SVGGElement>(".p")];
  let on = false, key = "";
  let size: { w: number; h: number }[] = [];
  const clear = () => { if (on) { on = false; root.style.visibility = "hidden"; } };
  return {
    clear,
    /** tag: the disc's middle and half height in screen pixels */
    draw(show: number, p: number, tag: { x: number; y: number; ry: number }) {
      if (show <= 0) return clear();
      if (!on) { on = true; root.style.visibility = "visible"; key = ""; }
      root.style.opacity = show.toFixed(3);
      const W = root.clientWidth, H = root.clientHeight;
      if (key !== `${W}x${H}`) {
        key = `${W}x${H}`;
        svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
        size = slips.map((s) => ({ w: s.offsetWidth, h: s.offsetHeight }));
      }
      const spots = W >= H ? WIDE : W < 900 && H <= 760 ? SHORT : TALL; // short phones show no chapter strip
      slips.forEach((el, i) => {
        const come = part(p, 0.02 + i * 0.05, 0.14), run = part(p, 0.26 + i * 0.11, 0.13), done = part(p, 0.37 + i * 0.11, 0.06);
        const half = size[i].w / 2 + 14;
        const x = Math.min(W - half, Math.max(half, spots[i][0] * W)), y = Math.max(74 + size[i].h / 2, spots[i][1] * H - p * 10) + (1 - come) * 26;
        el.style.opacity = come.toFixed(3);
        el.style.transform = `translate(${(x - size[i].w / 2).toFixed(1)}px, ${(y - size[i].h / 2).toFixed(1)}px) rotate(${[-1.6, 1.4, 1][i]}deg)`;
        el.style.setProperty("--done", done.toFixed(3));
        // the thread leaves the tag's edge and sags a little on its way to the slip
        const a = Math.atan2(y - tag.y, x - tag.x), x0 = tag.x + Math.cos(a) * tag.ry * 0.69, y0 = tag.y + Math.sin(a) * tag.ry * 0.98;
        threads[i].setAttribute("d", `M${x0.toFixed(1)} ${y0.toFixed(1)} Q${((x0 + x) / 2).toFixed(1)} ${((y0 + y) / 2 + H * 0.03).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`);
        threads[i].style.strokeDashoffset = (1 - run).toFixed(4);
        threads[i].style.opacity = run > 0 ? "1" : "0";
      });
      cut.setAttribute("transform", `translate(${tag.x.toFixed(1)} ${tag.y.toFixed(1)}) scale(${(tag.ry / 100).toFixed(4)})`);
      const r = part(p, 0.5, 0.22), w = part(p, 0.6, 0.16), k = part(p, 0.72, 0.1);
      for (const [els, v] of [[rims, r], [waves, w]] as const) for (const e of els) { e.style.strokeDashoffset = (1 - v).toFixed(4); e.style.opacity = v > 0 ? "1" : "0"; }
      for (const e of paws) e.style.opacity = k.toFixed(3);
    },
    destroy() { root.remove(); },
  };
}
