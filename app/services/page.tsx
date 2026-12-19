import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import Footer from "@/components/Footer";
import { fit, pages, questions, terms, topBar } from "@/content/copy";

export const metadata: Metadata = {
  title: "Services",
  description: terms.headline,
  alternates: { canonical: "/services" },
};

export default function Services() {
  return (
    <>
      <main>
        <PageHero
          still="s13_last"
          alt="A framed plan seen from above, with a Greek key border and a paw print in each corner: a crew sets the golden bowl on its plinth."
          title="Services"
          place="right"
        />
        <div className="page-body bg-cream">
          {/* Shown as proposed until real clients exist (HANDOFF.md, Every other page). */}
          <ul className="plates">
            {pages.services.offers.map((o) => (
              <li key={o.name} className="plate offer">
                <p className="label offer__proposed">{pages.services.proposedLabel}</p>
                <h2 className="h-section mt-3">{o.name}</h2>
                <p className="label mt-3">{o.line}</p>
                <hr className="rule my-5" />
                <p className="body-copy">{o.detail}</p>
              </li>
            ))}
          </ul>
          <section className="two-col">
            <div>
              <h2 className="h-small">{fit.whoTitle}</h2>
              <p className="body-copy mt-3">{fit.who}</p>
            </div>
            <div>
              <h2 className="h-small">{fit.notFitTitle}</h2>
              <p className="body-copy mt-3">{fit.notFit}</p>
            </div>
          </section>
          <section className="split">
            <div>
            <p className="label chip">{terms.disclosureLabel}</p>
            <p className="body-copy mt-4">{terms.meta}</p>
            <p className="body-copy mt-3">{terms.honesty}</p>
            </div>
            <div>
            <h2 className="h-section">
              {questions.headingLead} <span className="script qs__script">{questions.headingScript}</span>
            </h2>
            <div className="accordion mt-6">
              {questions.items.map((q) => (
                <details key={q.q}>
                  <summary className="h-small">{q.q}</summary>
                  <p className="body-copy">{q.a}</p>
                </details>
              ))}
            </div>
            </div>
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
