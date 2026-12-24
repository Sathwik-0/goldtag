"use client";
// The music: one song, played by Spotify's own player. Nothing plays or loads from Spotify until someone asks for it.
// The button opens the card and starts the song; the card folds away and the song goes on from page to page.
// It stops while the tab is hidden, and is gone on /oddbone.
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { music } from "@/content/tags";

type Player = {
  play(): void; pause(): void; resume(): void; destroy(): void;
  addListener(e: "ready", f: () => void): void;
  addListener(e: "playback_update", f: (e: { data: { isPaused: boolean } }) => void): void;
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

export default function Radio() {
  const path = usePathname();
  const away = Boolean(path?.startsWith("/oddbone")) || path === "/tags/check";
  const [open, setOpen] = useState(false);
  const [on, setOn] = useState(false);
  const [met, setMet] = useState(false); // the words have done their work
  const [failed, setFailed] = useState(false);
  const player = useRef<Player | null>(null), asked = useRef(false);
  const slot = useRef<HTMLDivElement>(null), button = useRef<HTMLButtonElement>(null);
  const now = useRef({ on: false });
  useEffect(() => { now.current.on = on; }, [on]);

  const start = () => {
    if (asked.current) return;
    asked.current = true;
    setFailed(false);
    loadApi().then((a) => {
      const el = document.createElement("div");
      slot.current?.replaceChildren(el);
      a.createController(el, { uri: `spotify:track:${music.song.id}`, width: "100%", height: window.innerHeight < 480 ? 80 : 152 }, (p) => {
        player.current = p;
        p.addListener("ready", () => p.play());
        p.addListener("playback_update", (e) => setOn(!e.data.isPaused));
      });
    }).catch(() => { asked.current = false; setFailed(true); });
  };
  const tap = () => { setMet(true); setOpen(!open); if (!open) start(); };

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
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const foot = document.querySelector('footer, [data-scene="s20"]'), r = root.current;
    if (!foot || !r) return;
    const io = new IntersectionObserver(([e]) => r.toggleAttribute("data-foot", e.isIntersecting));
    io.observe(foot);
    return () => { io.disconnect(); r.removeAttribute("data-foot"); };
  }, [path]);

  // the card folds away when you read on, or press Escape; the words leave after the first screen
  useEffect(() => {
    const y0 = window.scrollY;
    const scroll = () => { const far = Math.abs(window.scrollY - y0); if (open && far > 220) setOpen(false); if (far > 500) setMet(true); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape" && open) { setOpen(false); button.current?.focus({ preventScroll: true }); } };
    window.addEventListener("scroll", scroll, { passive: true });
    document.addEventListener("keydown", key);
    return () => { window.removeEventListener("scroll", scroll); document.removeEventListener("keydown", key); };
  }, [open, path]);

  return (
    <section ref={root} className="radio" hidden={away} aria-label={music.label} data-open={open ? "" : undefined} data-on={on ? "" : undefined} data-met={met ? "" : undefined}>
      <div className="radio__card" inert={!open}>
        <div ref={slot} className="radio__slot" />
        {failed && <p className="radio__sorry" role="status"><a href={`https://open.spotify.com/track/${music.song.id}`} target="_blank" rel="noopener">{music.failed}</a></p>}
      </div>
      <button ref={button} type="button" className="radio__btn" onClick={tap} aria-expanded={open} aria-label={open ? music.close : on ? music.open : music.play}>
        <span className="radio__word"><span>{music.play}</span></span>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          {open ? <path d="M6 9.500l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="1.800" strokeLinecap="round" strokeLinejoin="round" />
            : [[4, 6], [8, 13], [12, 18], [16, 10], [20, 5]].map(([x, h]) => <rect key={x} x={x - 0.9} y={12 - h / 2} width="1.800" height={h} rx=".9" />)}
        </svg>
      </button>
    </section>
  );
}
