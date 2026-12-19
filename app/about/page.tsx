import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import Footer from "@/components/Footer";
import Todo from "@/components/Todo";
import { pages } from "@/content/copy";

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
        {/* Opening still: about_terrace (recommended); s14_last is the other option. Asked at Stop B. */}
        <PageHero
          still="about_terrace"
          alt="Two women rest on a marble terrace above a river valley, and a golden retriever lies by the balustrade."
          title="About"
        />
        <div className="page-body bg-cream">
          <section className="max-w-[40rem]">
            <p className="h-small">{p.opening}</p>
            <Todo what={p.openingTodo} />
          </section>
          <section>
            <h2 className="h-section">{p.approachTitle}</h2>
            <ul className="principles mt-6">
              {p.principles.map((x) => (
                <li key={x} className="h-small">{x}</li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="h-section">{p.toolkitTitle}</h2>
            <Todo what="toolkit" />
          </section>
          <section>
            <h2 className="h-section">{p.beyondTitle}</h2>
            <Todo what="beyond work" />
          </section>
          <Todo what="links to LinkedIn, X, GitHub and email (exact profile links from Sathwik)" />
        </div>
      </main>
      <Footer />
    </>
  );
}
