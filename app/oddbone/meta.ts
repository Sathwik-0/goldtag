import type { Metadata, Viewport } from "next";
import { odd, openings, type AdId } from "@/content/oddbone";

// A concept page for a made up brand. Nothing links to it yet and search engines are asked to leave it out.
export const oddMeta: Metadata = {
  title: odd.title,
  description: odd.description,
  robots: { index: false, follow: true },
  alternates: { canonical: "/oddbone" },
  openGraph: { title: odd.title, description: odd.description, images: [{ url: "/oddbone/og.webp", width: 1200, height: 630 }] },
};
export const oddView = (ad: AdId): Viewport => ({ themeColor: openings[ad].bg });
