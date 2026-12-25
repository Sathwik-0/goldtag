import type { Metadata, Viewport } from "next";
import { Caveat_Brush, Geist, Geist_Mono, Pinyon_Script, Source_Serif_4 } from "next/font/google";
import "./globals.css";
import ButtonTouch from "@/components/ButtonTouch";
import Radio from "@/components/Radio";
import SkipLink from "@/components/SkipLink";
import TagTouch from "@/components/TagTouch";
import TopBar from "@/components/TopBar";
import Wall from "@/components/wall/Wall";
import { site } from "@/content/copy";

const serif = Source_Serif_4({
  variable: "--font-serif",
  subsets: ["latin"],
  axes: ["opsz"],
});

const sans = Geist({ variable: "--font-sans", subsets: ["latin"] });

const mono = Geist_Mono({ variable: "--font-mono", subsets: ["latin"] });

const script = Pinyon_Script({
  variable: "--font-script",
  subsets: ["latin"],
  weight: "400",
});

// the pen on the pet wall; fetched only when the wall is opened
const hand = Caveat_Brush({ variable: "--font-hand", subsets: ["latin"], weight: "400", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000",
  ),
  title: { default: "Goldtag", template: "%s · Goldtag" },
  description: site.description,
  openGraph: { images: [{ url: "/og.jpg?v=2", width: 1200, height: 630 }], siteName: "Goldtag", type: "website", url: "./" },
  twitter: { card: "summary_large_image" },
};

// viewport-fit=cover so the bar and panels can pad themselves clear of the notch (env safe-area insets).
// The site has one light look; the status bar matches the cream top of the inner pages and menu-less home sky.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: "#f4efe3",
};

// Runs before first paint: the scroll story only goes live when motion is welcome and data is not scarce.
// Without it (no JS, reduced motion, Save Data) the home page stays a calm stacked story.
// Laptops that can draw WebGL2 also get "gl": the painted canvas takes the arrival and chapter 1 (lib/story/engine.ts).
// The WebGL2 test is a real context on a throwaway canvas: the API can exist while the browser refuses to draw.
// Fail safe: if the story script has not reported in 6 s after the HTML is parsed, the page goes back to the stacked
// story and stays there for this visit (Story.tsx reads __gt.still), so a failed script never leaves paintings hidden.
const LIVE = `try{(function(){var d=document.documentElement,g=window.__gt={gl:false,w:innerWidth,ready:false,still:false},m=matchMedia("(prefers-reduced-motion: reduce)").matches,s=navigator.connection&&navigator.connection.saveData;if(m||s)return;try{var x=document.createElement("canvas").getContext("webgl2");g.gl=!!x;if(x){var l=x.getExtension("WEBGL_lose_context");l&&l.loseContext()}}catch(e){}d.classList.add("live");if(g.gl&&matchMedia("(min-width: 900px)").matches)d.classList.add("gl");document.addEventListener("DOMContentLoaded",function(){setTimeout(function(){if(!g.ready&&document.getElementById("story")){g.still=true;d.classList.remove("live","gl")}},6000)})})()}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      suppressHydrationWarning
      lang="en"
      className={`${serif.variable} ${sans.variable} ${mono.variable} ${script.variable} ${hand.variable} antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: LIVE }} />
      </head>
      <body>
        <ButtonTouch />
        <TagTouch />
        <SkipLink />
        <TopBar />
        {children}
        <Radio />
        <Wall />
      </body>
    </html>
  );
}
