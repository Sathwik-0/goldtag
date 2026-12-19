import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import Footer from "@/components/Footer";
import Todo from "@/components/Todo";
import { TagGlyph } from "@/components/Wordmark";
import { chapters, method, pages, topBar } from "@/content/copy";
import { isProd } from "@/lib/env";

const p = pages.creativeStrategy;

export const metadata: Metadata = {
  title: "Creative Strategy",
  description: p.headline,
  alternates: { canonical: "/creative-strategy" },
};

const steps = [
  { b: method.s04, metal: "brass" as const },
  { b: method.s05, metal: "polishing" as const },
  { b: method.s06, metal: "gold" as const },
];

export default function CreativeStrategy() {
  return (
    <>
      <main>
        <PageHero
          still="s04_last"
          alt="An old olive tree on a marble terrace, its branches hung with many small brass tags."
          title={p.headline}
          section="Creative Strategy"
          place="left"
        />
        <div className="page-body bg-cream">
          <p className="h-section cs__line">{p.line}</p>
          {/* the three columns have no words yet: development only */}
          {!isProd && <div className="cols">
            {p.columns.map((c) => (
              <section key={c} className="col">
                <h2 className="label">{c}</h2>
                <hr className="rule my-4" />
                <Todo what={`${c.toLowerCase()} copy`} />
              </section>
            ))}
          </div>}
          <section>
            <h2 className="label chip">{chapters.method}</h2>
            <ol className="steps">
              {steps.map(({ b, metal }) => (
                <li key={b.headline} className="step">
                  <TagGlyph className="step__tag" metal={metal} />
                  <p className="label mt-5">{b.label}</p>
                  <h3 className="h-section mt-2">{b.headline}</h3>
                  <p className="body-copy mt-3">{b.body}</p>
                </li>
              ))}
            </ol>
          </section>
          <p>
            <Link href="/contact" className="btn">{topBar.audit}</Link>
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
