"use client";
// The one chew that travels down the page.
// Every stop is a <Chew> with a plain picture in it, so the page is complete without this script.
// When motion is welcome, only the stop on screen shows its picture; between two stops a fixed canvas
// flies the same chew from one to the next, turning it with 36 rendered frames. At rest it is a normal
// picture in the page again, so it can never lag behind the scroll.
import { useEffect, useRef } from "react";
import { asset } from "@/lib/story/asset";

const FRAMES = 36;
const LEAVE = 0.18; // a stop lets go when its middle is this far down the screen, or earlier when the next stop is close
const LAND = 0.8; // and the next one catches it here, low on the screen, before anyone reads what is around it
const AIR = 0.35; // a flight should last this much scrolling, in screens
const BITE = 0.66; // the last one waits until it is well in view, then it is eaten

export function Chew({ className = "", turn = 0, last = false }: { className?: string; turn?: number; last?: boolean }) {
  return (
    <span className={`chew ${className}`} data-chew={turn} aria-hidden="true" style={{ "--turn": `${turn}deg` } as React.CSSProperties}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={asset("/oddbone/chew.webp")} alt="" width={900} height={900} decoding="async" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {last && [1, 2, 3].map((n) => <img key={n} className={`bite bite${n}`} src={asset(`/oddbone/bite${n}.webp`)} alt="" width={900} height={900} loading="lazy" decoding="async" />)}
    </span>
  );
}

type Stop = { el: HTMLElement; x: number; y: number; w: number; turn: number; go: number; land: number };

export function Flight() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const conn = (navigator as { connection?: { saveData?: boolean } }).connection;
    if (conn?.saveData) return;
    const page = cv.closest<HTMLElement>(".odd");
    if (!page) return;

    let off = false;
    let raf = 0;
    let stops: Stop[] = [];
    let now = -2; // the stop shown, -1 while flying, -2 before the start
    let eating = false;
    let vw = 0, vh = 0, dpr = 1;
    let aside = 0, still = false, side = 1, last = 0; // it steps aside when the reader stops while it is in the air
    let rest: ReturnType<typeof setTimeout> | undefined;
    let dirty: [number, number, number, number] | null = null;
    const pics: HTMLImageElement[] = [];
    const shades: HTMLCanvasElement[] = [];
    const timers: ReturnType<typeof setTimeout>[] = [];

    const measure = () => {
      vw = document.documentElement.clientWidth;
      vh = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(vw * dpr);
      cv.height = Math.round(vh * dpr);
      dirty = null;
      stops = [...page.querySelectorAll<HTMLElement>("[data-chew]")].filter((el) => el.offsetWidth).map((el) => {
        const r = el.getBoundingClientRect(); // the box itself is never turned, only the picture in it
        return { el, x: r.left + r.width / 2, y: r.top + scrollY + r.height / 2, w: r.width, turn: Number(el.dataset.chew), go: 0, land: 0 };
      }).sort((a, b) => a.y - b.y);
      // for every flight: the page scroll where it leaves and where it lands
      let from = 8;
      for (let i = 0; i < stops.length - 1; i++) {
        const a = stops[i], b = stops[i + 1];
        a.go = Math.max(from, Math.min(a.y - vh * LEAVE, b.y - vh * (LAND + AIR)));
        b.land = Math.max(b.y - vh * LAND, a.go + vh * 0.2);
        from = b.land + vh * 0.06;
      }
    };

    const show = (i: number) => {
      if (i === now) return;
      now = i;
      stops.forEach((s, k) => s.el.toggleAttribute("data-here", k === i));
    };
    const eat = (yes: boolean) => {
      if (yes === eating) return;
      eating = yes;
      timers.splice(0).forEach(clearTimeout);
      const end = stops[stops.length - 1].el;
      delete end.dataset.bite;
      if (yes) [1, 2, 3].forEach((n) => timers.push(setTimeout(() => { end.dataset.bite = String(n); }, n * 430)));
    };

    const draw = (t = 0) => {
      raf = 0;
      if (dirty) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(...dirty); dirty = null; }
      const y = scrollY;
      let i = 0;
      while (i < stops.length - 1 && y > stops[i + 1].land) i++;
      const a = stops[i], b = stops[i + 1];
      if (!a) return;
      const s0 = a.go;
      eat(!b && y > a.y - vh * BITE);
      if (!b || y <= s0) { aside = 0; return show(i); }
      const p = Math.min(1, Math.max(0, (y - s0) / (b.land - s0)));
      show(-1);
      const e = p * p * (3 - 2 * p);
      const lift = Math.sin(Math.PI * p);
      const w = (a.w + (b.w - a.w) * e) * (1 + (vw < 761 ? -0.42 : 0.08) * lift);
      // swing out to the nearer edge on the way, so it passes beside the words and not over them
      const straight = a.x + (b.x - a.x) * e;
      const out = a.x < vw * 0.4 && b.x < vw * 0.4 ? w * 0.22 : vw - w * 0.22;
      const path = straight + (out - straight) * Math.min(1, lift * 1.15);
      const step = Math.min(1, Math.max(0, t - last) / 260);
      last = t;
      if (aside === 0) side = path < vw * 0.4 ? -1 : 1;
      aside = still ? Math.min(1, aside + step) : Math.max(0, aside - step * 1.6);
      if (still ? aside < 1 : aside > 0) raf = requestAnimationFrame(draw);
      const x = path + ((side > 0 ? vw + w * 0.24 : -w * 0.24) - path) * (1 - (1 - aside) ** 3);
      const ty = (a.y - s0) * (1 - p) + (b.y - b.land) * p - lift * vh * 0.05;
      const turns = Math.max(1, Math.round((b.land - s0) / (vh * 0.7)));
      const f = Math.round(e * turns * FRAMES) % FRAMES;
      const rot = ((a.turn + (b.turn - a.turn) * e) * Math.PI) / 180;
      const pic = pics[f], shade = shades[f];
      const size = w * dpr;
      const d = w * (0.03 + 0.16 * lift);
      ctx.setTransform(1, 0, 0, 1, (x + d * 0.8) * dpr, (ty + d) * dpr);
      ctx.rotate(rot);
      ctx.globalAlpha = 0.3 - 0.14 * lift;
      ctx.drawImage(shade, -size * 0.52, -size * 0.52, size * 1.04, size * 1.04);
      ctx.globalAlpha = 1;
      ctx.setTransform(1, 0, 0, 1, x * dpr, ty * dpr);
      ctx.rotate(rot);
      ctx.drawImage(pic, -size / 2, -size / 2, size, size);
      const q = size * 0.95;
      dirty = [x * dpr - q, ty * dpr - q, q * 2, q * 2];
    };
    const ask = () => { raf ||= requestAnimationFrame(draw); };
    const scrolled = () => {
      still = false;
      clearTimeout(rest);
      rest = setTimeout(() => { still = true; last = performance.now(); ask(); }, 180);
      ask();
    };
    const again = () => { measure(); now = -2; ask(); };

    const begin = async () => {
      const got = await Promise.all(Array.from({ length: FRAMES }, async (_, n) => {
        const im = new Image();
        im.src = asset(`/oddbone/spin/${String(n).padStart(2, "0")}.webp`);
        await im.decode();
        return im;
      })).catch(() => null);
      if (off || !got) return; // without the frames every stop simply keeps its own picture
      pics.push(...got);
      for (const im of got) {
        const c = document.createElement("canvas"); // a tiny black copy: drawn large it is a soft shadow
        c.width = c.height = 44;
        const g = c.getContext("2d")!;
        g.drawImage(im, 0, 0, 44, 44);
        g.globalCompositeOperation = "source-in";
        g.fillRect(0, 0, 44, 44);
        shades.push(c);
      }
      page.setAttribute("data-flight", "");
      again();
      window.addEventListener("scroll", scrolled, { passive: true });
      window.addEventListener("resize", resized); // a phone hiding its address bar changes the screen, not the page
      window.addEventListener("odd:moved", again);
      ro.observe(page);
    };
    const resized = () => { if (window.innerHeight !== vh) again(); };
    const ro = new ResizeObserver(again);
    const start = setTimeout(begin, document.readyState === "complete" ? 200 : 1200);

    return () => {
      off = true;
      clearTimeout(start);
      clearTimeout(rest);
      timers.forEach(clearTimeout);
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("scroll", scrolled);
      window.removeEventListener("resize", resized);
      window.removeEventListener("odd:moved", again);
      page.removeAttribute("data-flight");
    };
  }, []);
  return <canvas ref={ref} className="flight" aria-hidden="true" />;
}
