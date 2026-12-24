// Paper that comes off in the hand: it hangs from the finger, swings, ripples and falls when let go.
// A torn piece is a copy of the real thing in a layer over the section, so the page under it never changes shape.
//
// A receipt rips tooth by tooth. While it does, the copy is cut into upright slices; each one is skewed a little more than
// the one before, so together they read as one sheet that bends away from the till at the torn end.

export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
export const buzz = (ms: number) => { try { navigator.vibrate?.(ms); } catch {} };

export type Body = {
  node: HTMLElement; w: number; h: number; x: number; y: number; a: number; s: number; vx: number; vy: number; va: number; t: number;
  rx?: number; ry?: number; // leaning toward and away from the eye while it falls
  shape?: (dt: number) => void; // what the paper itself does while it moves
  flat?: () => void; // one plain copy again, when it has come to rest
};
type Step = (b: Body, dt: number) => boolean; // true when it has come to rest

// the layer lies over the whole section and hides what falls out of it
export function air(from: Element) {
  const top = from.closest(".top, .rec")!;
  let el = top.querySelector<HTMLElement>(":scope > .air");
  if (!el) {
    el = document.createElement("div");
    el.className = "air";
    el.setAttribute("aria-hidden", "true");
    top.append(el);
  }
  return el;
}

const px = (n: number) => `${n.toFixed(1)}px`;
function copy(el: HTMLElement) {
  const node = el.cloneNode(true) as HTMLElement;
  for (const p of ["rotate", "translate", "transform", "transition", "transform-origin", "opacity"]) node.style.removeProperty(p);
  node.inert = true;
  node.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"));
  return node;
}
function box(cls: string, w: number, h: number) {
  const d = document.createElement("div");
  d.className = cls;
  d.style.width = `${w}px`;
  d.style.height = `${h}px`;
  return d;
}

export function lift(el: HTMLElement, a = 0): Body {
  const layer = air(el), o = layer.getBoundingClientRect(), r = el.getBoundingClientRect();
  const node = copy(el), w = el.offsetWidth, h = el.offsetHeight;
  node.classList.add("torn");
  node.style.width = `${w}px`;
  node.style.height = `${h}px`;
  layer.append(node);
  const b = { node, w, h, x: r.left + r.width / 2 - o.left, y: r.top + r.height / 2 - o.top, a, s: 1, vx: 0, vy: 0, va: 0, t: Math.random() * 6 };
  put(b);
  return b;
}
const put = (b: Body) => {
  const x = b.x - b.w / 2, y = b.y - b.h / 2;
  const lean = b.rx || b.ry ? ` rotateX(${(b.rx ?? 0).toFixed(1)}deg) rotateY(${(b.ry ?? 0).toFixed(1)}deg)` : "";
  b.node.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) perspective(1400px)${lean} rotate(${b.a.toFixed(2)}deg) scale(${b.s.toFixed(3)})`;
};

function frames(tick: (dt: number, now: number) => boolean, done?: () => void) {
  let last = performance.now(), id = 0;
  const go = (now: number) => {
    const dt = Math.min(0.032, Math.max(0, (now - last) / 1000));
    last = now;
    if (tick(dt, now)) done?.();
    else id = requestAnimationFrame(go);
  };
  id = requestAnimationFrame(go);
  return () => cancelAnimationFrame(id);
}
export const run = (b: Body, step: Step, done?: () => void) => frames((dt) => {
  b.t += dt;
  const end = !b.node.isConnected || step(b, dt);
  b.shape?.(dt);
  put(b);
  return end;
}, done);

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

// follow one finger from press to release; the click that comes after a pull is not a tap
function follow(e: React.PointerEvent, on: { move: (dx: number, dy: number, ev: PointerEvent) => void; end: (moved: boolean) => void }) {
  const id = e.pointerId, x0 = e.clientX, y0 = e.clientY;
  let moved = false;
  const move = (ev: PointerEvent) => {
    if (ev.pointerId !== id) return;
    const dx = ev.clientX - x0, dy = ev.clientY - y0;
    if (Math.hypot(dx, dy) > 5) moved = true;
    if (moved) on.move(dx, dy, ev);
  };
  const end = (ev: PointerEvent) => {
    if (ev.pointerId !== id) return;
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", end);
    window.removeEventListener("pointercancel", end);
    on.end(moved);
    if (!moved) return;
    const eat = (c: MouseEvent) => { c.preventDefault(); c.stopPropagation(); };
    window.addEventListener("click", eat, { capture: true, once: true });
    setTimeout(() => window.removeEventListener("click", eat, { capture: true }), 60);
  };
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", end);
  window.addEventListener("pointercancel", end);
}

// little bits of paper that jump off a tear, at a point in the layer
export function crumbs(layer: HTMLElement, x: number, y: number, n: number, spread = 8) {
  for (let i = 0; i < n; i++) {
    const c = document.createElement("i");
    c.className = "crumb";
    const size = 2 + Math.random() * 5, dx = (Math.random() - 0.5) * 120, up = 10 + Math.random() * 38, down = 90 + Math.random() * 190, turn = (Math.random() - 0.5) * 900;
    Object.assign(c.style, { left: px(x + (Math.random() - 0.5) * spread), top: px(y), width: px(size), height: px(size * (0.5 + Math.random() * 0.6)) });
    layer.append(c);
    c.animate([
      { transform: "none", opacity: 1, easing: "cubic-bezier(.2,.7,.4,1)" },
      { transform: `translate(${dx * 0.45}px, ${-up}px) rotate(${turn * 0.4}deg)`, opacity: 1, offset: 0.26, easing: "cubic-bezier(.5,0,.9,.7)" },
      { transform: `translate(${dx}px, ${down}px) rotate(${turn}deg)`, opacity: 0 },
    ], { duration: 620 + Math.random() * 480 }).finished.then(() => c.remove(), () => c.remove());
  }
}

/* ---- one strip of a poster ---- */
export function pull(e: React.PointerEvent, far: number, on: { tear: (p: number, dx: number) => void; snap: () => Body; back: () => void; drop: (b: Body) => void }) {
  let held: ReturnType<typeof hold> | null = null, body: Body | null = null;
  follow(e, {
    move(dx, dy, ev) {
      if (held) return held.move(ev.clientX, ev.clientY);
      const d = Math.hypot(dx, Math.max(0, dy));
      if (d < far) return on.tear(d / far, dx);
      body = on.snap();
      held = hold(body, ev.clientX, ev.clientY);
    },
    end() { if (held && body) { held.release(); on.drop(body); } else on.back(); },
  });
}

/* ---- a receipt that hangs out of a slot ---- */
export type Receipt = {
  paper: HTMLElement;
  slot?: HTMLElement | null; // the till gives a little when the paper goes
  rider?: () => HTMLElement | null; // something that lies on the paper and goes with it
  eased?: () => void; // it was let go too soon and hangs there as before
  torn: (b: Body | null) => void; // it is off: change what is printed next
  print: () => void;
  land: (b: Body) => void;
};
const SLACK = 10; // the paper is pulled tight before anything rips
const busy = new WeakSet<Element>();
const printing = (el: Element) => el.getAnimations().some((a) => a.playState === "running" && (a as CSSAnimation).animationName === "feed");

function sheet({ paper, slot, rider, eased }: Receipt, right: boolean) {
  const layer = air(paper), o = layer.getBoundingClientRect(), r = paper.getBoundingClientRect();
  const w = paper.offsetWidth, h = paper.offsetHeight, OUT = 46; // room for a drawn edge or shadow beside the paper
  const N = w < 500 ? 11 : 17, x0 = r.left - o.left, y0 = r.top - o.top;
  // the rip: teeth of the cutter, none of them the same
  const pts: [number, number][] = [];
  for (let x = -OUT, k = 0; x < w + OUT; k++) { pts.push([x, k % 2 ? 7 + Math.random() * 7 : 1 + Math.random() * 4]); x += 4 + Math.random() * 5; }
  pts.push([w + OUT, 5]);
  const edge = (from: number, to: number, up: number) => {
    const mid = (from + to) / 2, reach = (to - from) / 2 + 9;
    const near = pts.filter(([x]) => reach > Math.abs(x - mid));
    return near.map(([x, y]): [number, number] => [x, y - up]);
  };
  const poly = (...p: (string | [number, number])[]) => `polygon(${p.map((q) => (typeof q === "string" ? q : `${px(q[0])} ${px(q[1])}`)).join(", ")})`;
  const low = h + 100;

  const node = box(slot && paper.closest(".till") ? "torn sheet" : "torn sheet sheet--drawn", w, h);
  const shade = box("sheet__shade", w, h);
  node.append(shade);
  const slices = Array.from({ length: N }, (_, i) => {
    const a = (i * w) / N, b = ((i + 1) * w) / N;
    const from = i ? a - 0.6 : -OUT, to = i < N - 1 ? b + 0.6 : w + OUT;
    const el = box("sheet__slice", w, h), fibre = box("sheet__fibre", w, 30), skin = box("sheet__skin", w, h), fold = box("sheet__fold", w, h);
    el.style.transformOrigin = `${a}px 0`;
    el.style.clipPath = poly([from, -60], [to, -60], [to, low], [from, low]);
    const l = Math.max(0, from), m = Math.min(w, to), foot = h - 10;
    fibre.style.clipPath = poly(...edge(l, m, 3.5), [m, 26], [l, 26]);
    skin.style.clipPath = poly(...edge(from, to, 0), [to + 9, low], [from - 9, low]);
    fold.style.clipPath = poly([i ? l - 2 : l, 11], [i < N - 1 ? m + 2 : m, 11], [i < N - 1 ? m + 2 : m, foot], [i ? l - 2 : l, foot]);
    skin.append(copy(paper));
    el.append(fibre, skin, fold);
    node.append(el);
    return { a, b, el, fibre, fold };
  });
  // what stays in the till: the same paper, above the rip
  const stub = box("torn sheet__stub", w, h);
  stub.style.transform = `translate(${x0}px, ${y0}px)`;
  stub.style.clipPath = poly([-OUT, -1], [w + OUT, -1], ...pts.slice().reverse());
  stub.append(copy(paper));
  layer.append(stub, node);
  paper.style.opacity = "0"; // it stays in the page, for the keyboard and for readers

  const body: Body = { node, w, h, x: x0 + w / 2, y: y0 + h / 2, a: 0, s: 1, vx: 0, vy: 0, va: 0, t: Math.random() * 6 };
  put(body);
  const on = rider?.();
  if (on) node.append(on);
  const under = on ? on.offsetLeft + on.offsetWidth / 2 : 0;
  const mid = (i: number) => { const x = (i * w) / N; return right ? x : w - x; }; // measured from the end that holds on
  // height of the paper at a distance from the holding end
  const was = new Map<HTMLElement, string>(); // only what changed is written again
  const set = (el: HTMLElement, key: "transform" | "background" | "visibility", v: string) => { if (was.get(el) !== v) { was.set(el, v); el.style[key] = v; } };
  const bend = (y: (u: number) => number) => {
    slices.forEach((s, i) => {
      const ya = y(mid(i)), yb = y(mid(i + 1)), slope = (yb - ya) / (s.b - s.a);
      set(s.el, "transform", `translateY(${ya.toFixed(1)}px) skewY(${Math.atan(slope).toFixed(3)}rad)`);
      // the side that bends down turns away from the lamp
      const tint = (u: number) => {
        const k = Math.max(-0.12, Math.min(0.2, ((y(u + 2) - y(u - 2)) / 4) * 0.25));
        return k > 0 ? `rgb(58 22 8 / ${k.toFixed(2)})` : `rgb(255 255 255 / ${(-k).toFixed(2)})`;
      };
      set(s.fold, "background", `linear-gradient(90deg, ${tint(mid(i))} ${px(s.a)}, ${tint(mid(i + 1))} ${px(s.b)})`);
    });
    if (on) {
      const u = right ? under : w - under;
      on.style.translate = `0 ${px(y(u))}`;
    }
  };
  // one point on the rip, in the layer
  const spot = (f: number) => (right ? x0 + w * (1 - f) : x0 + w * f);
  const rip = (f: number, drop: number) => {
    const free = f * w, start = w - free;
    bend((u) => (u <= start || !free ? 0 : drop * ((u - start) / free) ** 1.75));
    slices.forEach((s, i) => { set(s.fibre, "visibility", Math.max(mid(i), mid(i + 1)) > start ? "visible" : "hidden"); });
    shade.style.opacity = "0";
  };
  let left = 0, speed = 0;
  const loose = (drop: number) => {
    left = drop;
    shade.style.opacity = "";
    let wave = 0, amp = 0;
    body.shape = (dt) => { // the bend springs out of it, then the air runs along it
      speed += (-left * 210 - speed * 11) * dt;
      left += speed * dt;
      const go = Math.min(15, 1.2 + Math.hypot(body.vx, body.vy) * 0.013);
      amp += (go - amp) * Math.min(1, dt * 5);
      wave += dt * (5 + amp * 0.35);
      bend((u) => left * (u / w) ** 1.75 + Math.sin((u / w) * 5.4 - wave) * amp * (0.35 + 0.65 * (u / w)));
    };
  };
  body.flat = () => {
    slices.slice(1).forEach((s) => s.el.remove());
    const [s] = slices;
    s.el.style.clipPath = ""; s.el.style.transform = ""; s.fold.remove(); s.fibre.remove();
    (s.el.firstElementChild as HTMLElement).style.clipPath = poly(...pts, [w + OUT, low], [-OUT, low]);
    body.shape = undefined;
  };
  return {
    body, rip, loose, spot, layer, y0, teeth: Math.round(w / 11),
    recoil() { slot?.animate({ transform: ["none", "translateY(-5px)", "translateY(3px)", "none"] }, { duration: 260, easing: "ease-out" }); },
    endStub() { stub.animate({ opacity: [1, 0] }, { duration: 160, delay: 60, fill: "forwards" }).finished.then(() => stub.remove(), () => stub.remove()); },
    heal() { stub.remove(); node.remove(); paper.style.opacity = ""; eased?.(); },
  };
}

// Rips a receipt. `aim` gives how far the pull wants it torn, 0 to 1, and how far the torn end is pulled down.
function rip(r: Receipt, right: boolean, aim: (dt: number) => { to: number; drop: number; gone?: boolean }, off: (b: Body) => void) {
  const s = sheet(r, right);
  let f = 0, drop = 0, seen = 0, catch_ = 0;
  frames((dt) => {
    const want = aim(dt);
    if (want.gone && f < 0.02 && drop < 1.5) return true;
    // it goes in little jerks: a tooth holds, then gives
    catch_ = Math.max(0, catch_ - dt);
    if (!catch_ || want.to < f) f += (want.to - f) * Math.min(1, dt * (want.gone ? 16 : 26));
    drop += (want.drop - drop) * Math.min(1, dt * 30);
    const tooth = Math.floor(f * s.teeth);
    if (tooth > seen) {
      if (Math.random() < 0.55) crumbs(s.layer, s.spot(f), s.y0 + 8, 1 + Math.floor(Math.random() * 2));
      if (tooth % 5 === 0) { buzz(4); catch_ = 0.022 + Math.random() * 0.03; }
      seen = tooth;
    }
    s.rip(Math.min(1, tooth / s.teeth + 0.004), drop);
    return !want.gone && f > 0.965;
  }, () => {
    if (f < 0.5) { s.heal(); busy.delete(r.paper); return; }
    for (let i = 0; i < 5; i++) crumbs(s.layer, s.spot(0.8 + i * 0.05), s.y0 + 8, 2, 26);
    buzz(20);
    s.recoil();
    s.loose(drop);
    r.torn(s.body);
    r.paper.style.opacity = "";
    r.print();
    s.endStub();
    off(s.body);
  });
}

export function grab(e: React.PointerEvent, r: Receipt) {
  if (e.button || busy.has(r.paper) || calm() || (e.target as Element).closest(".go") || printing(r.paper)) return;
  const q = r.paper.getBoundingClientRect(), right = e.clientX > q.left + q.width / 2;
  const far = q.width < 500 ? 96 : 150;
  let d = 0, sag = 0, up = false, started = false, at: PointerEvent | null = null;
  let held: ReturnType<typeof hold> | null = null, body: Body | null = null;
  // the point that is held stays under the finger, so the far corner goes lower than the finger does
  const grip = Math.max(0.45, right ? (e.clientX - q.left) / q.width : (q.right - e.clientX) / q.width) ** 1.75;
  let own = 0; // once it is more than half off, its own weight does the rest
  busy.add(r.paper);
  follow(e, {
    move(dx, dy, ev) {
      at = ev;
      if (held) return held.move(ev.clientX, ev.clientY);
      d = Math.hypot(dx, Math.max(0, dy));
      sag = Math.min(q.width * 0.42, (Math.max(0, dy) + Math.abs(dx) * 0.35) / grip);
      if (started || d <= 5) return;
      started = true;
      rip(r, right, (dt) => {
        const p = Math.max(0, d - SLACK) / far;
        if (!up) return { to: Math.min(1, p), drop: sag };
        if (p > 0.5) { own += dt * 3.4; return { to: Math.min(1, p + own), drop: sag + own * 40 }; }
        return { to: 0, drop: 0, gone: true };
      }, (b) => {
        body = b;
        if (up) { b.vy = 60; done(); } else held = hold(b, at!.clientX, at!.clientY);
      });
    },
    end() {
      up = true;
      if (held) { held.release(); done(); } else if (!started) busy.delete(r.paper);
    },
  });
  function done() { busy.delete(r.paper); r.land(body!); }
}

// the same without a hand on it: for a tap or the Enter key
export function tapTear(r: Receipt) {
  if (busy.has(r.paper)) return;
  if (calm()) return r.torn(null);
  if (printing(r.paper)) return;
  busy.add(r.paper);
  let t = 0;
  const w = r.paper.offsetWidth;
  rip(r, true, (dt) => { t += dt / 0.62; const p = Math.min(1, t); return { to: p * p * (3 - 2 * p), drop: p * p * Math.min(150, w * 0.3) }; }, (b) => {
    b.vx = 70; b.vy = 30; b.va = 24;
    busy.delete(r.paper);
    r.land(b);
  });
}

// it flutters down and out of the section, leaning to and fro
export function fallOff(b: Body) {
  const H = b.node.parentElement!.clientHeight, way = Math.sign(b.va || b.vx || 1), t0 = b.t;
  run(b, (q, dt) => {
    const t = q.t - t0, k = Math.min(1, t * 2.4);
    q.vy += (1500 - q.vy * (1.5 + Math.abs(Math.sin(t * 5)) * 1.4)) * dt; // flat on to the air it falls slower
    q.vx += (Math.sin(t * 5) * 620 * way - q.vx * 1.3) * dt;
    q.va += (way * 26 + Math.cos(t * 5) * 130 * way - q.va * 1.5) * dt;
    q.rx = Math.sin(t * 5) * 38 * k; q.ry = Math.sin(t * 3.3) * 24 * k;
    q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.va * dt;
    return q.y - q.h * 0.75 > H;
  }, () => b.node.remove());
}
