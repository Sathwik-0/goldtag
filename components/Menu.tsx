"use client";
// Full screen night overlay: main pages in the serif, the quiet row in mono, the audit button.
// Native <dialog> with showModal(): Escape closes, the page behind is inert, focus returns to MENU.
import Link from "next/link";
import type { Ref } from "react";
import { liveMain, liveQuiet } from "@/content/nav";
import { footer, topBar } from "@/content/copy";
import Wordmark from "./Wordmark";

export default function Menu({ ref, path }: { ref: Ref<HTMLDialogElement>; path: string }) {
  const close = (e: React.MouseEvent) => (e.currentTarget.closest("dialog") as HTMLDialogElement | null)?.close();
  return (
    <dialog ref={ref} id="site-menu" className="menu" aria-label="Menu">
      <Link href="/" className="menu__brand" onClick={close} aria-label="goldtag. home">
        <Wordmark tone="dark" />
      </Link>
      <button type="button" className="menu__close label" onClick={close} autoFocus>
        {topBar.close}
      </button>
      <nav aria-label="Main">
        <ul className="menu__main">
          {liveMain.map((n) => (
            <li key={n.href}>
              <Link href={n.href} onClick={close} aria-current={path === n.href ? "page" : undefined}>
                {n.label}
              </Link>
            </li>
          ))}
        </ul>
        {liveQuiet.length > 0 && (
          <ul className="menu__quiet label" aria-label={footer.otherWork}>
            {liveQuiet.map((n) => (
              <li key={n.href}>
                <Link href={n.href} onClick={close}>{n.label}</Link>
              </li>
            ))}
          </ul>
        )}
      </nav>
      <a href={path === "/" ? "#audit" : "/contact"} className="btn mt-12" onClick={close}>
        {topBar.audit}
      </a>
    </dialog>
  );
}
