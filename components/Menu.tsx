"use client";
// Full screen night overlay: each page in the serif with one line about it, and its painting in a plate beside the
// list (laptops) that changes with the link under the mouse or the Tab key. Then the audit button.
// Native <dialog> with showModal(): Escape closes, the page behind is inert, focus returns to MENU.
import Link from "next/link";
import { useState, type Ref } from "react";
import { liveMain, liveQuiet } from "@/content/nav";
import { footer, topBar } from "@/content/copy";
import StillPicture from "./story/StillPicture";
import Wordmark from "./Wordmark";
import WallLink from "./wall/WallLink";

export default function Menu({ ref, path }: { ref: Ref<HTMLDialogElement>; path: string }) {
  const [over, setOver] = useState<string | null>(null);
  const shown = over ?? liveMain.find((n) => n.href === path)?.href ?? liveMain[0].href;
  const close = (e: React.MouseEvent) => (e.currentTarget.closest("dialog") as HTMLDialogElement | null)?.close();
  return (
    <dialog ref={ref} id="site-menu" className="menu" aria-label="Menu" onClose={() => setOver(null)}>
      <Link href="/" className="menu__brand" onClick={close}>
        <Wordmark tone="dark" />
      </Link>
      <button type="button" className="menu__close label" onClick={close} autoFocus>
        {topBar.close}
      </button>
      <div className="menu__plate" aria-hidden="true">
        {liveMain.map((n) => n.still && (
          <div key={n.href} data-on={n.href === shown ? "" : undefined} style={{ "--at": n.at } as React.CSSProperties}>
            <StillPicture name={n.still} alt="" sizes="60vw" />
          </div>
        ))}
      </div>
      <nav aria-label="Main">
        <ul className="menu__main">
          {liveMain.map((n) => (
            <li key={n.href}>
              <Link
                href={n.href}
                onClick={close}
                onPointerEnter={() => setOver(n.href)}
                onFocus={() => setOver(n.href)}
                aria-current={path === n.href ? "page" : undefined}
              >
                {n.label}
                {n.line && <span className="menu__line">{n.line}</span>}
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
        <WallLink onClick={close} />
      </nav>
      <a href={path === "/" ? "#audit" : path === "/contact" ? "#form" : "/contact"} className="btn btn--solid menu__audit" onClick={close}>
        {topBar.auditLong}
      </a>
    </dialog>
  );
}
