import type { Metadata } from "next";
import Closing from "@/components/Closing";
import Footer from "@/components/Footer";
import PageHero from "@/components/PageHero";
import StillPicture from "@/components/story/StillPicture";
import { TagGlyph } from "@/components/Wordmark";
import { pages } from "@/content/copy";
import { stillSrc } from "@/lib/story/scenes";

// Creative Strategy, rebuilt 2026-12-23: the tree of doubts, three real questions to open (the brass tag in the
// painting turns gold when one is answered; plain <details>, so it works without scripts), the three steps as
// three tall paintings, the one rule, and a daylight ending.
const p = pages.creativeStrategy;
const steps = [
  { still: "s05_first", alt: "Brass tags hang in an olive tree. One of them has turned gold." },
  { still: "s10_last", alt: "A woman reads a storyboard while a worker climbs the scaffold beside her." },
  { still: "s06_last", alt: "A golden retriever trots off with a gold tag on its collar." },
];

export const metadata: Metadata = {
  title: "Creative Strategy",
  description: p.line,
  alternates: { canonical: "/creative-strategy" },
};

export default function CreativeStrategy() {
  return (
    <>
      <main className="cs" id="main" tabIndex={-1}>
        <PageHero
          still="s04_last"
          alt="An old olive tree on a marble terrace, its branches hung with many small brass tags."
          title={p.headline}
          purpose={p.line}
          section="Creative Strategy"
          place="left"
        />

        <section className="cs-doubts" aria-labelledby="cs-doubts">
          <StillPicture name="s03_last" alt="A hand hangs a brass tag on an olive branch." />
          <StillPicture name="s05_last" alt="" className="pic cs-doubts__gold" />
          <div className="cs-doubts__copy">
            <h2 id="cs-doubts" className="h-section">{p.doubts.title}</h2>
            <p className="body-copy">{p.doubts.hint}</p>
            <div className="cs-doubts__list">
              {p.doubts.items.map(([q, a], i) => (
                <details key={q} name="doubt" open={i === 0}>
                  <summary>
                    <span className="cs-doubts__tag" aria-hidden="true"><TagGlyph metal="brass" /><TagGlyph metal="gold" /></span>
                    <span>{q}</span>
                  </summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <ol className="cs-steps">
          {p.steps.map((s, i) => (
            <li key={s.headline}>
              <div className="cs-steps__plate">
                {/* the tall crop at every size: these three stand side by side */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={stillSrc(steps[i].still).portrait} alt={steps[i].alt} width={900} height={1600} loading="lazy" decoding="async" />
              </div>
              <p className="label">{s.label}</p>
              <h2 className="h-section">{s.headline}</h2>
              <p className="body-copy">{s.body}</p>
              <h3 className="label">{s.listTitle}</h3>
              <ul>{s.list.map((x) => <li key={x}>{x}</li>)}</ul>
            </li>
          ))}
        </ol>

        <section className="cs-rule">
          <StillPicture name="s09_last" alt="A giant statue of a golden retriever against the sky, half gold and half bare stone, a man gilding it from a scaffold." />
          <p>{p.rule}</p>
        </section>

        <Closing tone="light" still="s16" alt="Looking up through olive branches hung with golden tags to a cloud." {...p.close} />
      </main>
      <Footer />
    </>
  );
}
