"use client";
// Slim top bar on every page: wordmark left, MENU centre, ALMOST BOUGHT AUDIT right (mono caps).
// The bar has no ground: one hairline, like a printed plate. Where words scroll beneath it
// (inner pages once scrolled, the flowing home scenes) a feathered fade rises behind it, never a box.
// The audit link is an ink button with a gold outline.
// ALMOST BOUGHT AUDIT jumps to scene 18 on home and to /contact elsewhere.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { topBar } from "@/content/copy";
import Wordmark from "./Wordmark";
import Menu from "./Menu";

export default function TopBar() {
  const path = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const onHome = path === "/";
  useEffect(() => {
    if (onHome) return; // the story sets the feather itself
    const bar = document.getElementById("topbar");
    if (!bar) return;
    const hero = document.querySelector<HTMLElement>(".page-hero");
    const set = () => {
      const y = window.scrollY;
      // over a dark painting the bar turns cream; once the page body (cream) is under it, ink again
      const overHero = hero ? y < hero.offsetHeight - 40 : false;
      // a dark section further down the page ([data-bar="dark"]) turns it cream too
      const night = [...document.querySelectorAll('[data-bar="dark"]')].some((s) => {
        const r = s.getBoundingClientRect();
        return r.top <= 40 && r.bottom > 40;
      });
      const tone = night || (overHero && hero?.dataset.tone === "dark") ? "dark" : "light";
      bar.dataset.tone = tone;
      document.querySelectorAll<HTMLElement>(".hl--page").forEach((l) => { l.dataset.tone = tone; });
      bar.toggleAttribute("data-feather", y > 24);
    };
    set();
    window.addEventListener("scroll", set, { passive: true });
    return () => {
      window.removeEventListener("scroll", set);
      bar.removeAttribute("data-feather");
      bar.dataset.tone = "light";
    };
  }, [onHome, path]);
  // The bar (and the hairline layer) never cover the footer: the wordmark, MENU and hairline step aside once
  // the footer reaches the middle of the screen and come back when you scroll up past it. The audit button
  // stays: it is reachable from every scene.
  useEffect(() => {
    const bar = document.getElementById("topbar");
    const foot = document.querySelector<HTMLElement>('[data-scene="s20"]');
    if (!bar || !foot || !("IntersectionObserver" in window)) return;
    const set = (away: boolean) => {
      bar.toggleAttribute("data-away", away);
      document.querySelectorAll<HTMLElement>(".hl").forEach((l) => l.toggleAttribute("data-away", away));
      const f = document.activeElement as HTMLElement | null;
      if (away && f && bar.contains(f) && !f.classList.contains("topbar__audit")) f.blur();
    };
    const io = new IntersectionObserver(([e]) => set(e.isIntersecting), { rootMargin: "0px 0px -50% 0px" });
    io.observe(foot);
    return () => { io.disconnect(); set(false); };
  }, [path]);
  if (path?.startsWith("/oddbone")) return null; // a landing page has one way out: its button
  return (
    <>
      <header className="topbar" data-tone="light" id="topbar">
        <Link href="/" className="topbar__brand">
          <Wordmark tone="light" className="topbar__wm" />
        </Link>
        <button
          type="button"
          className="topbar__menu label"
          aria-haspopup="dialog"
          aria-controls="site-menu"
          onClick={() => dialog.current?.showModal()}
        >
          {topBar.menu}
        </button>
        <a href={onHome ? "#audit" : path === "/contact" ? "#form" : "/contact"} className="btn topbar__audit">
          {topBar.audit}
        </a>
      </header>
      <Menu ref={dialog} path={path} />
    </>
  );
}
