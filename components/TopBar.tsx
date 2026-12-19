"use client";
// Slim top bar on every page: wordmark left, MENU centre, ALMOST BOUGHT AUDIT right (mono caps).
// ALMOST BOUGHT AUDIT jumps to scene 18 on home and to /contact elsewhere.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { topBar } from "@/content/copy";
import Wordmark from "./Wordmark";
import Menu from "./Menu";

export default function TopBar() {
  const path = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const onHome = path === "/";
  return (
    <>
      <header className="topbar" data-tone="light" data-solid={onHome ? undefined : ""} id="topbar">
        <Link href="/" className="topbar__brand" aria-label="goldtag. home">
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
        <a href={onHome ? "#audit" : "/contact"} className="topbar__audit label">
          {topBar.audit}
        </a>
      </header>
      <Menu ref={dialog} path={path} />
    </>
  );
}
