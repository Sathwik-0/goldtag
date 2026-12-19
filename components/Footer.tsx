// Footer on every page: big wordmark, tagline, links (live pages only), mono bottom line,
// AI credit line, Last updated. On home it sits in the tall framed panel of scene 20.
import Link from "next/link";
import { footer, site } from "@/content/copy";
import { liveMain, liveQuiet } from "@/content/nav";
import { siteEmail } from "@/lib/env";
import Wordmark from "./Wordmark";
import Todo from "./Todo";
import { CropFrame } from "./HairlineLayer";

const BUILT = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });

export function FooterPanel({ className = "", framed = false }: { className?: string; framed?: boolean }) {
  const email = siteEmail();
  return (
    <div className={`footer-panel ${className}`}>
      {framed && <CropFrame className="footer-panel__frame" all />}
      <Wordmark tone="light" />
      <p className="h-small mt-4">{footer.tagline}</p>
      <hr className="rule my-8" />
      <nav aria-label="Footer">
        <ul className="footer-links">
          {liveMain.map((n) => (
            <li key={n.href}><Link href={n.href}>{n.label}</Link></li>
          ))}
        </ul>
        {liveQuiet.length > 0 && (
          <ul className="footer-links label mt-5 muted" aria-label={footer.otherWork}>
            <li>{footer.otherWork}</li>
            {liveQuiet.map((n) => (
              <li key={n.href}><Link href={n.href}>{n.label}</Link></li>
            ))}
          </ul>
        )}
      </nav>
      <hr className="rule my-8" />
      <div className="label flex flex-wrap justify-between gap-3">
        <span>{site.place}</span>
        {email ? <a href={`mailto:${email}`}>{email.toUpperCase()}</a> : <Todo as="span" what="SITE_EMAIL not set" />}
      </div>
      <p className="mt-5 text-[13px] muted">{site.aiCredit}</p>
      <p className="mt-1 text-[13px] muted">
        {site.lastUpdated} {BUILT}
      </p>
    </div>
  );
}

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <FooterPanel className="footer-panel--page" framed />
      </div>
    </footer>
  );
}
