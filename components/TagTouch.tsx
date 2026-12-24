"use client";
// The gold tag is a real thing on a ring, wherever it is drawn (every svg with data-hang="x y", the point it hangs from):
//   it sways as the page scrolls and as an Android phone is tilted (an iPhone would have to ask permission, so there it stays quiet);
//   hold it and it follows, let go and it swings, flick it and it spins, tap it and it turns over, brush it and it moves.
// Inside a link or a question it never gets in the way: there it only swings and turns while the link does its job.
// One small pendulum for the whole site, no library. It sleeps when nothing moves. Reduced motion: a tap just turns it over.
import { usePathname } from "next/navigation";
import { useEffect } from "react";

type Hung = {
  svg: SVGSVGElement; px: number; py: number; cx: number;
  a: number; v: number; // swing: angle and speed, in degrees
  f: number; fv: number; to: number | null; // turn: angle, speed, and the side it settles on (null while it spins freely)
  hold: { id: number; aim: number; off: number; x: number; y: number; t: number; vx: number; far: number } | null;
  lx: number; ly: number; // where the light sits
  loose: boolean; lit: boolean; // not inside a link; owes a spark when the turn lands
};
const LINK = "a, summary, button";
const cap = (n: number, m: number) => Math.max(-m, Math.min(m, n));

export default function TagTouch() {
  const path = usePathname();
  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const all = new Map<SVGSVGElement, Hung>(), awake = new Set<Hung>();
    let raf = 0, last = 0, gone = false, lean = 0;

    const get = (svg: SVGSVGElement) => {
      let h = all.get(svg);
      if (!h) {
        const [px, py] = svg.dataset.hang!.split(" ").map(Number);
        h = { svg, px, py, cx: svg.viewBox.baseVal.width / 2, a: 0, v: 0, f: 0, fv: 0, to: 0, hold: null, lx: 0.3, ly: 0.22, loose: !svg.closest(LINK), lit: false };
        all.set(svg, h);
      }
      return h;
    };
    const draw = (h: Hung) => {
      const r = (h.f * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r), w = Math.max(Math.abs(c), 0.02);
      const part = (k: string) => h.svg.querySelector(`[data-${k}]`);
      part("swing")?.setAttribute("transform", `rotate(${h.a.toFixed(2)} ${h.px} ${h.py})`);
      part("body")?.setAttribute("transform", `translate(${(h.cx + s * h.cx * 0.05).toFixed(2)} 0) scale(${w.toFixed(3)} 1) translate(${-h.cx} 0)`);
      part("edge")?.setAttribute("transform", `translate(${(h.cx*(1-s*0.05)).toFixed(2)} 0) scale(${w.toFixed(3)} 1) translate(${-h.cx} 0)`);
      h.svg.querySelectorAll("[data-front]").forEach((x) => x.setAttribute("display", c >= 0 ? "inline" : "none"));
      h.svg.querySelectorAll("[data-back]").forEach((x) => x.setAttribute("display", c >= 0 ? "none" : "inline"));
      const l = part("light");
      l?.setAttribute("cx", (h.lx + h.a * 0.012 + s * 0.5).toFixed(3));
      l?.setAttribute("cy", h.ly.toFixed(3));
    };
    const step = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
      last = now;
      for (const h of awake) {
        const rest = h.loose ? lean : 0;
        // two short steps keep the springs steady on slow screens
        for (let i = 0; i < 2; i++) {
          const d = dt / 2;
          h.v += (h.hold ? 520 * (h.hold.aim - h.a) - 34 * h.v : 62 * (rest - h.a) - 1.9 * h.v) * d;
          h.a += h.v * d;
          if (Math.abs(h.a) > 80) { h.a = cap(h.a, 80); h.v *= -0.3; }
          if (h.to === null) {
            h.fv *= Math.exp(-1.5 * d);
            if (Math.abs(h.fv) < 260) h.to = Math.round((h.f + h.fv * 0.3) / 180) * 180;
          } else h.fv += (70 * (h.to - h.f) - 11 * h.fv) * d;
          h.f += h.fv * d;
        }
        if (h.lit && h.to !== null && Math.abs(h.f - h.to) < 14) {
          h.lit = false;
          h.svg.removeAttribute("data-glint"); void h.svg.getBoundingClientRect(); h.svg.setAttribute("data-glint", "");
        }
        if (!h.hold && h.to !== null && Math.abs(h.a - rest) < 0.06 && Math.abs(h.v) < 0.6 && Math.abs(h.f - h.to) < 0.3 && Math.abs(h.fv) < 2) {
          h.a = rest; h.v = h.fv = 0; h.f = h.to = ((h.to % 360) + 360) % 360;
          awake.delete(h);
        }
        draw(h);
      }
      raf = awake.size ? requestAnimationFrame(step) : 0;
    };
    const wake = (h: Hung) => { awake.add(h); if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
    const turn = (h: Hung, way = 1) => {
      h.to = (h.to ?? Math.round(h.f / 180) * 180) + 180 * way;
      if (calm) { h.f = h.to; draw(h); } else { h.lit = true; h.v += 60 * way; wake(h); }
    };
    const kick = (h: Hung, by: number) => { if (!calm && !gone) { h.v = cap(h.v + by, 420); wake(h); } };
    const angle = (h: Hung, e: PointerEvent) => {
      const b = h.svg.getBoundingClientRect(), box = h.svg.viewBox.baseVal;
      const dx = e.clientX - (b.left + (h.px / box.width) * b.width), dy = e.clientY - (b.top + (h.py / box.height) * b.height);
      return (-Math.atan2(dx, Math.max(dy, 12)) * 180) / Math.PI;
    };
    const tagAt = (e: Event) => (e.target as Element | null)?.closest?.<SVGSVGElement>("svg[data-hang]") ?? null;
    const inLink = (e: Event) => {
      const link = (e.target as Element | null)?.closest?.(LINK);
      return link ? { link, tags: [...link.querySelectorAll<SVGSVGElement>("svg[data-hang]")].map(get) } : null;
    };

    const down = (e: PointerEvent) => {
      const l = inLink(e);
      if (l) { l.tags.forEach((h) => turn(h)); return; }
      const svg = tagAt(e);
      if (!svg || e.button) return;
      const h = get(svg);
      if (e.pointerType === "mouse") e.preventDefault(); // no text selection while it is pulled
      h.hold = { id: e.pointerId, aim: h.a, off: h.a - angle(h, e), x: e.clientX, y: e.clientY, t: e.timeStamp, vx: 0, far: 0 };
      try { svg.setPointerCapture(e.pointerId); } catch {}
      svg.toggleAttribute("data-held", true);
      if (!calm) wake(h);
    };
    const move = (e: PointerEvent) => {
      const svg = tagAt(e);
      if (!svg) return;
      const h = get(svg), o = h.hold;
      if (o && o.id === e.pointerId) {
        const dx = e.clientX - o.x, dt = Math.max(1, e.timeStamp - o.t);
        o.far += Math.abs(dx) + Math.abs(e.clientY - o.y);
        o.vx = o.vx * 0.6 + (dx / dt) * 0.4;
        o.x = e.clientX; o.y = e.clientY; o.t = e.timeStamp;
        o.aim = cap(angle(h, e) + o.off, 74);
      } else if (e.pointerType === "mouse" && !inLink(e)) {
        const b = svg.getBoundingClientRect();
        h.lx = (e.clientX - b.left) / b.width; h.ly = (e.clientY - b.top) / b.height;
        kick(h, cap(-e.movementX * 9, 90));
      }
    };
    const up = (e: PointerEvent) => {
      for (const h of all.values()) {
        const o = h.hold;
        if (!o || o.id !== e.pointerId) continue;
        h.hold = null;
        h.svg.removeAttribute("data-held");
        if (e.type === "pointercancel") continue; // the page took over to scroll
        if (o.far < 7) turn(h, o.x > h.svg.getBoundingClientRect().left + h.svg.getBoundingClientRect().width / 2 ? 1 : -1);
        else if (!calm && Math.abs(o.vx) > 0.45 && e.timeStamp < o.t + 90) { h.fv = cap(o.vx * 900, 2200); h.to = null; h.lit = true; }
      }
    };
    // a mouse arriving on the logo or a question sets its tag moving
    const over = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const l = inLink(e);
      if (l && !l.link.contains(e.relatedTarget as Node | null)) l.tags.forEach((h) => kick(h, e.movementX > 0 ? -190 : 190));
    };
    // each loose tag moves once, soon after it is first seen, so people can tell it is loose
    const seen = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      seen.unobserve(e.target);
      setTimeout(() => kick(get(e.target as SVGSVGElement), 230), 700);
    }), { threshold: 1, rootMargin: "-12% 0px" });

    // a question opened from the keyboard turns its tag over too
    const keyed = (e: MouseEvent) => { if (e.detail === 0) inLink(e)?.tags.forEach((h) => turn(h)); };

    // the loose tags on screen answer the scroll and, on Android, the tilt of the phone
    const near = new Set<Hung>();
    const eyes = new IntersectionObserver((es) => es.forEach((e) => { const h = get(e.target as SVGSVGElement); if (e.isIntersecting) near.add(h); else near.delete(h); }));
    let y0 = window.scrollY, slow: number | null = null;
    const scroll = () => {
      const d = window.scrollY - y0;
      y0 = window.scrollY;
      near.forEach((h) => { if (!h.hold && Math.abs(h.v) < 150) kick(h, cap(d * 1.6, 60)); });
    };
    const tilt = (e: DeviceOrientationEvent) => {
      const g = window.innerWidth > window.innerHeight ? e.beta : e.gamma;
      if (g === null) return;
      if (slow === null || Math.abs(g - slow) > 60) slow = g;
      slow += (g - slow) * 0.02; // however the phone is held, that soon counts as level
      lean = cap((slow - g) * 1.3, 38);
      near.forEach((h) => { if (Math.abs(lean - h.a) > 1.2) wake(h); });
    };
    const known = new WeakSet<SVGSVGElement>();
    const look = () => {
      for (const h of all.values()) if (!h.svg.isConnected) { all.delete(h.svg); near.delete(h); awake.delete(h); }
      document.querySelectorAll<SVGSVGElement>("svg[data-hang]").forEach((s) => { if (!known.has(s) && !s.closest(LINK)) { known.add(s); seen.observe(s); eyes.observe(s); } });
    };
    const tilts = !calm && window.matchMedia("(pointer: coarse)").matches && "DeviceOrientationEvent" in window; // without permission it simply never fires
    if (!calm) {
      look();
      window.addEventListener("tags:look", look); // the tag tree has new tags
      window.addEventListener("scroll", scroll, { passive: true });
      if (tilts) window.addEventListener("deviceorientation", tilt);
    }

    document.addEventListener("click", keyed);
    document.addEventListener("pointerdown", down);
    document.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerover", over, { passive: true });
    document.addEventListener("pointerup", up);
    document.addEventListener("pointercancel", up);
    return () => {
      gone = true;
      cancelAnimationFrame(raf); seen.disconnect(); eyes.disconnect();
      window.removeEventListener("scroll", scroll); window.removeEventListener("tags:look", look); window.removeEventListener("deviceorientation", tilt);
      for (const h of all.values()) { h.a = h.f = 0; h.svg.removeAttribute("data-held"); draw(h); } // the bar and footer stay between pages
      document.removeEventListener("click", keyed);
      document.removeEventListener("pointerdown", down); document.removeEventListener("pointermove", move); document.removeEventListener("pointerover", over);
      document.removeEventListener("pointerup", up); document.removeEventListener("pointercancel", up);
    };
  }, [path]);
  return null;
}
