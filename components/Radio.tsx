"use client";
// The music: a gold record in the corner of every page, with a piece of a painting for its label. It never starts by itself.
// Tap it: it spins up, the needle comes down and the card slides out from behind it. The gold string on the card is the
// real sound, moving; drag along it, or turn the record by hand, to move through the piece. While it plays, gold tags ring
// when touched. It goes on from page to page, stops while the tab is hidden, and is gone on /oddbone.
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { music } from "@/content/tags";

const tracks = music.tracks;
type Deck = { el: HTMLAudioElement; ctx: AudioContext | null; gain: GainNode | null; ears: AnalyserNode | null; data: Uint8Array<ArrayBuffer>; stop: number };

const makeDeck = (): Deck => {
  const el = new Audio();
  el.preload = "none";
  el.preservesPitch = false; // so it slides up and down like a record when it starts and stops
  let ctx: AudioContext | null = null, gain: GainNode | null = null, ears: AnalyserNode | null = null;
  try {
    ctx = new AudioContext();
    gain = ctx.createGain(); ears = ctx.createAnalyser();
    ears.fftSize = 512; ears.smoothingTimeConstant = 0.7;
    ctx.createMediaElementSource(el).connect(gain).connect(ears).connect(ctx.destination);
  } catch { ctx = gain = ears = null; }
  return { el, ctx, gain, ears, data: new Uint8Array(new ArrayBuffer(256)), stop: 0 };
};
// a fingernail on a gold tag, in key with every piece (E or B)
const ring = (d: Deck) => {
  if (!d.ctx) return;
  const t = d.ctx.currentTime, f = Math.random() < 0.5 ? 1318.5 : 1975.5;
  for (const [m, a, len] of [[1, 0.07, 1.6], [2.76, 0.03, 0.8], [5.4, 0.012, 0.4]]) {
    const o = d.ctx.createOscillator(), g = d.ctx.createGain();
    o.frequency.value = f * m;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(d.ctx.destination); o.start(t); o.stop(t + len);
  }
};

const jump = (el: HTMLAudioElement, to: number) => { if (el.duration) el.currentTime = Math.min(el.duration - 0.5, to * el.duration); };

export default function Radio() {
  const path = usePathname();
  const away = Boolean(path?.startsWith("/oddbone")) || path === "/tags/check";
  const [open, setOpen] = useState(false);
  const [on, setOn] = useState(false);
  const [n, setN] = useState(0);
  const [met, setMet] = useState(false); // the word Music has done its work
  const deck = useRef<Deck | null>(null);
  const root = useRef<HTMLElement>(null), disc = useRef<HTMLButtonElement>(null), range = useRef<HTMLInputElement>(null);
  const spun = useRef({ a: 0, v: 0, held: false, turned: 0 });
  const track = tracks[n];

  const start = (i = n) => {
    const d = (deck.current ??= makeDeck());
    clearTimeout(d.stop);
    const src = `/music/${tracks[i].id}.mp3`;
    if (!d.el.src.endsWith(src)) { d.el.src = src; d.el.playbackRate = 1; } else if (d.el.paused) d.el.playbackRate = 0.55;
    void d.ctx?.resume();
    if (d.gain && d.ctx) { const g = d.gain.gain, t = d.ctx.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(Math.max(g.value === 1 ? 0 : g.value, 0.0001), t); g.linearRampToValueAtTime(0.85, t + 0.7); }
    setN(i); setMet(true);
    d.el.play().then(() => setOn(true)).catch(() => setOn(false));
  };
  const stop = () => {
    const d = deck.current;
    setOn(false);
    if (!d) return;
    const t = d.ctx?.currentTime ?? 0;
    if (d.gain) { d.gain.gain.cancelScheduledValues(t); d.gain.gain.setValueAtTime(d.gain.gain.value, t); d.gain.gain.linearRampToValueAtTime(0.0001, t + 0.55); }
    d.stop = window.setTimeout(() => d.el.pause(), d.gain ? 560 : 0);
  };
  const go = (by: number) => start((n + by + tracks.length) % tracks.length);
  const live = useRef({ go, stop, start, on });
  useEffect(() => { live.current = { go, stop, start, on }; });

  // the end of a piece, the lock screen's buttons, a hidden tab, and tags that ring
  useEffect(() => {
    const d = deck.current;
    if (!d) return;
    const end = () => live.current.go(1);
    d.el.addEventListener("ended", end);
    const ms = navigator.mediaSession;
    if (ms) {
      ms.metadata = new MediaMetadata({ title: track.title, artist: "Goldtag", artwork: [{ src: `/music/${track.id}.webp`, sizes: "320x320", type: "image/webp" }] });
      ms.setActionHandler("play", () => live.current.start()); ms.setActionHandler("pause", () => live.current.stop());
      ms.setActionHandler("nexttrack", () => live.current.go(1)); ms.setActionHandler("previoustrack", () => live.current.go(-1));
    }
    return () => d.el.removeEventListener("ended", end);
  }, [track, on]);
  useEffect(() => {
    let was = false;
    const hide = () => {
      if (document.hidden && live.current.on) { was = true; live.current.stop(); }
      else if (!document.hidden && was) { was = false; live.current.start(); }
    };
    const tap = (e: PointerEvent) => {
      if (live.current.on && deck.current && (e.target as Element | null)?.closest?.("svg[data-hang]")) ring(deck.current);
    };
    document.addEventListener("visibilitychange", hide);
    document.addEventListener("pointerdown", tap, { passive: true });
    return () => { document.removeEventListener("visibilitychange", hide); document.removeEventListener("pointerdown", tap); };
  }, []);
  useEffect(() => { if (away && live.current.on) live.current.stop(); }, [away]);

  // the footer's links are never under the record
  useEffect(() => {
    const foot = document.querySelector('footer, [data-scene="s20"]'), r = root.current;
    if (!foot || !r) return;
    const io = new IntersectionObserver(([e]) => r.toggleAttribute("data-foot", e.isIntersecting));
    io.observe(foot);
    return () => { io.disconnect(); r.removeAttribute("data-foot"); };
  }, [path]);

  // the card folds away when you read on, or press Escape; the word Music leaves after the first screen
  useEffect(() => {
    const y0 = window.scrollY;
    const scroll = () => { const far = Math.abs(window.scrollY - y0); if (open && far > 160) setOpen(false); if (far > 500) setMet(true); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape" && open) { setOpen(false); disc.current?.focus(); } };
    window.addEventListener("scroll", scroll, { passive: true });
    document.addEventListener("keydown", key);
    return () => { window.removeEventListener("scroll", scroll); document.removeEventListener("keydown", key); };
  }, [open, path]);

  // the record turns and the string sounds; the loop sleeps once both are still
  useEffect(() => {
    const r = root.current;
    if (!r) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lines = [...r.querySelectorAll<SVGPathElement>("[data-string]")], bead = r.querySelector<HTMLElement>(".radio__bead"), face = r.querySelector<HTMLElement>(".radio__face");
    let raf = 0, last = performance.now(), amp = 0, ph = 0;
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000), s = spun.current, d = deck.current;
      last = now;
      s.v += ((on && !s.held ? 130 : 0) - s.v) * Math.min(1, dt * (on ? 3.2 : 2.4));
      if (!s.held && !calm) s.a = (s.a + s.v * dt) % 360;
      if (face) face.style.rotate = `${s.a.toFixed(1)}deg`;
      if (d && on && d.el.playbackRate < 1) d.el.playbackRate = Math.min(1, d.el.playbackRate + dt * 0.9);
      if (d && !on && !d.el.paused) d.el.playbackRate = Math.max(0.35, d.el.playbackRate - dt * 1.3);
      let level = 0;
      if (d?.ears && on) { d.ears.getByteTimeDomainData(d.data); let sum = 0; for (const x of d.data) sum += (x - 128) ** 2; level = Math.min(1, Math.sqrt(sum / d.data.length) / 13); }
      else if (on) level = 0.4;
      amp += (level - amp) * Math.min(1, dt * (level > amp ? 14 : 3));
      ph += dt * 21;
      const at = d && d.el.duration ? d.el.currentTime / d.el.duration : 0;
      if (open || amp > 0.01) {
        let p = "M0 20";
        const a = calm ? 0 : amp * 13;
        for (let x = 4; x <= 200; x += 4) {
          const u = (x / 200) * Math.PI;
          p += `L${x} ${(20 + a * (Math.sin(u) * Math.cos(ph) + 0.55 * Math.sin(2 * u) * Math.cos(ph * 1.37 + 1) + 0.4 * Math.sin(3 * u) * Math.cos(ph * 1.9) + 0.25 * Math.sin(5 * u) * Math.cos(ph * 2.6 + 2))).toFixed(2)}`;
        }
        lines.forEach((l) => l.setAttribute("d", p));
      }
      if (lines[1]) lines[1].style.clipPath = `inset(-20px ${((1-at) * 100).toFixed(2)}% -20px 0)`;
      if (bead) bead.style.left = `${(at * 100).toFixed(2)}%`;
      if (range.current && document.activeElement !== range.current) range.current.value = String(Math.round(at * 100));
      raf = on || s.held || s.v > 1 || amp > 0.01 ? requestAnimationFrame(step) : 0;
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [on, open, n]);

  // turning the record by hand: one turn is eight seconds of music
  const grab = (e: React.PointerEvent<HTMLButtonElement>) => {
    const s = spun.current, b = e.currentTarget.getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height / 2;
    s.turned = 0;
    if (!open || e.button) return;
    let was = Math.atan2(e.clientY - cy, e.clientX - cx);
    const el = e.currentTarget, id = e.pointerId;
    el.setPointerCapture(id);
    const move = (m: PointerEvent) => {
      if (m.pointerId !== id) return;
      const a = Math.atan2(m.clientY - cy, m.clientX - cx);
      let by = a - was;
      if (by > Math.PI) by -= 2 * Math.PI; if (by < -Math.PI) by += 2 * Math.PI;
      was = a;
      s.turned += Math.abs(by);
      if (s.turned < 0.15) return;
      s.held = true; s.v = 0;
      s.a += (by * 180) / Math.PI;
      const m2 = deck.current?.el;
      if (m2?.duration) m2.currentTime = Math.max(0, Math.min(m2.duration - 0.5, m2.currentTime + (by / (2 * Math.PI)) * 8));
    };
    const up = () => { s.held = false; el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up); };
    el.addEventListener("pointermove", move); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
  };
  const tap = () => {
    if (spun.current.turned > 0.15) { spun.current.turned = 0; return; }
    if (!open) { setOpen(true); if (!on) start(); } else if (on) stop(); else start();
  };
  const seek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (deck.current) jump(deck.current.el, Number(e.target.value) / 100);
  };

  if (away) return null;
  return (
    <section ref={root} className="radio" aria-label={music.label} data-open={open ? "" : undefined} data-on={on ? "" : undefined} data-met={met ? "" : undefined}>
      <div className="radio__card" inert={!open}>
        <p className="radio__title" aria-live="polite" key={track.id}><small>{track.when}</small>{track.title}</p>
        <div className="radio__string">
          <svg viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true"><path data-string="" d="M0 20H200" vectorEffect="non-scaling-stroke" /><path data-string="" d="M0 20H200" vectorEffect="non-scaling-stroke" /></svg>
          <span className="radio__bead" aria-hidden="true" />
          <input ref={range} type="range" min="0" max="100" defaultValue="0" aria-label={music.place} onChange={seek} />
        </div>
        <div className="radio__keys">
          <button type="button" onClick={() => go(-1)} aria-label={music.prev}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6v12l-9-6ZM6 6h2v12H6Z" /></svg></button>
          <button type="button" onClick={() => go(1)} aria-label={music.next}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6v12l9-6ZM16 6h2v12h-2Z" /></svg></button>
          <span className="radio__dots" aria-hidden="true">{tracks.map((x) => <i key={x.id} data-now={x.id === track.id ? "" : undefined} />)}</span>
          <button type="button" className="radio__close" onClick={() => { setOpen(false); disc.current?.focus({ preventScroll: true }); }} aria-label={music.close}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg></button>
        </div>
      </div>
      <span className="radio__word" aria-hidden="true">{music.label}</span>
      <button ref={disc} type="button" className="radio__disc" onPointerDown={grab} onClick={tap} aria-label={on ? (open ? music.pause : music.label) : music.play} aria-expanded={open}>
        <span className="radio__face"><span className="radio__label" style={{ backgroundImage: `url(/music/${track.id}.webp)` }} /></span>
        <span className="radio__shine" />
        <span className="radio__key"><svg viewBox="0 0 24 24" aria-hidden="true">{on ? <path d="M7 5h3.500v14H7ZM13.500 5H17v14h-3.500Z" /> : <path d="M8 4.500v15l12-7.500Z" />}</svg></span>
      </button>
      <svg className="radio__arm" viewBox="0 0 40 90" aria-hidden="true"><circle cx="30" cy="10" r="8" /><circle cx="30" cy="10" r="3.500" /><path d="M30 10L26 62L14 80" /><path d="M17 74L10 84" /></svg>
    </section>
  );
}
