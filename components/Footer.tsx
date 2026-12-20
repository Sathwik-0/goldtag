// Footer. Inner pages: the framed panel (wordmark, tagline, links, mono bottom line).
// Home, scene 20: StoryFooter, the painting edge to edge with one thin frame round the centre column,
// the wordmark very large above the tree, the tagline under it, and one mono row along the foot.
// Never add an AI credit line or a Last updated line here (Sathwik, 2026-12-20; ask him first).
import Link from "next/link";
import { footer, site } from "@/content/copy";
import { liveMain, liveQuiet } from "@/content/nav";
import { siteEmail } from "@/lib/env";
import Wordmark from "./Wordmark";
import Todo from "./Todo";
import { CropFrame } from "./HairlineLayer";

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
    </div>
  );
}

// "Not ads that shout. Ads that answer." on two lines, one sentence each
const taglineLines = footer.tagline.split(/(?<=\.)\s+/);

export function StoryFooter() {
  const email = siteEmail();
  return (
    <div className="foot">
      <span className="foot__frame" aria-hidden="true" />
      <div className="foot__head">
        <Wordmark tone="light" className="foot__mark" />
        <p className="foot__tag">
          {taglineLines.map((l) => <span key={l}>{l}</span>)}
        </p>
      </div>
      <nav className="foot__row label" aria-label="Footer">
        <span className="foot__place">{site.place}</span>
        <ul className="foot__links">
          {liveMain.map((n) => (
            <li key={n.href}><Link href={n.href}>{n.label}</Link></li>
          ))}
        </ul>
        {liveQuiet.length > 0 && (
          <ul className="foot__links foot__quiet" aria-label={footer.otherWork}>
            <li aria-hidden="true">{footer.otherWork}</li>
            {liveQuiet.map((n) => (
              <li key={n.href}><Link href={n.href}>{n.label}</Link></li>
            ))}
          </ul>
        )}
        {email ? <a href={`mailto:${email}`}>{email.toUpperCase()}</a> : <Todo as="span" what="SITE_EMAIL not set" />}
      </nav>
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
