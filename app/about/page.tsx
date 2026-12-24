import type { Metadata } from "next";
import Principles from "@/components/about/Principles";
import Closing from "@/components/Closing";
import EmailLink from "@/components/EmailLink";
import Footer from "@/components/Footer";
import HairlineLayer from "@/components/HairlineLayer";
import StillPicture from "@/components/story/StillPicture";
import { pages } from "@/content/copy";
import { profiles } from "@/content/nav";

// About, rebuilt 2026-12-22 (Sathwik gave full authority over this page): the terrace with the headline in its sky,
// how he got into this, why pet brands, the three principles with a plate that changes, who does the work, three promises,
// his tools, life outside work and links, and the hands that engrave the doubt.
const p = pages.about;

export const metadata: Metadata = {
  title: "About",
  description: p.opening,
  alternates: { canonical: "/about" },
};

export default function About() {
  return (
    <>
      <main className="ab" id="main" tabIndex={-1}>
        <header className="page-hero ab-hero" data-tone="light">
          <HairlineLayer variant="page" label="About" tone="light" />
          <StillPicture
            name="about_terrace"
            alt="Two women rest on a marble terrace above a river valley, and a golden retriever lies by the balustrade."
            priority
            wideOnLandscape
          />
          <div className="ab-hero__copy">
            <h1 className="h-hero">{p.headline}</h1>
            <p className="body-copy">{p.opening} <a className="link" href={profiles[0].href} rel="me">{p.openingLink}</a></p>
          </div>
        </header>

        <section className="ab-story" aria-labelledby="ab-story">
          <h2 id="ab-story" className="h-section">{p.story.title}</h2>
          <div className="ab-story__text">
            <p className="ab-story__lead">{p.story.lead}</p>
            <p className="body-copy">{p.story.body}</p>
            <p className="ab-story__turn">{p.story.turn}</p>
            <p className="ab-story__end">{p.story.end}</p>
          </div>
        </section>

        <section className="ab-why" aria-labelledby="ab-why">
          <StillPicture name="s06_last" wideAlways sizes="(max-width: 899px) 178vw, 100vw" alt="A young man in a green robe kneels and smiles at a golden retriever wearing a gold tag." />
          <div className="ab-why__copy">
            <h2 id="ab-why" className="label">{p.why.title}</h2>
            <p className="body-copy">{p.why.lead}</p>
            <ul>
              {p.why.questions.map((q) => <li key={q}>{q}</li>)}
            </ul>
            <p className="body-copy">{p.why.body}</p>
            <p className="ab-why__end">{p.why.end}</p>
          </div>
        </section>

        <figure className="ab-quote">
          <StillPicture name="s08" alt="" />
          <blockquote>{p.quote.lines.map((l) => <span key={l}>{l} </span>)}</blockquote>
          <figcaption>{p.quote.by}</figcaption>
        </figure>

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

        <section className="ab-kit" aria-labelledby="ab-kit">
          <div>
            <h2 id="ab-kit" className="h-section">{p.tools.title}</h2>
            <dl>
              {p.tools.rows.map(([tool, use]) => (
                <div key={tool}>
                  <dt>{tool}</dt>
                  <dd className="body-copy">{use}</dd>
                </div>
              ))}
            </dl>
            <p className="ab-kit__end">{p.tools.end}</p>
          </div>
          <div className="ab-kit__me">
            <h2 className="h-section">{p.outside.title}</h2>
            <p className="body-copy">{p.outside.body}</p>
            <h3 className="label">{p.outside.linksTitle}</h3>
            <ul className="tags">
              {profiles.map((l) => <li key={l.href}><a href={l.href} rel="me" className="label">{l.label}</a></li>)}
              <EmailLink label="Email" />
            </ul>
          </div>
        </section>

        <Closing tone="light" side="left" still="s03_first" alt="Two hands in green velvet sleeves engrave a line into a brass tag." {...p.close} />
      </main>
      <Footer />
    </>
  );
}
