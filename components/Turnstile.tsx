"use client";
// Cloudflare Turnstile, rendered by hand. The script's own automatic render only runs once per page load, so it
// misses a form reached through the menu. This draws the widget every time the form appears, and clears it on reset.
import { useEffect, useRef } from "react";

type Api = {
  render: (el: HTMLElement, o: { sitekey: string; theme: "light" | "dark" }) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};
const api = () => (window as unknown as { turnstile?: Api }).turnstile;
const SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

let loading: Promise<void> | null = null;
const load = () =>
  (loading ??= new Promise<void>((done, fail) => {
    if (api()) return done();
    const s = document.createElement("script");
    s.src = SRC;
    s.async = true;
    s.onload = () => done();
    s.onerror = () => { loading = null; s.remove(); fail(new Error("turnstile did not load")); };
    document.head.appendChild(s);
  }));

/** resetKey: change it after every send, because a token only works once. */
export default function Turnstile({ sitekey, theme, resetKey }: { sitekey: string; theme: "light" | "dark"; resetKey: number }) {
  const box = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  useEffect(() => {
    let gone = false;
    const el = box.current;
    if (!el) return;
    // wait until the form is near, so the story's first load stays light
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      load().then(() => { if (!gone) widget.current = api()?.render(el, { sitekey, theme }) ?? null; }).catch(() => {});
    }, { rootMargin: "100% 0px" });
    io.observe(el);
    return () => {
      gone = true;
      io.disconnect();
      if (widget.current) api()?.remove(widget.current);
      widget.current = null;
    };
  }, [sitekey, theme]);
  useEffect(() => {
    if (resetKey && widget.current) api()?.reset(widget.current);
  }, [resetKey]);
  return <div ref={box} />;
}
