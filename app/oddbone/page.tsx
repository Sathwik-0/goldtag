import type { Metadata, Viewport } from "next";
import { Anton, Archivo, Caveat_Brush, IBM_Plex_Mono } from "next/font/google";
import Landing from "@/components/odd/Landing";
import { odd } from "@/content/oddbone";
import "./odd.css";

const anton = Anton({ variable: "--od-display", weight: "400", subsets: ["latin"] });
const archivo = Archivo({ variable: "--od-text", subsets: ["latin"] });
const plex = IBM_Plex_Mono({ variable: "--od-mono", weight: ["500", "700"], subsets: ["latin"], preload: false });
const hand = Caveat_Brush({ variable: "--od-hand", weight: "400", subsets: ["latin"], preload: false });

// A concept page for a made up brand. Nothing links to it yet and search engines are asked to leave it out.
export const metadata: Metadata = {
  title: odd.title,
  description: odd.description,
  robots: { index: false, follow: true },
  alternates: { canonical: "/oddbone" },
  openGraph: { title: odd.title, description: odd.description, images: [{ url: "/oddbone/og.webp", width: 1200, height: 630 }] },
};
export const viewport: Viewport = { themeColor: "#f5b81f" };

export default function Oddbone() {
  return (
    <div className={`odd ${anton.variable} ${archivo.variable} ${plex.variable} ${hand.variable}`}>
      <Landing />
    </div>
  );
}
