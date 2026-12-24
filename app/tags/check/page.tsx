import type { Metadata } from "next";
import Check from "@/components/wall/Check";
import { checkPage } from "@/content/wall";

export const metadata: Metadata = { title: checkPage.title, robots: { index: false, follow: false } };

export default function CheckPhotos() {
  return <main id="main" tabIndex={-1}><Check /></main>;
}
