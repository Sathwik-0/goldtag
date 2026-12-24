// One project on its own, so a pet brand can be sent straight to Oddbone: /work/oddbone, /work/starbucks and so on.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Footer from "@/components/Footer";
import Lens from "@/components/work/Lens";
import { Blank, ProjectSection } from "@/components/work/Sections";
import { projects } from "@/content/work";

export function generateStaticParams() {
  return projects.map((x) => ({ project: x.id }));
}

export async function generateMetadata({ params }: PageProps<"/work/[project]">): Promise<Metadata> {
  const { project } = await params;
  const x = projects.find((p) => p.id === project);
  if (!x) return {};
  return {
    title: `${x.name}, concept work`, description: `${x.doubt} ${x.intro}`, alternates: { canonical: `/work/${x.id}` },
    openGraph: { title: `${x.name}: ${x.doubt}`, description: `${x.note} ${x.intro}`, images: [{ url: `/work/og-${x.id}.webp`, width: 1200, height: 630 }] },
  };
}

export default async function OneProject({ params }: PageProps<"/work/[project]">) {
  const { project } = await params;
  const i = projects.findIndex((p) => p.id === project);
  if (i < 0) notFound();
  return (
    <>
      <main className="wk wk--one" id="main" tabIndex={-1}>
        <h1 className="sr-only">{projects[i].name}</h1>
        <Lens>
          <ProjectSection id={projects[i].id} next="blank" />
          <Blank next={projects[(i + 1) % projects.length]} />
        </Lens>
      </main>
      <Footer />
    </>
  );
}
