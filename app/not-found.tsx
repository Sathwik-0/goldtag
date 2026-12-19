import Link from "next/link";
import PageHero from "@/components/PageHero";
import Footer from "@/components/Footer";
import { pages, site, topBar } from "@/content/copy";

// Headline approved at Stop B (2026-12-19).
export default function NotFound() {
  return (
    <>
      <main>
        <PageHero
          still="s08"
          alt="Open blue sky with soft clouds."
          title={pages.notFound.headline}
          purpose={null}
        />
        <div className="page-body bg-cream">
          <p className="flex flex-wrap gap-4">
            <Link href="/" className="btn normal-case" style={{ textTransform: "none", fontFamily: "var(--font-serif)", fontSize: 18, letterSpacing: 0 }}>{site.wordmark}</Link>
            <Link href="/contact" className="btn btn--solid">{topBar.audit}</Link>
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
