import type { Metadata } from "next";
import Footer from "@/components/Footer";
import Tree from "@/components/tags/Tree";
import { tagsPage } from "@/content/tags";
import "./tags.css";

export const metadata: Metadata = { title: "Hang a tag", description: tagsPage.search, alternates: { canonical: "/tags" } };

export default function Tags() {
  return (
    <>
      <main className="tg" id="main" tabIndex={-1}><Tree /></main>
      <Footer />
    </>
  );
}
