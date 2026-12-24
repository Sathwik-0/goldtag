import type { Metadata } from "next";
import Footer from "@/components/Footer";
import Flight from "@/components/work/Flight";
import Jump from "@/components/work/Jump";
import Lens from "@/components/work/Lens";
import { Blank, ProjectSection } from "@/components/work/Sections";
import { projects, workPage } from "@/content/work";

// Work, built 2026-12-24 (Athindra: new features and new grounds, full authority): one sentence, five worlds, one blank frame.
export const metadata: Metadata = {
  title: workPage.title,
  description: workPage.description,
  alternates: { canonical: "/work" },
  openGraph: { title: workPage.headline, description: workPage.description, images: [{ url: "/work/og.webp", width: 1200, height: 630 }] },
};

export default function Work() {
  return (
    <>
      <main className="wk" id="main" tabIndex={-1}>
        <Lens>
          <Flight />
          {projects.map((x) => <ProjectSection key={x.id} id={x.id} />)}
          <Blank />
          <Jump />
        </Lens>
      </main>
      <Footer />
    </>
  );
}
