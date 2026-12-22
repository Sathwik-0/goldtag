import type { Metadata } from "next";
import Principles from "@/components/about/Principles";
import Footer from "@/components/Footer";
import HairlineLayer from "@/components/HairlineLayer";
import StillPicture from "@/components/story/StillPicture";
import Todo from "@/components/Todo";
import { pages, topBar } from "@/content/copy";

// About, rebuilt 2026-12-22 (Sathwik gave full authority over this page): the terrace with the headline in its sky,
// the three principles with a plate that changes, who does the work, three promises, and a night ending.
const p = pages.about;

export const metadata: Metadata = {
  title: "About",
  description: p.opening,
  alternates: { canonical: "/about" },
};

export default function About() {
  return (
    <>
      <main className="ab">
        <header className="page-hero ab-hero" data-tone="light">
          <HairlineLayer variant="page" label="About" tone="light" />
          <StillPicture
            name="about_terrace"
            alt="Two women rest on a marble terrace above a river valley, and a golden retriever lies by the balustrade."
            priority
          />
          <div className="ab-hero__copy">
            <h1 className="h-hero">{p.headline}</h1>
            <p className="body-copy">{p.opening}</p>
          </div>
        </header>

        {p.todo.map((t) => <Todo key={t} as="p" what={t} />)}

        <Principles />

        <section className="ab-who" data-bar="dark" aria-labelledby="ab-who">
          <h2 id="ab-who" className="label">{p.who.title}</h2>
          <dl>
            {p.who.rows.map(([q, a]) => (
              <div key={q} className="ab-who__row" data-you={a === "You." ? "" : undefined}>
                <dt>{q}</dt>
                <dd>{a}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="ab-straight" aria-labelledby="ab-straight">
          <StillPicture name="s14_last" alt="A woman in sage green prunes a small potted olive tree hung with golden tags." />
          <div className="ab-straight__copy">
            <h2 id="ab-straight" className="h-section">{p.straight.title}</h2>
            <ul>
              {p.straight.items.map((x) => <li key={x} className="body-copy">{x}</li>)}
            </ul>
          </div>
        </section>

        <section className="ab-close" data-bar="dark">
          <StillPicture name="s19_last" alt="A young olive tree in a marble pot under a night sky, small points of light on its branches." />
          <div className="ab-close__copy">
            <h2 className="h-hero">{p.close.title}</h2>
            <a href="/contact" className="btn btn--solid">{topBar.audit}</a>
            <p className="ab-close__under">{p.close.under}</p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
