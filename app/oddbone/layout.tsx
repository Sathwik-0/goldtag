import { Anton, Archivo, Caveat_Brush, IBM_Plex_Mono } from "next/font/google";
import "./odd.css";

const anton = Anton({ variable: "--od-display", weight: "400", subsets: ["latin"] });
const archivo = Archivo({ variable: "--od-text", subsets: ["latin"] });
const plex = IBM_Plex_Mono({ variable: "--od-mono", weight: ["500", "700"], subsets: ["latin"], preload: false });
const hand = Caveat_Brush({ variable: "--od-hand", weight: "400", subsets: ["latin"], preload: false });

export default function OddLayout({ children }: { children: React.ReactNode }) {
  return <div className={`odd ${anton.variable} ${archivo.variable} ${plex.variable} ${hand.variable}`}>{children}</div>;
}
