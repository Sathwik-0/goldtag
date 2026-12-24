"use client";
// The music: one song, a file on this site (public/music). Nothing plays or loads until someone asks for it.
// The button is a small engraved turntable. It opens the player and starts the song: a record, its needle and the keys.
// Folded away, the song goes on. It stops while the tab is hidden, and is gone on /oddbone.
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { music } from "@/content/music";
import { Record, Turntable } from "./Deck";

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export default function Radio() {
  const path = usePathname();
  const away = Boolean(path?.startsWith("/oddbone")) || path === "/tags/check";
  const [open, setOpen] = useState(false);
  const [on, setOn] = useState(false);
  const [time, setTime] = useState({ now: 0, all: 0 });
  const [top, setTop] = useState(true); // still on the first screen
  const [failed, setFailed] = useState(false);
  const player = useRef<HTMLAudioElement | null>(null);
  const root = useRef<HTMLElement>(null), button = useRef<HTMLButtonElement>(null);

  const start = () => {
    setFailed(false);
    const p = player.current ?? new Audio(music.song.src);
    if (!player.current) {
      player.current = p;
      p.loop = true;
      p.volume = 0.8;
      const tell = () => setTime({ now: p.currentTime, all: p.duration || 0 });
      p.addEventListener("play", () => setOn(true));
      p.addEventListener("pause", () => setOn(false));
      p.addEventListener("timeupdate", tell);
      p.addEventListener("loadedmetadata", tell);
      p.addEventListener("error", () => { player.current = null; setOn(false); setFailed(true); });
    }
    p.play().catch(() => setOn(false));
  };
  const tap = () => { setOpen(true); start(); requestAnimationFrame(() => root.current?.querySelector<HTMLElement>(".pl__main")?.focus({ preventScroll: true })); };
  const fold = () => { setOpen(false); requestAnimationFrame(() => button.current?.focus({ preventScroll: true })); };
  const toggle = () => { if (on) player.current?.pause(); else start(); };
  const skip = (by: number) => { const p = player.current; if (p?.duration) p.currentTime = Math.max(0, Math.min(p.duration - 1, p.currentTime + by)); };

  useEffect(() => {
    let was = false;
    const hide = () => {
      const p = player.current;
      if (document.hidden && p && !p.paused) { was = true; p.pause(); }
      else if (!document.hidden && was) { was = false; p?.play().catch(() => {}); }
    };
    document.addEventListener("visibilitychange", hide);
    return () => document.removeEventListener("visibilitychange", hide);
  }, []);
  useEffect(() => () => player.current?.pause(), []);
  useEffect(() => { if (away) player.current?.pause(); }, [away]);

  // the footer's links are never under the button
  useEffect(() => {
    const foot = document.querySelector('footer, [data-scene="s20"]'), r = root.current;
    if (!foot || !r) return;
    const io = new IntersectionObserver(([e]) => r.toggleAttribute("data-foot", e.isIntersecting));
    io.observe(foot);
    return () => { io.disconnect(); r.removeAttribute("data-foot"); };
  }, [path]);

  // the card folds away when you read on, or press Escape
  useEffect(() => {
    const y0 = window.scrollY;
    const scroll = () => { const far = Math.abs(window.scrollY - y0); if (open && far > 220) setOpen(false); setTop(window.scrollY < 300); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape" && open) { setOpen(false); button.current?.focus({ preventScroll: true }); } };
    const out = (e: PointerEvent) => { if (open && !root.current?.contains(e.target as Node)) setOpen(false); };
    window.addEventListener("scroll", scroll, { passive: true });
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", out, { passive: true });
    return () => { document.removeEventListener("pointerdown", out); window.removeEventListener("scroll", scroll); document.removeEventListener("keydown", key); };
  }, [open, path]);

  return (
    <section ref={root} className="radio" hidden={away} aria-label={music.label} data-open={open ? "" : undefined} data-on={on ? "" : undefined} data-top={top ? "" : undefined}>
      <div className="radio__card" inert={!open}>
        <div className="pl">
          <Record words={music.ring} />
          <div className="pl__side">
            <p className="pl__song">{music.song.title}</p>
            <div className="pl__keys">
              <button type="button" onClick={() => skip(-10)} aria-label={music.back}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6.500v11L4 12ZM20 6.500v11L12 12Z" /></svg></button>
              <button type="button" className="pl__main" onClick={toggle} aria-label={on ? music.pause : music.play}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={on ? "M7 5.500h3.600v13H7ZM13.400 5.500H17v13h-3.600Z" : "M8 5v14l11.500-7Z"} /></svg></button>
              <button type="button" onClick={() => skip(10)} aria-label={music.ahead}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6.500v11l8-5.500ZM4 6.500v11l8-5.500Z" /></svg></button>
              <button type="button" onClick={fold} aria-label={music.close}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.500 9.500L12 15l5.500-5.500" fill="none" stroke="currentColor" strokeWidth="2.400" strokeLinecap="round" strokeLinejoin="round" /></svg></button>
            </div>
            <p className="pl__time" role={failed ? "status" : undefined}>{failed ? music.failed : <>{time.all ? `${clock(time.now)} / ${clock(time.all)}` : music.loading} <a href={music.song.page} target="_blank" rel="noopener">{music.song.by}</a></>}</p>
          </div>
          <svg className="pl__arc" viewBox="0 0 40 104" aria-hidden="true"><path d="M2 4A48 48 0 0 1 2 100" /><path d="M2 4A48 48 0 0 1 2 100" pathLength="1" style={{ strokeDashoffset: 1-(time.all ? time.now / time.all : 0) }} /></svg>
        </div>
      </div>
      <button ref={button} type="button" className="radio__btn" onClick={tap} aria-expanded={open} inert={open} aria-label={on ? music.open : music.play}><Turntable /></button>
    </section>
  );
}
