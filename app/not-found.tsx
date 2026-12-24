import type { Metadata } from "next";
import Link from "next/link";
import Footer from "@/components/Footer";
import HairlineLayer from "@/components/HairlineLayer";
import NopeArt from "@/components/NopeArt";
import { pages } from "@/content/copy";
import { liveMain } from "@/content/nav";

// 404: Sathwik's dog painting (art/stills/nope.png, watermark star cleaned, original in art/stills/originals),
// full bleed, the words on the calm wall to the left. The way out is a set of small brass tags, one per live page.
export const metadata: Metadata = { title: pages.notFound.headline.replace(/\.$/, "") };

export default function NotFound() {
  return (
    <>
      <main className="nope" id="main" tabIndex={-1}>
        <HairlineLayer variant="page" label="" />
        <NopeArt alt="A golden retriever with a brass tag on its collar sits among olive branches hung with small golden tags." />
        <div className="nope__copy">
          <p className="label nope__code">404</p>
          <h1 className="h-hero nope__title">{pages.notFound.headline}</h1>
          <p className="body-copy nope__line">{pages.notFound.line}</p>
          <Link href="/" className="btn nope__home">{pages.notFound.home}</Link>
          <ul className="tags">
            {liveMain.map((n) => <li key={n.href}><Link href={n.href} className="label">{n.label}</Link></li>)}
          </ul>
        </div>
      </main>
      <Footer />
    </>
  );
}
