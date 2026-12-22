// Scene 19: stars leave the sky and come to rest on the young olive tree, each on one of the lights painted on its
// branches (measured from art/stills/s19_last.png, image uv). Where each star is follows the scroll, so it falls when
// the reader scrolls and lifts again on the way back; only the twinkle runs on time. One small 2D canvas.
const LIGHTS: [number, number][] = [
  [0.176, 0.52], [0.216, 0.56], [0.141, 0.506], [0.121, 0.64], [0.204, 0.651], [0.174, 0.607], [0.092, 0.615], [0.227, 0.619],
  [0.19, 0.629], [0.098, 0.567], [0.207, 0.59], [0.129, 0.605], [0.131, 0.479], [0.194, 0.496], [0.125, 0.541], [0.113, 0.457],
  [0.121, 0.568], [0.173, 0.448], [0.197, 0.564], [0.226, 0.527], [0.178, 0.408], [0.183, 0.468], [0.082, 0.525], [0.168, 0.575],
  [0.153, 0.602], [0.208, 0.538], [0.185, 0.567], [0.14, 0.55], [0.123, 0.429], [0.168, 0.537], [0.111, 0.623], [0.187, 0.427],
];
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export function createStarfall(over: HTMLCanvasElement) {
  const c = document.createElement("canvas");
  c.className = "gl-canvas gl-stars";
  c.setAttribute("aria-hidden", "true");
  over.after(c);
  const g = c.getContext("2d");
  const stars = LIGHTS.map(([x, y], i) => ({
    x, y,
    x0: 0.24 + rnd(i) * 0.72, // from all over the sky
    y0: -0.06 + rnd(i + 40) * 0.34,
    at: rnd(i + 80) * 0.5,
    r: 1.1 + rnd(i + 120) * 1.5,
    tw: rnd(i + 160) * 6.28,
  }));
  let on = false;
  const clear = () => {
    if (!on) return;
    on = false;
    c.style.visibility = "hidden";
    c.style.opacity = "0";
  };
  return {
    clear,
    draw(p: number, now: number, toScreen: (p: { x: number; y: number }) => { x: number; y: number }) {
      if (!g || p <= 0) return clear();
      const w = c.clientWidth || innerWidth, h = c.clientHeight || innerHeight, d = Math.min(1.5, devicePixelRatio || 1);
      if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
      if (!on) { on = true; c.style.visibility = "visible"; c.style.opacity = "1"; }
      g.setTransform(d, 0, 0, d, 0, 0);
      g.clearRect(0, 0, w, h);
      g.globalCompositeOperation = "lighter";
      for (const s of stars) {
        const k = Math.min(1, Math.max(0, (p - s.at * 0.9) / 0.5));
        if (k <= 0) continue;
        const pos = (q: number) => {
          const e = q * q * (3 - 2 * q); // leaves gently, lands gently
          const t = toScreen(s), x0 = s.x0 * w, y0 = s.y0 * h;
          // a slow arc: across first, then down onto the branch
          return { x: x0 + (t.x * w - x0) * Math.pow(e, 0.8), y: y0 + (t.y * h - y0) * Math.pow(e, 1.35) };
        };
        const a = pos(k), b = pos(Math.max(0, k - 0.16));
        const glow = Math.min(1, k * 6) * (0.75 + 0.25 * Math.sin(now / 420 + s.tw));
        if (k < 1) {
          const tail = g.createLinearGradient(b.x, b.y, a.x, a.y);
          tail.addColorStop(0, "rgba(227,196,124,0)");
          tail.addColorStop(1, `rgba(244,226,176,${0.55 * glow * (1 - k * k)})`);
          g.strokeStyle = tail;
          g.lineWidth = s.r;
          g.lineCap = "round";
          g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(a.x, a.y); g.stroke();
        }
        const R = s.r * (k >= 1 ? 6.5 : 5);
        const halo = g.createRadialGradient(a.x, a.y, 0, a.x, a.y, R);
        halo.addColorStop(0, `rgba(255,246,220,${0.95 * glow})`);
        halo.addColorStop(0.25, `rgba(240,208,130,${0.42 * glow})`);
        halo.addColorStop(1, "rgba(227,196,124,0)");
        g.fillStyle = halo;
        g.beginPath(); g.arc(a.x, a.y, R, 0, 6.2832); g.fill();
      }
    },
    destroy() { c.remove(); },
  };
}
