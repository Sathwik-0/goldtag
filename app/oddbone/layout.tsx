import { Anton, Archivo, Bagel_Fat_One, Caveat_Brush, Gloock, IBM_Plex_Mono, Young_Serif } from "next/font/google";
import "./odd.css";
import "./tops.css";

const anton = Anton({ variable: "--od-display", weight: "400", subsets: ["latin"] });
const archivo = Archivo({ variable: "--od-text", subsets: ["latin"] });
const plex = IBM_Plex_Mono({ variable: "--od-mono", weight: ["500", "700"], subsets: ["latin"], preload: false });
const hand = Caveat_Brush({ variable: "--od-hand", weight: "400", subsets: ["latin"], preload: false });
const serif = Young_Serif({ variable: "--od-serif", weight: "400", subsets: ["latin"], preload: false });
const bagel = Bagel_Fat_One({ variable: "--od-bagel", weight: "400", subsets: ["latin"], preload: false });
const gloock = Gloock({ variable: "--od-gloock", weight: "400", subsets: ["latin"], preload: false });

export default function OddLayout({ children }: { children: React.ReactNode }) {
  return <div className={`odd ${anton.variable} ${archivo.variable} ${plex.variable} ${hand.variable} ${serif.variable} ${bagel.variable} ${gloock.variable}`}>{children}</div>;
}
