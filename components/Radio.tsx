"use client";
// The music: one song from Spotify. Nothing plays or loads from Spotify until someone asks for it.
// The button is a small engraved turntable. It opens the player and starts the song: a record, its needle and the keys, with
// Spotify's own bar under it (their terms: the bar is shown, never hidden behind ours). Folded away, the song goes on.
// It stops while the tab is hidden, and is gone on /oddbone.
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { music } from "@/content/tags";
import { Record, Turntable } from "./Deck";

type Player = {
  play(): void; pause(): void; resume(): void; seek(seconds: number): void;
  addListener(e: "ready", f: () => void): void;
  addListener(e: "playback_update", f: (e: { data: { isPaused: boolean; position: number; duration: number } }) => void): void;
};
type Api = { createController(el: HTMLElement, o: { uri: string; width: string; height: number }, done: (p: Player) => void): void };
declare global { interface Window { onSpotifyIframeApiReady?: (api: Api) => void } }

let api: Promise<Api> | null = null;
const loadApi = () => (api ??= new Promise<Api>((yes, no) => {
  window.onSpotifyIframeApiReady = yes;
  const s = document.createElement("script");
  s.src = "https://open.spotify.com/embed/iframe-api/v1";
  s.async = true;
  s.onerror = () => { api = null; s.remove(); no(new Error("spotify")); };
  document.head.append(s);
}));

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export default function Radio() {
  const path = usePathname();
  const away = Boolean(path?.startsWith("/oddbone")) || path === "/tags/check";
  const [open, setOpen] = useState(false);
  const [on, setOn] = useState(false);
  const [time, setTime] = useState({ now: 0, all: 0 });
  const [top, setTop] = useState(true); // still on the first screen
  const [failed, setFailed] = useState(false);
  const player = useRef<Player | null>(null), asked = useRef(false);
  const root = useRef<HTMLElement>(null), slot = useRef<HTMLDivElement>(null), button = useRef<HTMLButtonElement>(null);
  const now = useRef({ on: false });
  useEffect(() => { now.current.on = on; }, [on]);

  const start = () => {
    if (asked.current) return;
    asked.current = true;
    setFailed(false);
    loadApi().then((a) => {
      const el = document.createElement("div");
      slot.current?.replaceChildren(el);
      a.createController(el, { uri: `spotify:track:${music.song.id}`, width: "100%", height: 80 }, (p) => {
        player.current = p;
        p.addListener("ready", () => p.play());
        p.addListener("playback_update", ({ data: d }) => { setOn(!d.isPaused); setTime({ now: d.position / 1000, all: d.duration / 1000 }); });
      });
    }).catch(() => { asked.current = false; setFailed(true); });
  };
  const tap = () => { setOpen(true); start(); requestAnimationFrame(() => root.current?.querySelector<HTMLElement>(".pl__main")?.focus({ preventScroll: true })); };
  const fold = () => { setOpen(false); requestAnimationFrame(() => button.current?.focus({ preventScroll: true })); };
  const toggle = () => { const p = player.current; if (!p) start(); else if (on) p.pause(); else if (time.now > 0) p.resume(); else p.play(); };
  const skip = (by: number) => { const to = Math.max(0, Math.min(time.all - 1, time.now + by)); player.current?.seek(Math.round(to)); setTime({ ...time, now: to }); };

  useEffect(() => {
    let was = false;
    const hide = () => {
      if (document.hidden && now.current.on) { was = true; player.current?.pause(); }
      else if (!document.hidden && was) { was = false; player.current?.resume(); }
    };
    document.addEventListener("visibilitychange", hide);
    return () => document.removeEventListener("visibilitychange", hide);
  }, []);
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
            <p className="pl__song"><span>{music.song.by}</span> <i>/</i> {music.song.title}</p>
            <div className="pl__keys">
              <button type="button" onClick={() => skip(-10)} aria-label={music.back}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6.500v11L4 12ZM20 6.500v11L12 12Z" /></svg></button>
              <button type="button" className="pl__main" onClick={toggle} aria-label={on ? music.pause : music.play}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={on ? "M7 5.500h3.600v13H7ZM13.400 5.500H17v13h-3.600Z" : "M8 5v14l11.500-7Z"} /></svg></button>
              <button type="button" onClick={() => skip(10)} aria-label={music.ahead}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6.500v11l8-5.500ZM4 6.500v11l8-5.500Z" /></svg></button>
              <button type="button" onClick={fold} aria-label={music.close}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.500 9.500L12 15l5.500-5.500" fill="none" stroke="currentColor" strokeWidth="2.400" strokeLinecap="round" strokeLinejoin="round" /></svg></button>
            </div>
            <p className="pl__time">{time.all ? `${clock(time.now)} / ${clock(time.all)}` : failed ? "" : music.loading} <a href={`https://open.spotify.com/track/${music.song.id}`} target="_blank" rel="noopener">{failed ? music.failed : music.on}</a></p>
          </div>
          <svg className="pl__arc" viewBox="0 0 40 104" aria-hidden="true"><path d="M2 4A48 48 0 0 1 2 100" /><path d="M2 4A48 48 0 0 1 2 100" pathLength="1" style={{ strokeDashoffset: 1-(time.all ? time.now / time.all : 0) }} /></svg>
        </div>
        <div ref={slot} className="radio__slot" />
      </div>
      <button ref={button} type="button" className="radio__btn" onClick={tap} aria-expanded={open} inert={open} aria-label={on ? music.open : music.play}><Turntable /></button>
    </section>
  );
}
