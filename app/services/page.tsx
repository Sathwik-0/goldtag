import type { Metadata } from "next";
import Closing from "@/components/Closing";
import Footer from "@/components/Footer";
import PageHero from "@/components/PageHero";
import StillPicture from "@/components/story/StillPicture";
import { fit, pages, questions, terms } from "@/content/copy";

// Services, rebuilt 2026-12-23: the three ways to work together in the order a brand meets them (find one doubt,
// answer it, keep going), each with its price, what you get, what you give and what happens then.
const p = pages.services;
const art = [
  { still: "s05_last", at: "84% 50%", alt: "A hand holds up one golden tag on a plain ground." },
  { still: "s10_last", at: "30% 50%", alt: "A woman in sage green reads a storyboard at the foot of a giant statue of a dog while a worker climbs the scaffold." },
  { still: "s14_last", at: "86% 50%", alt: "A woman in sage green prunes a small potted olive tree hung with golden tags." },
];

export const metadata: Metadata = {
  title: "Services",
  description: `${terms.headline} ${terms.body}`,
  alternates: { canonical: "/services" },
};

export default function Services() {
  return (
    <>
      <main className="sv">
        <PageHero
          still="s13_last"
          alt="A framed plan seen from above, with a Greek key border and a paw print in each corner: a crew sets the golden bowl on its plinth."
          title={terms.headline}
          purpose={terms.body}
          section="Services"
          place="right"
        />

        {p.offers.map((o, i) => (
          <section key={o.name} className="sv-offer" aria-labelledby={`sv-${i}`}>
            <div className="sv-offer__plate" style={{ "--at": art[i].at } as React.CSSProperties}>
              <StillPicture name={art[i].still} alt={art[i].alt} sizes="(max-width: 899px) 100vw, 100vw" />
            </div>
            <div className="sv-offer__copy">
              <p className="label">{o.when}</p>
              <h2 id={`sv-${i}`} className="h-section">{o.name}</h2>
              <p className="script sv-offer__price">{o.price}</p>
              <dl>
                <div><dt className="label">{p.rows.get}</dt><dd>{o.get}</dd></div>
                <div><dt className="label">{p.rows.give}</dt><dd>{o.give}</dd></div>
                <div><dt className="label">{p.rows.then}</dt><dd>{o.then}</dd></div>
              </dl>
            </div>
          </section>
        ))}

        <section className="sv-say" data-bar="dark" aria-labelledby="sv-say">
          <h2 id="sv-say" className="label">{terms.disclosureLabel}</h2>
          <p>{terms.honesty}</p>
        </section>

        <section className="sv-fit">
          <div>
            <h2 className="h-section">{fit.whoTitle}</h2>
            <p className="body-copy">{fit.who}</p>
          </div>
          <div>
            <h2 className="h-section">{fit.notFitTitle}</h2>
            <p className="body-copy">{fit.notFit}</p>
          </div>
        </section>

        <section className="sv-ask" aria-labelledby="sv-ask">
          <h2 id="sv-ask" className="h-section">
            {questions.headingLead} <span className="script qs__script">{questions.headingScript}</span>
          </h2>
          <div className="accordion">
            {questions.items.map((q, i) => (
              <details key={q.q} name="ask" open={i === 0}>
                <summary>{q.q}</summary>
                <p className="body-copy">{q.a}</p>
              </details>
            ))}
          </div>
        </section>

        <Closing still="s19_last" alt="A young olive tree in a marble pot under a night sky, small points of light on its branches." {...p.close} />
      </main>
      <Footer />
    </>
  );
}
