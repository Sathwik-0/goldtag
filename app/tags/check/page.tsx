import type { Metadata } from "next";
import Check from "@/components/tags/Check";
import { checkPage } from "@/content/tags";
import "../tags.css";

export const metadata: Metadata = { title: checkPage.title, robots: { index: false, follow: false } };

export default function CheckTags() {
  return <main id="main" tabIndex={-1}><Check /></main>;
}
