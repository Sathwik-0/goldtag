import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import Footer from "@/components/Footer";
import Todo from "@/components/Todo";
import { pages } from "@/content/copy";
import { isProd } from "@/lib/env";

const p = pages.about;

export const metadata: Metadata = {
  title: "About",
  description: p.opening,
  alternates: { canonical: "/about" },
};

export default function About() {
  return (
    <>
      <main>
        {/* Opening still: about_terrace, approved at Stop B. */}
        <PageHero
          still="about_terrace"
          alt="Two women rest on a marble terrace above a river valley, and a golden retriever lies by the balustrade."
          title="About"
          place="top"
        />
        <div className="page-body bg-cream">
          <section className="split">
            <div>
              <p className="h-small">{p.opening}</p>
              <Todo what={p.openingTodo} />
            </div>
            <div>
              <h2 className="h-section">{p.approachTitle}</h2>
              <ul className="principles mt-6">
                {p.principles.map((x) => (
                  <li key={x} className="h-small">{x}</li>
                ))}
              </ul>
            </div>
          </section>
          {/* headings with nothing under them yet show only in development */}
          {!isProd && (
            <section className="split">
              <div>
                <h2 className="h-section">{p.toolkitTitle}</h2>
                <Todo what="toolkit" />
              </div>
              <div>
                <h2 className="h-section">{p.beyondTitle}</h2>
                <Todo what="beyond work" />
              </div>
            </section>
          )}
          <Todo what="links to LinkedIn, X, GitHub and email (exact profile links from Sathwik)" />
        </div>
      </main>
      <Footer />
    </>
  );
}
