// Paper that comes off in the hand: it hangs from the finger, swings, and falls when let go.
// A torn piece is a copy of the real thing in a layer over the opening, so the page under it never changes shape.

export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
export const buzz = (ms: number) => { try { navigator.vibrate?.(ms); } catch {} };

export type Body = { node: HTMLElement; w: number; h: number; x: number; y: number; a: number; s: number; vx: number; vy: number; va: number; t: number };
type Step = (b: Body, dt: number) => boolean; // true when it has come to rest

// the layer lies over the whole opening and hides what falls out of it
export function air(from: Element) {
  const top = from.closest(".top")!;
  let el = top.querySelector<HTMLElement>(":scope > .air");
  if (!el) {
    el = document.createElement("div");
    el.className = "air";
    el.setAttribute("aria-hidden", "true");
    top.append(el);
  }
  return el;
}

export function lift(el: HTMLElement, a = 0): Body {
  const layer = air(el), o = layer.getBoundingClientRect(), r = el.getBoundingClientRect();
  const node = el.cloneNode(true) as HTMLElement;
  node.removeAttribute("style");
  node.inert = true;
  node.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"));
  node.classList.add("torn");
  const w = el.offsetWidth, h = el.offsetHeight;
  node.style.width = `${w}px`;
  node.style.height = `${h}px`;
  layer.append(node);
  const b = { node, w, h, x: r.left + r.width / 2 - o.left, y: r.top + r.height / 2 - o.top, a, s: 1, vx: 0, vy: 0, va: 0, t: Math.random() * 6 };
  put(b);
  return b;
}
const put = (b: Body) => {
  const x = b.x - b.w / 2, y = b.y - b.h / 2;
  b.node.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${b.a.toFixed(2)}deg) scale(${b.s.toFixed(3)})`;
};

export function run(b: Body, step: Step, done?: () => void) {
  let last = performance.now(), id = 0;
  const tick = (now: number) => {
    const dt = Math.min(0.032, (now - last) / 1000);
    last = now;
    b.t += dt;
    const end = !b.node.isConnected || step(b, dt);
    put(b);
    if (end) done?.();
    else id = requestAnimationFrame(tick);
  };
  id = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(id);
}

// held by one point: the paper follows the finger and swings behind it
export function hold(b: Body, cx: number, cy: number) {
  const at = () => { const o = b.node.parentElement!.getBoundingClientRect(); return [cx - o.left, cy - o.top]; };
  const rad = Math.PI / 180;
  const [x0, y0] = at();
  const c0 = Math.cos(-b.a * rad), s0 = Math.sin(-b.a * rad);
  const gx = (x0 - b.x) * c0 - (y0 - b.y) * s0, gy = (x0 - b.x) * s0 + (y0 - b.y) * c0;
  let px = x0, py = y0, sx = 0;
  const stop = run(b, (q, dt) => {
    if (!dt) return false;
    const [x, y] = at();
    q.vx += ((x - px) / dt - q.vx) * 0.3;
    q.vy += ((y - py) / dt - q.vy) * 0.3;
    sx += (q.vx - sx) * 0.2;
    px = x; py = y;
    q.va += ((Math.max(-26, Math.min(26, sx * 0.03)) - q.a) * 90 - q.va * 9) * dt;
    q.a += q.va * dt;
    const c = Math.cos(q.a * rad), s = Math.sin(q.a * rad);
    q.x = x - (gx * c - gy * s);
    q.y = y - (gx * s + gy * c);
    return false;
  });
  return {
    move(x: number, y: number) { cx = x; cy = y; },
    release() { stop(); const cap = (v: number) => Math.max(-1500, Math.min(1500, v)); b.vx = cap(b.vx); b.vy = cap(b.vy); },
  };
}

// One pull: `tear` hears how far it has torn, 0 to 1; at 1 `snap` gives the loose piece, which then hangs from the finger.
export function pull(e: React.PointerEvent, far: number, on: { tear: (p: number, dx: number) => void; snap: () => Body; back: () => void; drop: (b: Body) => void }) {
  const id = e.pointerId, x0 = e.clientX, y0 = e.clientY;
  let held: ReturnType<typeof hold> | null = null, body: Body | null = null, moved = false;
  const move = (ev: PointerEvent) => {
    if (ev.pointerId !== id) return;
    const dx = ev.clientX - x0, dy = ev.clientY - y0, d = Math.hypot(dx, Math.max(0, dy));
    if (d > 5) moved = true;
    if (held) return held.move(ev.clientX, ev.clientY);
    if (!moved) return;
    if (d < far) return on.tear(d / far, dx);
    body = on.snap();
    held = hold(body, ev.clientX, ev.clientY);
  };
  const end = (ev: PointerEvent) => {
    if (ev.pointerId !== id) return;
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", end);
    window.removeEventListener("pointercancel", end);
    if (held && body) { held.release(); on.drop(body); } else on.back();
    // the click that follows a pull is not a tap
    if (moved) {
      const eat = (c: MouseEvent) => { c.preventDefault(); c.stopPropagation(); };
      window.addEventListener("click", eat, { capture: true, once: true });
      setTimeout(() => window.removeEventListener("click", eat, { capture: true }), 60);
    }
  };
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", end);
  window.addEventListener("pointercancel", end);
}
