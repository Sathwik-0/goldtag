// Footer, the same on every page. Home, scene 20: StoryFooter, the painting edge to edge with one thin frame round the centre column,
// the wordmark very large above the tree, the tagline under it, and one mono row along the foot.
// Never add an AI credit line or a Last updated line here (Sathwik, 2026-12-20; ask him first).
import Link from "next/link";
import { footer, site } from "@/content/copy";
import { liveMain, liveQuiet } from "@/content/nav";
import { tagsPage } from "@/content/tags";
import { siteEmail } from "@/lib/env";
import Wordmark from "./Wordmark";
import Todo from "./Todo";
import StillPicture from "./story/StillPicture";
import { scenes } from "@/lib/story/scenes";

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
        <span className="foot__top"><span className="foot__place">{site.place}</span><Link href="/tags" className="foot__hang">{tagsPage.invite}</Link></span>
        <ul className="foot__links">
          {liveMain.filter((n) => n.foot !== false).map((n) => (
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

// Inner pages end on the same morning as the story: the footer painting as a plain, still block.
export default function Footer() {
  const s = scenes[scenes.length - 1];
  return (
    <footer className="scene" data-scene="s20" data-tone={s.tone}>
      <figure className="fig">
        <StillPicture name={s.stills[0]} alt={s.alt} sizes="(max-width: 599px) and (orientation: portrait) 100vw, 189vw" wideOnLandscape cropTo={599} />
      </figure>
      <div className="copy copy--footer"><div className="copy__inner"><StoryFooter /></div></div>
    </footer>
  );
}
