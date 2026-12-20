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
      bar.dataset.tone = overHero && hero?.dataset.tone === "dark" ? "dark" : "light";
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
        <a href={onHome ? "#audit" : "/contact"} className="btn topbar__audit">
          {topBar.audit}
        </a>
      </header>
      <Menu ref={dialog} path={path} />
    </>
  );
}
