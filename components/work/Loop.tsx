"use client";
// A silent loop that plays only while it is on screen. The button under it holds it (WCAG 2.2.2); with reduced motion
// or Save Data it waits for the button.
import { useEffect, useRef, useState } from "react";
import { workPage } from "@/content/work";
import { asset } from "@/lib/story/asset";

export default function Loop({ id, name, ratio }: { id: string; name: string; ratio: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [held, setHeld] = useState<boolean | null>(null); // null: nobody has pressed the button yet
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const calm = !document.documentElement.classList.contains("live");
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && (held === false || (held === null && !calm))) v.play().catch(() => {});
      else v.pause();
    }, { threshold: 0.35 });
    io.observe(v);
    return () => io.disconnect();
  }, [held]);
  return (
    <div className="wk-loop">
      <video ref={ref} src={asset(`/work/${id}.mp4`)} poster={asset(`/work/${id}-poster.webp`)} style={{ aspectRatio: ratio }} muted loop playsInline preload="none"
        aria-label={name} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <button type="button" className="label" onClick={() => setHeld(playing)}>{playing ? workPage.moving.pause : workPage.moving.play}<span className="sr-only"> {name}</span></button>
    </div>
  );
}
